/* The intention of this file is to provide a generic parsing mechanism
   that can be used for different filetypes by calling parseWidget with
   appropriate arguments.

   Limitations:
    - rules can only apply to props that have 'simple' parsers

   Possible enhancements:
    - be able to register new parsing functions for particular widgets
    - allow 'complex' parsers to be able to return multiple props
    - more precise TypeScript types
*/

import log from "loglevel";
import { GenericProp } from "../../../types/props";
import { WidgetDescription } from "../createComponent";
import { StringProp, PositionProp } from "../propTypes";
import { ElementCompact } from "xml-js";
import { snakeCaseToCamelCase } from "../utils";
import { MacroMap } from "../../../types/macros";
import { PVUtils } from "../../../types/pv";
import { generateUUID } from "../../../misc/stringUtils";

// Specific widgets we should allow empty string parsing for
const PARSE_EMPTY_STRINGS = [
  "text",
  "label",
  "on_label",
  "off_label",
  "title",
  "group_name",
  "x_pv",
  "y_pv",
  "width_pv",
  "height_pv",
  "file"
];

function isEmpty(obj: any): boolean {
  for (const prop in obj) {
    if (obj.hasOwnProperty(prop)) return false;
  }
  return true;
}

// If property is empty string but has attribute, says isnt empty
function isEmptyIgnoringAttributes(obj: any): boolean {
  return Object.keys(obj ?? {}).every(key => key === "_attributes");
}

export function toArray(element?: ElementCompact): ElementCompact[] {
  let array = [];
  if (Array.isArray(element)) {
    array = element;
  } else if (element) {
    array = [element];
  }
  return array;
}

export type ParserDict = {
  [key: string]: [string, (value: any) => GenericProp | undefined];
};

export type ComplexParserDict = {
  [key: string]: (value: any) => GenericProp | Promise<GenericProp>;
};

export type MutatingPatchFunction = (
  props: WidgetDescription,
  path?: string,
  macros?: MacroMap
) => WidgetDescription | Promise<WidgetDescription>;

export type PatchFunction = (
  props: WidgetDescription,
  allowedProps?: { [key: string]: unknown }
) => WidgetDescription | Promise<WidgetDescription>;

/* Take an object representing a widget and return our widget description. */
export async function genericParser(
  widget: any, // eslint-disable-line @typescript-eslint/explicit-module-boundary-types
  targetWidget: { widget: React.FC; widgetProps: any },
  simpleParsers: ParserDict,
  complexParsers: ComplexParserDict,
  // Whether props with no registered function should be passed through
  // with no parsing.
  passThrough: boolean,
  classFile?: boolean
): Promise<WidgetDescription> {
  const newProps: any = { type: targetWidget.widget };
  const allProps = {
    type: StringProp,
    position: PositionProp,
    ...targetWidget.widgetProps
  };
  /* First, parse our props if we know how to. */
  for (const prop of Object.keys(allProps)) {
    log.debug(`Trying to parse prop ${prop}`);
    if (simpleParsers.hasOwnProperty(prop)) {
      log.debug(`simple parser for ${prop}`);
      const [opiPropName, propParser] = simpleParsers[prop];
      try {
        if (widget.hasOwnProperty(opiPropName)) {
          if (!isEmpty(widget[opiPropName])) {
            const attributes = widget[opiPropName]._attributes;
            // If BCF file, only parse class attributes
            const shouldParse =
              !classFile || attributes?.use_class || opiPropName === "name";
            if (shouldParse)
              newProps[prop] = await propParser(widget[opiPropName]);
            log.debug(`result ${newProps[prop]}`);
            // For certain simple string props we want to accept an empty value e.g. text
          } else if (
            isEmpty(widget[opiPropName]) &&
            PARSE_EMPTY_STRINGS.includes(opiPropName)
          ) {
            newProps[prop] = "";
            log.debug(`result ${newProps[prop]}`);
          }
        }
      } catch (e) {
        log.warn(`Could not convert simple prop ${prop}:`);
        log.warn(widget[opiPropName]);
        log.warn(e);
      }
    } else if (complexParsers.hasOwnProperty(prop)) {
      /* More complex props need access to the entire widget. */
      log.debug(`complex parser for ${prop}`);
      const propParser = complexParsers[prop];
      try {
        newProps[prop] = await propParser(widget);
        log.debug(`result ${newProps[prop]}`);
      } catch (e) {
        log.warn(`Could not convert complex prop ${prop}:`);
        log.warn(e);
      }
    } else if (passThrough) {
      newProps[prop] = widget[prop];
    }
  }

  // Parse PV names out of traces for plots into pv property
  if (newProps.hasOwnProperty("traces")) {
    newProps.pvMetadataList = newProps.traces?.flatMap((trace: any) =>
      [trace?.xPv, trace?.yPv]
        .filter(pv => pv != null)
        .map(pv => ({ pvName: PVUtils.parse(pv) }))
    );
  } else if (newProps.hasOwnProperty("plt")) {
    newProps.pvMetadataList = newProps.plt?.pvlist?.flatMap((trace: any) =>
      [trace?.xPv, trace?.yPv]
        .filter(pv => pv != null)
        .map(pv => ({ pvName: PVUtils.parse(pv) }))
    );
  }

  if (newProps.hasOwnProperty("marker")) {
    const markerPVNames = newProps.marker?.map((marker: any) => ({
      pvName: PVUtils.parse(marker.pvName)
    }));
    newProps.pvMetadataList = [...newProps?.pvMetadataList, ...markerPVNames];
  }

  // attach an id if it does not exist
  if (!newProps?.id) {
    newProps["id"] = `${newProps.type}_${generateUUID()}`;
  }

  return newProps;
}

export function parseChildProps(
  props: ElementCompact,
  parser: ParserDict
): { [key: string]: any } {
  const obj: { [key: string]: any } = {}; // Object to assign props to
  Object.entries(props ?? {}).forEach((entry: any) => {
    const [key, value] = entry;
    // For each prop, convert the name and parse
    const newName = snakeCaseToCamelCase(key);
    if (newName && parser.hasOwnProperty(newName)) {
      if (
        isEmptyIgnoringAttributes(props[key]) &&
        PARSE_EMPTY_STRINGS.includes(key)
      ) {
        obj[newName] = "";
      } else {
        const [, propParser] = parser[newName];
        obj[newName] = propParser(value);
      }
    }
  });
  return obj;
}

export async function parseWidget(
  props: any, // eslint-disable-line @typescript-eslint/explicit-module-boundary-types
  getTargetWidget: (props: any) => { widget: React.FC; widgetProps: any },
  childrenName: string,
  simpleParsers: ParserDict,
  complexParsers: ComplexParserDict,
  passThrough: boolean,
  patchFunctions: PatchFunction[],
  fileId?: string,
  classFile?: boolean
): Promise<WidgetDescription> {
  const targetWidget = getTargetWidget(props);
  const allowedProps = { position: PositionProp, ...targetWidget?.widgetProps };
  let widgetDescription = await genericParser(
    props,
    targetWidget,
    simpleParsers,
    complexParsers,
    passThrough,
    classFile
  );
  // Execute patch functions.
  for (const patcher of patchFunctions) {
    widgetDescription = await patcher(widgetDescription, allowedProps);
  }
  /* Child widgets */
  const childWidgets = toArray(props[childrenName]);
  widgetDescription.children = await Promise.all(
    childWidgets.map(async (child: any) => {
      return await parseWidget(
        child,
        getTargetWidget,
        childrenName,
        simpleParsers,
        complexParsers,
        passThrough,
        patchFunctions,
        fileId,
        classFile
      );
    })
  );

  // Default to true if precision is not defined.
  // Applicable to BOB files.
  if (widgetDescription.precision === undefined && !classFile) {
    widgetDescription.precisionFromPv = true;
  }
  // Default to true if showUnits is not defined.
  // Applicable to BOB files.
  if (widgetDescription.showUnits === undefined && !classFile) {
    widgetDescription.showUnits = true;
  }
  // Default to true if wrapWords is not defined.
  // Applicable to BOB files.
  if (widgetDescription.wrapWords === undefined && !classFile) {
    widgetDescription.wrapWords = true;
  }

  widgetDescription.fileId = fileId ?? "";

  return widgetDescription;
}

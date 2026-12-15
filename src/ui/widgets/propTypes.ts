import PropTypes, { InferProps } from "prop-types";
import { FontStyle } from "../../types/font";
import { BorderStyle } from "../../types/border";
import { FileDescription } from "../../misc/fileContext";
import { PositionType } from "../../types/position";

export type ExcludeNulls<T> = {
  [P in keyof T]: Exclude<T[P], null>;
};
export type InferWidgetProps<T> = ExcludeNulls<InferProps<T>>;

export const StringProp = PropTypes.string.isRequired;
export const StringPropOpt = PropTypes.string;

export const StringArrayProp = PropTypes.arrayOf(PropTypes.string.isRequired);
export const StringArrayPropOpt = PropTypes.arrayOf(PropTypes.string);

export const IntProp = PropTypes.number.isRequired;
export const IntPropOpt = PropTypes.number;

export const IntArrayPropOpt = PropTypes.arrayOf(PropTypes.number.isRequired);

export const StringOrNumPropOpt = PropTypes.oneOfType([
  PropTypes.string,
  PropTypes.number
]);
export const StringOrNumProp = StringOrNumPropOpt.isRequired;

export const FloatProp = PropTypes.number.isRequired;
export const FloatPropOpt = PropTypes.number;

export const BoolProp = PropTypes.bool.isRequired;
export const BoolPropOpt = PropTypes.bool;

export const PvPropOpt = PropTypes.shape({
  name: StringProp,
  protocol: StringProp
});
export const PvProp = PvPropOpt.isRequired;

export const PVMetadataType = PropTypes.shape({
  pvName: PvPropOpt
});

export const ChildrenProp = PropTypes.node.isRequired;
export const ChildrenPropOpt = PropTypes.node;

export const ObjectProp = PropTypes.object.isRequired;
export const ObjectPropOpt = PropTypes.object;

export const ObjectArrayPropOpt = PropTypes.arrayOf(
  PropTypes.object.isRequired
);

export const ColorPropOpt = PropTypes.shape({
  colorString: StringProp
});
export const ColorProp = ColorPropOpt.isRequired;

const FontStyleProp = PropTypes.oneOf(Object.values(FontStyle)).isRequired;

export const FontPropOpt = PropTypes.shape({
  size: IntPropOpt,
  style: FontStyleProp,
  typeface: StringProp,
  name: StringPropOpt
});
export const FontProp = FontPropOpt.isRequired;

export const ColorBarPropOpt = PropTypes.shape({
  visible: BoolPropOpt,
  barSize: IntPropOpt,
  scaleFont: FontPropOpt
});
export const ColorBarProp = ColorBarPropOpt.isRequired;

export const BorderStyleProp = PropTypes.oneOf(
  Object.values(BorderStyle)
).isRequired;

export const BorderPropOpt = PropTypes.shape({
  style: BorderStyleProp,
  color: ColorProp,
  width: FloatProp,
  radius: FloatPropOpt
});
export const BorderProp = BorderPropOpt.isRequired;

export const InteractivityPropOpt = PropTypes.shape({
  editable: BoolProp,
  crossGridDragEnabled: BoolProp,
  crossGridDropEnabled: BoolProp
});
export const InteractivityProp = InteractivityPropOpt.isRequired;

export const TracePropOpt = PropTypes.shape({
  name: StringProp,
  axis: IntProp,
  lineWidth: IntProp,
  lineStyle: IntProp,
  traceType: StringOrNumProp,
  color: ColorProp,
  pointType: IntProp,
  pointSize: IntProp,
  visible: BoolProp,
  yPv: StringProp,
  xPv: StringPropOpt,
  bufferSize: IntPropOpt,
  plotMode: IntPropOpt,
  antiAlias: BoolPropOpt,
  concatenateData: BoolPropOpt,
  updateDelay: IntPropOpt,
  updateMode: IntPropOpt,
  archive: PropTypes.shape({
    name: StringPropOpt,
    url: StringPropOpt
  })
});
export const TraceProp = TracePropOpt.isRequired;

export const TracesProp = PropTypes.arrayOf(TraceProp).isRequired;
export const TracesPropOpt = PropTypes.arrayOf(TracePropOpt);

export const AxisPropOpt = PropTypes.shape({
  xAxis: BoolPropOpt,
  color: ColorPropOpt,
  title: StringPropOpt,
  showGrid: BoolPropOpt,
  visible: BoolPropOpt,
  logScale: BoolPropOpt,
  autoscale: BoolPropOpt,
  maximum: FloatPropOpt,
  minimum: FloatPropOpt,
  titleFont: FontPropOpt,
  scaleFont: FontPropOpt,
  onRight: BoolPropOpt
});

const StatePropOpt = PropTypes.shape({
  value: FloatPropOpt,
  label: StringPropOpt,
  color: ColorPropOpt
});
const StateProp = StatePropOpt.isRequired;
export const StatesProp = PropTypes.arrayOf(StateProp).isRequired;
export const StatesPropOpt = PropTypes.arrayOf(StatePropOpt);

export const AxisProp = AxisPropOpt.isRequired;

export const MarkerProp = PropTypes.shape({
  color: ColorPropOpt,
  pvName: StringPropOpt,
  interactive: BoolPropOpt,
  visible: BoolPropOpt
});

export const MarkersPropOpt = PropTypes.arrayOf(MarkerProp);

export const AxesProp = PropTypes.arrayOf(AxisProp).isRequired;
export const AxesPropOpt = PropTypes.arrayOf(AxisPropOpt);

export const PltPropOpt = PropTypes.shape({
  title: StringProp,
  axes: AxesProp,
  pvlist: TracesProp,
  backgroundColor: ColorProp,
  foregroundColor: ColorProp,
  scroll: BoolProp,
  scrollStep: IntProp,
  updatePeriod: IntProp,
  bufferSize: IntProp,
  start: StringProp,
  end: StringProp,
  showGrid: BoolProp,
  titleFont: FontProp,
  scaleFont: FontProp,
  labelFont: FontProp,
  legendFont: FontProp
});
export const PltProp = PltPropOpt.isRequired;

export const FuncPropOpt = PropTypes.instanceOf(Function);
export const FuncProp = FuncPropOpt.isRequired;

PropTypes.arrayOf(PropTypes.string.isRequired);

const PointPropOpt = PropTypes.shape({
  x: FloatProp,
  y: FloatProp
});

export const PointsPropOpt = PropTypes.shape({
  values: PropTypes.arrayOf(PointPropOpt.isRequired).isRequired
});
export const PointsProp = PointsPropOpt.isRequired;

export const PositionTypeProp = PropTypes.oneOf(
  Object.values(PositionType)
).isRequired;

export const PositionProp = PropTypes.shape({
  x: StringOrNumProp,
  y: StringOrNumProp,
  width: StringOrNumProp,
  height: StringOrNumProp,
  margin: StringOrNumProp,
  padding: StringOrNumProp,
  minWidth: StringOrNumProp,
  maxWidth: StringOrNumProp,
  minHeight: StringOrNumProp,
  positionType: PositionTypeProp
}).isRequired;

export const MacrosProp = PropTypes.objectOf(
  PropTypes.string.isRequired
).isRequired;
export const MacrosPropOpt = PropTypes.objectOf(PropTypes.string.isRequired);

export const PvTypePropOpt = PropTypes.shape({
  double: BoolPropOpt,
  string: BoolPropOpt,
  base64Array: BoolPropOpt,
  stringArray: BoolPropOpt,
  display: BoolPropOpt,
  timestamp: BoolPropOpt
});

export const PvTypeProp = PvTypePropOpt.isRequired;

const RulePvs = PropTypes.shape({
  pvName: PvProp,
  trigger: BoolProp
}).isRequired;

const ScriptPvs = PropTypes.shape({
  pvName: PvProp,
  trigger: BoolProp
}).isRequired;

const RuleExpressions = PropTypes.shape({
  boolExp: StringProp,
  value: PropTypes.any,
  convertedValue: PropTypes.any
}).isRequired;

export const RulePropType = PropTypes.shape({
  name: StringProp,
  prop: StringProp,
  outExp: BoolProp,
  pvs: PropTypes.arrayOf(RulePvs).isRequired,
  expressions: PropTypes.arrayOf(RuleExpressions).isRequired
});

export const RoiPropOpt = PropTypes.shape({
  name: StringProp,
  visible: BoolProp,
  interactive: BoolProp,
  xPv: StringPropOpt,
  yPv: StringPropOpt,
  widthPv: StringPropOpt,
  heightPv: StringPropOpt,
  file: StringPropOpt
});

export const RoiProp = RoiPropOpt.isRequired;

export const RoisProp = PropTypes.arrayOf(RoiProp).isRequired;
export const RoisPropOpt = PropTypes.arrayOf(RoiPropOpt);

export const ScriptPropType = PropTypes.shape({
  file: StringProp,
  text: StringProp,
  pvs: PropTypes.arrayOf(ScriptPvs).isRequired
});

export const RulesProp = PropTypes.arrayOf(RulePropType.isRequired).isRequired;
export const RulesPropOpt = PropTypes.arrayOf(RulePropType.isRequired);

export const ScriptsPropOpt = PropTypes.arrayOf(ScriptPropType.isRequired);

export function ChoicePropOpt(
  options: string[]
): PropTypes.Requireable<string> {
  return PropTypes.oneOf(options);
}
export function ChoiceProp(options: string[]): PropTypes.Validator<string> {
  return PropTypes.oneOf(options).isRequired;
}

// Number of prop types organised into useable sections to form more
// complex units
export const ContainerFeaturesPropType = {
  margin: StringPropOpt,
  padding: StringPropOpt,
  minWidth: StringPropOpt,
  maxWidth: StringPropOpt,
  minHeight: StringPropOpt
};

const OpenWebpagePropType = PropTypes.shape({
  type: StringProp,
  openWebpageInfo: PropTypes.shape({
    url: StringProp,
    description: StringPropOpt
  }).isRequired
});

export const FilePropType = PropTypes.shape({
  path: StringProp,
  macros: MacrosProp,
  defaultProtocol: StringProp
}).isRequired;

export const DynamicContentPropType = PropTypes.shape({
  name: StringProp,
  location: StringProp,
  pvwsHost: StringPropOpt,
  description: StringPropOpt,
  file: FilePropType
});

export interface DynamicContent {
  name: string; // Name associated with the content
  location: string; // Location of component to target
  pvwsHost?: string; // location
  description?: string; // Optional description of action
  file: FileDescription;
}

// I would like this line to work but unfortunately it doesn't
// export type DynamicContent = InferWidgetProps<typeof DynamicContentPropType>;
const DynamicActionPropType = PropTypes.shape({
  type: StringProp,
  dynamicInfo: DynamicContentPropType
});

const WritePvPropType = PropTypes.shape({
  type: StringProp,
  writePvInfo: PropTypes.shape({
    pvName: StringProp,
    value: PropTypes.oneOfType([StringPropOpt, FloatPropOpt]),
    description: StringPropOpt
  }).isRequired
});

const ActionPropType = PropTypes.oneOfType([
  DynamicActionPropType,
  WritePvPropType,
  OpenWebpagePropType
]);

export const ActionsPropType = PropTypes.shape({
  executeAsOne: BoolPropOpt,
  actions: PropTypes.arrayOf(ActionPropType).isRequired
});

export const TimeSeriesPointPropType = PropTypes.shape({
  dateTime: PropTypes.instanceOf(Date),
  pv: PropTypes.oneOfType([PropTypes.instanceOf(Date), PropTypes.number])
});

export const ArchivedDataPropOpt = PropTypes.arrayOf(TimeSeriesPointPropType);

export const BobColorsPropOpt = PropTypes.shape({
  needleColor: ColorPropOpt,
  normalStatusColor: ColorPropOpt,
  minorWarningColor: ColorPropOpt,
  majorWarningColor: ColorPropOpt,
  foregroundColor: ColorPropOpt,
  knobColor: ColorPropOpt,
  backgroundColor: ColorPropOpt,
  isGradientEnabled: BoolPropOpt,
  isHighlightingOfActiveRegionsEnabled: BoolPropOpt
});

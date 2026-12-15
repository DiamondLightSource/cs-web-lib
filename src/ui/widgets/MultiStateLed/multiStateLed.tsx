import React, { CSSProperties } from "react";
import { Widget } from "../widget";
import {
  InferWidgetProps,
  ColorPropOpt,
  BoolPropOpt,
  FontPropOpt,
  StringPropOpt,
  StatesProp
} from "../propTypes";
import { PVComponent, PVWidgetPropType } from "../widgetProps";
import { registerWidget } from "../register";
import classes from "./multiStateLed.module.css";
import { getPvValueAndName } from "../utils";
import {
  dTypeGetAlarm,
  dTypeGetDoubleValue,
  DAlarmNONE
} from "../../../types/dtypes";
import { useStyle } from "../../hooks/useStyle";
import { ColorUtils } from "../../../types";

const widgetName = "multistateled";

/**
 * width: the diameter of the LED
 */
export const MultiStateLedProps = {
  lineColor: ColorPropOpt,
  foregroundColor: ColorPropOpt,
  alarmSensitive: BoolPropOpt,
  square: BoolPropOpt,
  visible: BoolPropOpt,
  font: FontPropOpt,
  states: StatesProp,
  fallbackLabel: StringPropOpt,
  fallbackColor: ColorPropOpt
};

export type MultiStateLedComponentProps = InferWidgetProps<
  typeof MultiStateLedProps
> &
  PVComponent;

/**
 * A multi state LED widget, that can handle more states than the usual 2 provided
 * by an LED
 * @param props
 * @returns
 */
export const MultiStateLedComponent = (
  props: MultiStateLedComponentProps
): JSX.Element => {
  const [style, newProps] = useStyle(
    {
      ...props,
      customColors: {
        lineColor: props?.lineColor,
        fallbackColor: props?.fallbackColor
      }
    },
    widgetName,
    props.class
  );
  const {
    pvData,
    alarmSensitive = false,
    square = false,
    visible = true,
    lineColor = ColorUtils.fromRgba(50, 50, 50, 178),
    fallbackLabel = "Err"
  } = newProps as MultiStateLedComponentProps;

  const { value } = getPvValueAndName(pvData);
  const doubleValue = dTypeGetDoubleValue(value);

  // Check if value matches any state
  const matchedState =
    doubleValue !== undefined && !Number.isNaN(doubleValue)
      ? props.states.find(state => state.value === doubleValue)
      : undefined;
  const label = matchedState ? matchedState.label : fallbackLabel;
  const fallbackColor =
    style?.customColors?.fallbackColor ??
    ColorUtils.fromRgba(255, 0, 255).colorString;
  const ledColor = matchedState
    ? matchedState.color?.colorString
    : (fallbackColor ?? fallbackColor);

  const divStyle: CSSProperties = {
    backgroundColor: ledColor,
    border: `2px solid ${lineColor.colorString}`,
    borderRadius: square ? "0%" : "50%",
    color: style.colors.color,
    width: "100%",
    height: "100%",
    visibility: visible ? "visible" : "hidden",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    whiteSpace: "normal",
    overflowWrap: "anywhere",
    overflow: "hidden",
    ...style.font
  };

  let className = classes.MultiStateLed;
  if (alarmSensitive) {
    const alarm = dTypeGetAlarm(value) || DAlarmNONE();
    className += ` ${classes[alarm.quality]}`;
  }

  return (
    <div className={className} style={divStyle}>
      {label}
    </div>
  );
};

const MultiStateLedWidgetProps = {
  ...MultiStateLedProps,
  ...PVWidgetPropType
};

export const MultiStateLED = (
  props: InferWidgetProps<typeof MultiStateLedWidgetProps>
): JSX.Element => <Widget baseWidget={MultiStateLedComponent} {...props} />;

registerWidget(MultiStateLED, MultiStateLedWidgetProps, widgetName);

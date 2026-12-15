import React from "react";
import {
  MultiStateLedComponent,
  MultiStateLedComponentProps
} from "./multiStateLed";
import {
  DType,
  newDType,
  AlarmQuality,
  newDAlarm
} from "../../../types/dtypes";
import { render } from "@testing-library/react";
import { ColorUtils } from "../../../types/color";
import { ddouble } from "../../../testResources";
import { PvDatum } from "../../../redux/csState";
import { vi } from "vitest";

const mockStyle = vi.hoisted(() => ({
  fallbackColor: undefined as string | undefined
}));

vi.mock("../../hooks/useStyle", () => ({
  useStyle: vi.fn(props => [
    {
      colors: { color: "rgba(0,0,255,1)" },
      customColors: { fallbackColor: mockStyle.fallbackColor },
      font: {}
    },
    props
  ])
}));
const STYLE_FALLBACK_COLOR = "rgba(10,20,30,1)";

const DEFAULT_LINE_COLOR = ColorUtils.fromRgba(50, 50, 50, 178).colorString;
const DEFAULT_FALLBACK_COLOR = ColorUtils.fromRgba(255, 0, 255).colorString;

const createValue = (alarmType: AlarmQuality): DType =>
  newDType({ stringValue: "3.141" }, newDAlarm(alarmType, ""));

const BASE_PV = {
  effectivePvName: "TEST:PV",
  connected: true,
  readonly: true,
  value: createValue(AlarmQuality.VALID)
} as Partial<PvDatum> as PvDatum;

const STATES = [
  { value: 0, label: "Off", color: ColorUtils.RED },
  { value: 1, label: "On", color: ColorUtils.GREEN },
  { value: 2, label: "Moving", color: ColorUtils.BLUE }
];

const DEFAULT_PROPS = {
  pvData: [{ ...BASE_PV, value: ddouble(0) }],
  states: STATES
};

const renderLed = (
  ledProps: Partial<MultiStateLedComponentProps>
): HTMLElement => {
  const { container } = render(
    <MultiStateLedComponent {...(ledProps as MultiStateLedComponentProps)} />
  );
  return container.firstChild as HTMLElement;
};

describe("<MultiStateLED />", (): void => {
  beforeEach((): void => {
    mockStyle.fallbackColor = undefined;
  });

  it("uses the colour and label of the state matching the value", (): void => {
    const rendered = renderLed({
      ...DEFAULT_PROPS,
      pvData: [{ ...BASE_PV, value: ddouble(1) }]
    });

    expect(rendered).toHaveStyle({
      backgroundColor: ColorUtils.GREEN.colorString
    });
    expect(rendered).toHaveTextContent("On");
  });

  it("uses the first state when several match the value", (): void => {
    const rendered = renderLed({
      ...DEFAULT_PROPS,
      states: [
        { value: 1, label: "First", color: ColorUtils.RED },
        { value: 1, label: "Second", color: ColorUtils.GREEN }
      ],
      pvData: [{ ...BASE_PV, value: ddouble(1) }]
    });

    expect(rendered).toHaveStyle({
      backgroundColor: ColorUtils.RED.colorString
    });
    expect(rendered).toHaveTextContent("First");
  });

  it("keeps an empty state label rather than using the fallback label", (): void => {
    const rendered = renderLed({
      ...DEFAULT_PROPS,
      states: [{ value: 0, label: "", color: ColorUtils.RED }],
      fallbackLabel: "Fallback"
    });

    expect(rendered).toBeEmptyDOMElement();
  });

  it("renders an empty label when the matched state has no label", (): void => {
    const rendered = renderLed({
      ...DEFAULT_PROPS,
      states: [{ value: 0, color: ColorUtils.RED } as any]
    });

    expect(rendered).toBeEmptyDOMElement();
    expect(rendered.textContent).not.toContain("undefined");
  });

  it("uses fallback label and colour if no state matches", (): void => {
    mockStyle.fallbackColor = STYLE_FALLBACK_COLOR;
    const rendered = renderLed({
      ...DEFAULT_PROPS,
      pvData: [{ ...BASE_PV, value: ddouble(99) }],
      fallbackLabel: "Unknown"
    });

    expect(rendered).toHaveStyle({ backgroundColor: STYLE_FALLBACK_COLOR });
    expect(rendered).toHaveTextContent("Unknown");
  });

  it("uses fallback label and colour if there is no PV value", (): void => {
    mockStyle.fallbackColor = STYLE_FALLBACK_COLOR;
    const rendered = renderLed({
      ...DEFAULT_PROPS,
      pvData: [{ ...BASE_PV, value: undefined } as unknown as PvDatum],
      fallbackLabel: "No PV"
    });

    expect(rendered).toHaveStyle({ backgroundColor: STYLE_FALLBACK_COLOR });
    expect(rendered).toHaveTextContent("No PV");
  });

  it("defaults the fallback label to 'Err'", (): void => {
    const rendered = renderLed({
      ...DEFAULT_PROPS,
      pvData: [{ ...BASE_PV, value: ddouble(99) }]
    });

    expect(rendered).toHaveTextContent("Err");
  });

  it("uses the default fallback colour when nothing else is specified", (): void => {
    const rendered = renderLed({
      ...DEFAULT_PROPS,
      pvData: [{ ...BASE_PV, value: ddouble(99) }]
    });

    expect(rendered).toHaveStyle({ backgroundColor: DEFAULT_FALLBACK_COLOR });
  });

  it("uses the default line colour when nothing else is specified", (): void => {
    const rendered = renderLed({ ...DEFAULT_PROPS });
    expect(rendered).toHaveStyle({
      border: `2px solid ${DEFAULT_LINE_COLOR}`
    });
  });

  it("appears round when square is false", (): void => {
    const rendered = renderLed({ ...DEFAULT_PROPS });

    expect(rendered).toHaveStyle({
      borderRadius: "50%",
      width: "100%",
      height: "100%"
    });
  });

  it("appears square when square is true", (): void => {
    const rendered = renderLed({ ...DEFAULT_PROPS, square: true });

    expect(rendered).toHaveStyle({
      borderRadius: "0%",
      width: "100%",
      height: "100%"
    });
  });

  it("is hidden when visible is false", (): void => {
    const rendered = renderLed({ ...DEFAULT_PROPS, visible: false });

    expect(rendered).toHaveStyle({ visibility: "hidden" });
  });

  it("centres the label, wraps it and hides overflow", (): void => {
    const rendered = renderLed({
      ...DEFAULT_PROPS,
      pvData: [{ ...BASE_PV, value: ddouble(99) }],
      fallbackLabel: "A very long label that cannot possibly fit"
    });

    expect(rendered).toHaveStyle({
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      textAlign: "center",
      whiteSpace: "normal",
      overflowWrap: "anywhere",
      overflow: "hidden"
    });
  });

  it("uses the foreground colour from useStyle", (): void => {
    const rendered = renderLed({ ...DEFAULT_PROPS });

    expect(rendered).toHaveStyle({ color: "rgba(0,0,255,1)" });
  });
});

import React from "react";

import { Widget } from "./widget";
import { LabelComponent } from "./Label/label";
import { newRelativePosition } from "../../types/position";
import { newPV, pvQualifiedName } from "../../types/pv";
import { contextRender, createRootStoreState } from "../../testResources";
import { fireEvent } from "@testing-library/react";
import copyToClipboard from "clipboard-copy";
import { vi } from "vitest";
import { CsState } from "../../redux/csState";
import { useOpenContextMenu } from "../../misc/menuContext";
import { executeAction } from "./widgetActions";

const PV_NAME = "ca://pv";

// Mock copy-to-clipboard function.
// See https://remarkablemark.org/blog/2018/06/28/jest-mock-default-named-export/
vi.mock("clipboard-copy", (): Record<string, unknown> => {
  return {
    __esModule: true,
    default: vi.fn()
  };
});

vi.mock("../../misc/menuContext", async importOriginal => {
  const actual = await importOriginal<Record<string, unknown>>();
  return { ...actual, useOpenContextMenu: vi.fn() };
});

vi.mock("./widgetActions", async importOriginal => {
  const actual = await importOriginal<Record<string, unknown>>();
  return {
    ...actual,
    executeAction: vi.fn(),
    getActionDescription: vi.fn((action: any) => `desc-${action.type}`)
  };
});

const TestLabel = (): JSX.Element => {
  return <LabelComponent text="Test" />;
};

// We have to provide a valid subscriptions dict otherwise
// we get an error when the widget comes to unsubscribe.
const makeStoreState = (valueCache: Record<string, unknown> = {}) =>
  createRootStoreState({
    effectivePvNameMap: {},
    globalMacros: {},
    subscriptions: { [PV_NAME]: [] },
    valueCache,
    deviceCache: {},
    fileCache: {}
  } as Partial<CsState> as CsState);

describe("<Widget />", (): void => {
  const openMenu = vi.fn();

  beforeEach((): void => {
    vi.clearAllMocks();
    (useOpenContextMenu as unknown as ReturnType<typeof vi.fn>).mockReturnValue(
      openMenu
    );
  });
  test("it shows label text", (): void => {
    const { queryByText } = contextRender(
      <Widget baseWidget={TestLabel} position={newRelativePosition()} />
    );
    expect(queryByText("Test")).toBeInTheDocument();
  });

  test("it loads tooltip on middle click", async (): Promise<void> => {
    const pv = newPV("pv");

    const { getByText } = contextRender(
      <Widget
        pvMetadataList={[{ pvName: pv }]}
        baseWidget={TestLabel}
        position={newRelativePosition()}
        tooltip="hi there"
      />,
      {},
      {},
      makeStoreState()
    );
    const label = getByText("Test");
    // simulate middle click
    fireEvent.mouseDown(label, { button: 1 });
    expect(getByText(/.*hi.*/)).toBeInTheDocument();
    expect(copyToClipboard).toHaveBeenCalledWith(pvQualifiedName(pv));
  });
  test("it opens context menu on click", async (): Promise<void> => {
    const pv = newPV("pv");

    const { getByText } = contextRender(
      <Widget
        pvMetadataList={[{ pvName: pv }]}
        baseWidget={TestLabel}
        position={newRelativePosition()}
      />,
      {},
      {},
      makeStoreState()
    );

    const label = getByText("Test");
    // shift + click opens default browser menu
    fireEvent.contextMenu(label, { shiftKey: true });
    expect(openMenu).not.toHaveBeenCalled();
    // right click opens our menu.
    fireEvent.contextMenu(label);
    expect(openMenu).toHaveBeenCalledTimes(1);
  });
  test("that context menu returns PV and value", async (): Promise<void> => {
    const pv = newPV("pv");

    const { getByText } = contextRender(
      <Widget
        pvMetadataList={[{ pvName: pv }]}
        baseWidget={TestLabel}
        position={newRelativePosition()}
      />,
      {},
      {},
      makeStoreState()
    );
    fireEvent.contextMenu(getByText("Test"));

    expect(openMenu).toHaveBeenCalledTimes(1);
    const payload = openMenu.mock.calls[0][1];
    expect(payload).toEqual(
      expect.objectContaining({ pvName: pvQualifiedName(pv) })
    );
  });
  test("that context menu contains widget actions", async (): Promise<void> => {
    const pv = newPV("pv");
    const actions = {
      executeAsOne: false,
      actions: [{ type: "OPEN_PAGE" }, { type: "WRITE_PV" }]
    } as any;

    const { getByText } = contextRender(
      <Widget
        pvMetadataList={[{ pvName: pv }]}
        baseWidget={TestLabel}
        position={newRelativePosition()}
        actions={actions}
      />,
      {},
      {},
      makeStoreState()
    );
    fireEvent.contextMenu(getByText("Test"));

    expect(openMenu).toHaveBeenCalledTimes(1);
    const items = openMenu.mock.calls[0][2];
    expect(items).toHaveLength(2);
    expect(items.map((i: any) => i.label)).toEqual([
      "desc-OPEN_PAGE",
      "desc-WRITE_PV"
    ]);
    expect(items.map((i: any) => i.id)).toEqual(["action-0", "action-1"]);

    // selecting item should run it
    items[1].onSelect();
    expect(executeAction).toHaveBeenCalledTimes(1);
    expect((executeAction as any).mock.calls[0][0]).toEqual(actions.actions[1]);
  });
});

import React, {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState
} from "react";
import { Divider, Menu, MenuItem } from "@mui/material";
import copyToClipboard from "clipboard-copy";
import { DType, dTypeCoerceString } from "../types";

// Context Menu entries
export interface ContextMenuItem {
  id: string;
  label: string;
  onSelect: () => void;
  disabled?: boolean;
}

// PV info from click that is passed to extra actions
export interface PvMenuPayload {
  pvName?: string;
  value?: DType;
  widgetType?: string;
}

export type OpenContextMenuFn = (
  e: React.MouseEvent,
  payload: PvMenuPayload,
  widgetItems?: ContextMenuItem[]
) => void;

const ContextMenuCtx = createContext<OpenContextMenuFn | null>(null);

/**
 * Hook that returns function for opening context menu (or null if
 * not wrapped in provider)
 * @returns
 */
export const useOpenContextMenu = (): OpenContextMenuFn | null =>
  useContext(ContextMenuCtx);

interface MenuState {
  x: number;
  y: number;
  payload: PvMenuPayload;
  widgetItems: ContextMenuItem[];
}

export interface ContextMenuProviderProps {
  children: ReactNode;
  // Optional extra items in client application e.g.
  getExtraItems?: (payload: PvMenuPayload) => ContextMenuItem[];
}

export const ContextMenuProvider = ({
  children,
  getExtraItems
}: ContextMenuProviderProps): JSX.Element => {
  const [menu, setMenu] = useState<MenuState | null>(null);

  const extraItemsRef = useRef(getExtraItems); // stops rerender every time
  extraItemsRef.current = getExtraItems;

  const open = useCallback<OpenContextMenuFn>(
    (e, payload, widgetItems = []) => {
      let x = e.clientX;
      let y = e.clientY;
      if (x === 0 && y === 0 && e.target instanceof Element) {
        const rect = e.target.getBoundingClientRect();
        x = rect.left;
        y = rect.bottom;
      }
      e.preventDefault();
      e.stopPropagation(); // use innermost widget
      setMenu({ x, y, payload, widgetItems });
    },
    []
  );

  const close = useCallback((): void => setMenu(null), []);

  const groups = useMemo<ContextMenuItem[][]>(() => {
    if (!menu) return [];
    const { payload, widgetItems } = menu;
    const pvItems: ContextMenuItem[] = payload.pvName
      ? [
          {
            id: "copy-pv-name",
            label: "Copy PV name",
            onSelect: () => {
              void copyToClipboard(payload.pvName ?? "");
            }
          },
          {
            id: "copy-pv-value",
            label: "Copy PV value",
            disabled: !payload.value,
            onSelect: () => {
              void copyToClipboard(
                payload.value ? dTypeCoerceString(payload.value) : ""
              );
            }
          }
        ]
      : [];

    const extraItems = extraItemsRef.current?.(payload) ?? [];

    return [widgetItems, pvItems, extraItems].filter(g => g.length > 0);
  }, [menu]);

  return (
    <ContextMenuCtx.Provider value={open}>
      {children}
      <Menu
        open={menu !== null}
        onClose={close}
        anchorReference="anchorPosition"
        anchorPosition={menu ? { top: menu.y, left: menu.x } : undefined}
        // Right-clicking the backdrop closes the menu rather than
        // showing the browser menu over the top of it.
        onContextMenu={(e: React.MouseEvent): void => {
          e.preventDefault();
          close();
        }}
      >
        {groups.map((group, i) => [
          i > 0 && <Divider key={`divider-${i}`} />,
          ...group.map(item => (
            <MenuItem
              key={item.id}
              disabled={item.disabled}
              onClick={() => {
                item.onSelect();
                close();
              }}
            >
              {item.label}
            </MenuItem>
          ))
        ])}
      </Menu>
    </ContextMenuCtx.Provider>
  );
};

import { useReducedMotion } from "motion/react";
import { useState } from "react";
import type {
  PlatformFooterLink,
  PlatformModeOption,
  PlatformNavItem,
  PlatformSidebarBaseProps,
  PlatformSpaceItem,
} from "./platform-sidebar.types.js";

export interface PlatformInteractiveState {
  currentId: string | undefined;
  modeId: string;
  collapsed: boolean;
  selectMode: (id: string) => void;
  selectNav: (item: PlatformNavItem) => void;
  selectSpace: (space: PlatformSpaceItem) => void;
  selectLink: (link: PlatformFooterLink) => void;
  toggleCollapse: () => void;
}

export const usePlatformReducedMotion = (): boolean => Boolean(useReducedMotion());

const resolvePlatformDefaults = (
  props: PlatformSidebarBaseProps,
  modes: readonly PlatformModeOption[],
  navItems: readonly PlatformNavItem[],
  spaceItems: readonly PlatformSpaceItem[],
) => ({
  current: props.defaultCurrent ?? spaceItems[0]?.id ?? navItems[0]?.id,
  mode: props.defaultMode ?? modes[0]?.id ?? "",
  fallbackMode: modes[0]?.id ?? "",
});

export function usePlatformSidebarState(
  props: PlatformSidebarBaseProps,
  modes: readonly PlatformModeOption[],
  navItems: readonly PlatformNavItem[],
  spaceItems: readonly PlatformSpaceItem[],
): PlatformInteractiveState {
  const defaults = resolvePlatformDefaults(props, modes, navItems, spaceItems);
  const [innerCurrent, setInnerCurrent] = useState<string | undefined>(defaults.current);
  const [innerMode, setInnerMode] = useState<string>(defaults.mode);
  const [innerCollapsed, setInnerCollapsed] = useState<boolean>(Boolean(props.defaultCollapsed));

  const currentId = props.current ?? innerCurrent;
  const modeId = props.mode ?? (innerMode || defaults.fallbackMode);
  const collapsed = props.collapsed ?? innerCollapsed;

  const commitCurrent = (id: string, kind: "nav" | "space" | "link", label: string) => {
    if (props.current === undefined) setInnerCurrent(id);
    props.onSelect?.(id, { kind, label });
  };

  return {
    currentId,
    modeId,
    collapsed,
    selectMode: (id) => {
      if (props.mode === undefined) setInnerMode(id);
      props.onModeChange?.(id);
    },
    selectNav: (item) => commitCurrent(item.id, "nav", item.label),
    selectSpace: (space) => commitCurrent(space.id, "space", space.label),
    selectLink: (link) => {
      commitCurrent(link.id, "link", link.label);
      link.onClick?.();
    },
    toggleCollapse: () => {
      const next = !collapsed;
      if (props.collapsed === undefined) setInnerCollapsed(next);
      props.onCollapsedChange?.(next);
    },
  };
}

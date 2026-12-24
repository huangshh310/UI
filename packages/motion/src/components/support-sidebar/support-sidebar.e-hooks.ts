import { useReducedMotion } from "motion/react";
import { useState } from "react";
import type {
  SupportGroup,
  SupportItem,
  SupportSidebarBaseProps,
} from "./support-sidebar.types.js";

export interface SupportInteractiveState {
  currentId: string | undefined;
  collapsed: boolean;
  openGroupIds: ReadonlySet<string>;
  openTreeIds: ReadonlySet<string>;
  selectItem: (item: SupportItem, kind: "nav" | "group" | "child") => void;
  toggleCollapse: () => void;
  toggleGroup: (id: string) => void;
  toggleTree: (id: string) => void;
}

export const useSupportReducedMotion = (): boolean => Boolean(useReducedMotion());

const buildInitialSets = (nav: readonly SupportItem[], groups: readonly SupportGroup[]) => {
  const openGroups = new Set<string>();
  const openTrees = new Set<string>();
  const collectTrees = (items: readonly SupportItem[]) => {
    for (const item of items) {
      if (item.children && item.children.length > 0 && item.defaultOpen !== false) {
        openTrees.add(item.id);
      }
    }
  };
  collectTrees(nav);
  for (const g of groups) {
    if (g.defaultOpen !== false) openGroups.add(g.id);
    collectTrees(g.items);
  }
  return { openGroups, openTrees };
};

const toggleSetId = (prev: Set<string>, id: string): Set<string> => {
  const next = new Set(prev);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
};

export function useSupportSidebarState(
  props: SupportSidebarBaseProps,
  navItems: readonly SupportItem[],
  groups: readonly SupportGroup[],
): SupportInteractiveState {
  const initCurrent = props.defaultCurrent ?? navItems[0]?.id ?? groups[0]?.items[0]?.id;
  const [innerCurrent, setInnerCurrent] = useState<string | undefined>(initCurrent);
  const [innerCollapsed, setInnerCollapsed] = useState<boolean>(Boolean(props.defaultCollapsed));
  const [openGroupIds, setOpenGroupIds] = useState<Set<string>>(
    () => buildInitialSets(navItems, groups).openGroups,
  );
  const [openTreeIds, setOpenTreeIds] = useState<Set<string>>(
    () => buildInitialSets(navItems, groups).openTrees,
  );

  const currentId = props.current ?? innerCurrent;
  const collapsed = props.collapsed ?? innerCollapsed;

  return {
    currentId,
    collapsed,
    openGroupIds,
    openTreeIds,
    selectItem: (item, kind) => {
      if (props.current === undefined) setInnerCurrent(item.id);
      props.onSelect?.(item.id, { kind, label: item.label });
    },
    toggleCollapse: () => {
      const next = !collapsed;
      if (props.collapsed === undefined) setInnerCollapsed(next);
      props.onCollapsedChange?.(next);
    },
    toggleGroup: (id) => setOpenGroupIds((prev) => toggleSetId(prev, id)),
    toggleTree: (id) => setOpenTreeIds((prev) => toggleSetId(prev, id)),
  };
}

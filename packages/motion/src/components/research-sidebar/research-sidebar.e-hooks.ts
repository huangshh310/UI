import { useReducedMotion } from "motion/react";
import { useState } from "react";
import type {
  ResearchHistoryItem,
  ResearchNavItem,
  ResearchSidebarBaseProps,
} from "./research-sidebar.types.js";

export interface ResearchInteractiveState {
  currentId: string | undefined;
  collapsed: boolean;
  notebookOpen: boolean;
  deepResearch: boolean;
  selectNav: (item: ResearchNavItem) => void;
  selectNotebook: (item: ResearchNavItem) => void;
  selectHistory: (item: ResearchHistoryItem) => void;
  toggleCollapse: () => void;
  toggleNotebook: () => void;
  toggleDeepResearch: () => void;
}

export const useResearchReducedMotion = (): boolean => Boolean(useReducedMotion());

const resolveResearchInitials = (
  props: ResearchSidebarBaseProps,
  navItems: readonly ResearchNavItem[],
  notebookItems: readonly ResearchNavItem[],
  historyItems: readonly ResearchHistoryItem[],
) => ({
  current: props.defaultCurrent ?? notebookItems[0]?.id ?? navItems[0]?.id ?? historyItems[0]?.id,
  notebookOpen: props.notebook?.defaultOpen ?? true,
  deepResearch: props.defaultDeepResearch ?? true,
});

export function useResearchSidebarState(
  props: ResearchSidebarBaseProps,
  navItems: readonly ResearchNavItem[],
  notebookItems: readonly ResearchNavItem[],
  historyItems: readonly ResearchHistoryItem[],
): ResearchInteractiveState {
  const init = resolveResearchInitials(props, navItems, notebookItems, historyItems);
  const [innerCurrent, setInnerCurrent] = useState<string | undefined>(init.current);
  const [innerCollapsed, setInnerCollapsed] = useState<boolean>(Boolean(props.defaultCollapsed));
  const [notebookOpen, setNotebookOpen] = useState<boolean>(init.notebookOpen);
  const [innerDeep, setInnerDeep] = useState<boolean>(init.deepResearch);

  const currentId = props.current ?? innerCurrent;
  const collapsed = props.collapsed ?? innerCollapsed;
  const deepResearch = props.deepResearch ?? innerDeep;

  const pick = (id: string, kind: "nav" | "notebook" | "history", label: string) => {
    if (props.current === undefined) setInnerCurrent(id);
    props.onSelect?.(id, { kind, label });
  };

  return {
    currentId,
    collapsed,
    notebookOpen,
    deepResearch,
    selectNav: (item) => pick(item.id, "nav", item.label),
    selectNotebook: (item) => pick(item.id, "notebook", item.label),
    selectHistory: (item) => pick(item.id, "history", item.label),
    toggleCollapse: () => {
      const next = !collapsed;
      if (props.collapsed === undefined) setInnerCollapsed(next);
      props.onCollapsedChange?.(next);
    },
    toggleNotebook: () => setNotebookOpen((prev) => !prev),
    toggleDeepResearch: () => {
      const next = !deepResearch;
      if (props.deepResearch === undefined) setInnerDeep(next);
      props.onDeepResearchChange?.(next);
    },
  };
}

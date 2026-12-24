import { useReducedMotion } from "motion/react";
import { useState } from "react";
import type {
  AutomationNavItem,
  AutomationSidebarBaseProps,
  AutomationWorkflowItem,
} from "./automation-sidebar.types.js";

export interface AutomationInteractiveState {
  currentId: string | undefined;
  collapsed: boolean;
  selectNav: (item: AutomationNavItem) => void;
  selectFlow: (flow: AutomationWorkflowItem) => void;
  toggleCollapse: () => void;
}

export const useAutomationReducedMotion = (): boolean => Boolean(useReducedMotion());

export function useAutomationSidebarState(
  props: AutomationSidebarBaseProps,
  navItems: readonly AutomationNavItem[],
  flowItems: readonly AutomationWorkflowItem[],
): AutomationInteractiveState {
  const initialId = props.defaultCurrent ?? flowItems[0]?.id ?? navItems[0]?.id;
  const [innerCurrent, setInnerCurrent] = useState<string | undefined>(initialId);
  const [innerCollapsed, setInnerCollapsed] = useState<boolean>(Boolean(props.defaultCollapsed));

  const currentId = props.current !== undefined ? props.current : innerCurrent;
  const collapsed = props.collapsed !== undefined ? props.collapsed : innerCollapsed;

  const commitSelect = (id: string, kind: "nav" | "flow", label: string) => {
    if (props.current === undefined) setInnerCurrent(id);
    props.onSelect?.(id, { kind, label });
  };

  const toggleCollapse = () => {
    const next = !collapsed;
    if (props.collapsed === undefined) setInnerCollapsed(next);
    props.onCollapsedChange?.(next);
  };

  return {
    currentId,
    collapsed,
    selectNav: (item) => commitSelect(item.id, "nav", item.label),
    selectFlow: (flow) => commitSelect(flow.id, "flow", flow.label),
    toggleCollapse,
  };
}

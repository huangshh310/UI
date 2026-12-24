import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { resolveDefaultActiveId } from "./agent-ops-sidebar.a-model.js";
import type {
  AgentOpsNavItem,
  AgentOpsPinnedAgent,
  AgentOpsSidebarProps,
} from "./agent-ops-sidebar.types.js";

const subscribeReduced = (onChange: () => void): (() => void) => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => undefined;
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

const readReduced = (): boolean => {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
};

export const useOpsReducedMotion = (): boolean =>
  useSyncExternalStore(subscribeReduced, readReduced, () => false);

export function useLiveOpsTicker(
  enabled: boolean,
  reducedMotion: boolean,
  intervalMs = 2800,
): number {
  const [ticks, setTicks] = useState(0);
  useEffect(() => {
    if (!enabled || reducedMotion) return;
    const id = window.setInterval(() => setTicks((prev) => prev + 1), Math.max(800, intervalMs));
    return () => window.clearInterval(id);
  }, [enabled, intervalMs, reducedMotion]);
  return ticks;
}

const applyAgentState = (
  agents: readonly AgentOpsPinnedAgent[],
  overrides: Record<string, boolean>,
  ticks: number,
): readonly AgentOpsPinnedAgent[] =>
  agents.map((agent) => {
    const enabled = Object.hasOwn(overrides, agent.id)
      ? Boolean(overrides[agent.id])
      : agent.enabled;
    return { ...agent, enabled, runsCount: enabled ? agent.runsCount + ticks : agent.runsCount };
  });

export interface SidebarInteractiveState {
  collapsed: boolean;
  activeId: string;
  resolvedAgents: readonly AgentOpsPinnedAgent[];
  toggleCollapse: () => void;
  selectNav: (item: AgentOpsNavItem) => void;
  selectAgent: (agent: AgentOpsPinnedAgent) => void;
  toggleAgent: (agentId: string, nextEnabled: boolean) => void;
}

function useSelectionCallbacks<TSource>(
  props: AgentOpsSidebarProps<TSource>,
  setInnerActiveId: (id: string) => void,
) {
  const selectNav = useCallback(
    (item: AgentOpsNavItem) => {
      if (props.activeId === undefined) setInnerActiveId(item.id);
      props.onActiveChange?.(item.id, { kind: "nav", label: item.label });
    },
    [props, setInnerActiveId],
  );
  const selectAgent = useCallback(
    (agent: AgentOpsPinnedAgent) => {
      if (props.activeId === undefined) setInnerActiveId(agent.id);
      props.onActiveChange?.(agent.id, { kind: "agent", label: agent.name });
    },
    [props, setInnerActiveId],
  );
  return { selectNav, selectAgent };
}

export function useSidebarState<TSource>(
  props: AgentOpsSidebarProps<TSource>,
  navItems: readonly AgentOpsNavItem[],
  pinnedAgents: readonly AgentOpsPinnedAgent[],
  ticks: number,
): SidebarInteractiveState {
  const [innerCollapsed, setInnerCollapsed] = useState(props.defaultCollapsed ?? false);
  const [innerActiveId, setInnerActiveId] = useState(
    () => props.defaultActiveId ?? resolveDefaultActiveId(navItems, pinnedAgents),
  );
  const [overrides, setOverrides] = useState<Record<string, boolean>>({});
  const collapsed = props.collapsed ?? innerCollapsed;
  const activeId = props.activeId ?? innerActiveId;
  const resolvedAgents = useMemo(
    () => applyAgentState(pinnedAgents, overrides, ticks),
    [overrides, pinnedAgents, ticks],
  );
  const toggleCollapse = useCallback(() => {
    const next = !collapsed;
    if (props.collapsed === undefined) setInnerCollapsed(next);
    props.onCollapsedChange?.(next);
  }, [collapsed, props]);
  const { selectNav, selectAgent } = useSelectionCallbacks(props, setInnerActiveId);
  const toggleAgent = useCallback(
    (agentId: string, nextEnabled: boolean) => {
      setOverrides((prev) => ({ ...prev, [agentId]: nextEnabled }));
      props.onToggleAgent?.(agentId, nextEnabled);
    },
    [props],
  );
  return {
    collapsed,
    activeId,
    resolvedAgents,
    toggleCollapse,
    selectNav,
    selectAgent,
    toggleAgent,
  };
}

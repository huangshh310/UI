import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { type ComponentProps, useId, useMemo } from "react";
import {
  type SidebarInteractiveState,
  useLiveOpsTicker,
  useOpsReducedMotion,
  useSidebarState,
} from "./agent-ops-sidebar.b-hooks.js";
import { DEFAULT_AGENT_OPS_LABELS } from "./agent-ops-sidebar.a-model.js";
import { PinnedAgentsGroup } from "./agent-ops-sidebar.c-agents.js";
import { ActivityHistogramSection } from "./agent-ops-sidebar.d-activity.js";
import { PrimaryNavList, SidebarHeader, UserFooter } from "./agent-ops-sidebar.e-parts.js";
import type {
  AgentOpsActivitySummary,
  AgentOpsNavItem,
  AgentOpsPinnedAgent,
  AgentOpsSidebarData,
  AgentOpsSidebarProps,
  AgentOpsSidebarTextLabels,
  AgentOpsStyleVariant,
  AgentOpsUser,
  AgentOpsWorkspace,
} from "./agent-ops-sidebar.types.js";
import { sidebarRootClass } from "./agent-ops-sidebar.variants.js";

const EMPTY_NAV: readonly AgentOpsNavItem[] = [];
const EMPTY_AGENTS: readonly AgentOpsPinnedAgent[] = [];
const FALLBACK_WORKSPACE = { name: "智能体工作台" };

const pickAsideAttrs = (
  props: AgentOpsSidebarProps<unknown>,
): Omit<ComponentProps<"aside">, "onSelect"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    variant: _v,
    workspace: _ws,
    navItems: _ni,
    pinnedAgents: _pa,
    activity: _ac,
    user: _u,
    activeId: _ai,
    defaultActiveId: _dai,
    onActiveChange: _oac,
    collapsed: _co,
    defaultCollapsed: _dco,
    onCollapsedChange: _occ,
    onToggleAgent: _ota,
    onQuickFind: _oqf,
    onFilterAgents: _ofa,
    onWorkspaceClick: _owc,
    onSettingsClick: _osc,
    liveTicker: _lt,
    liveIntervalMs: _li,
    label: _la,
    textLabels: _tl,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

interface ResolvedSidebarBundle {
  workspace: AgentOpsWorkspace;
  navItems: readonly AgentOpsNavItem[];
  pinnedAgents: readonly AgentOpsPinnedAgent[];
  activity?: AgentOpsActivitySummary;
  user?: AgentOpsUser;
}

const resolveSidebarMain = <TSource,>(
  props: AgentOpsSidebarProps<TSource>,
  adapted: AgentOpsSidebarData | undefined,
) => ({
  workspace: props.workspace ?? adapted?.workspace ?? FALLBACK_WORKSPACE,
  navItems: props.navItems ?? adapted?.navItems ?? EMPTY_NAV,
  pinnedAgents: props.pinnedAgents ?? adapted?.pinnedAgents ?? EMPTY_AGENTS,
});

const resolveSidebarBundle = <TSource,>(
  props: AgentOpsSidebarProps<TSource>,
  adapted: AgentOpsSidebarData | undefined,
): ResolvedSidebarBundle => ({
  ...resolveSidebarMain(props, adapted),
  activity: props.activity ?? adapted?.activity,
  user: props.user ?? adapted?.user,
});

interface SidebarInnerProps {
  bundle: ResolvedSidebarBundle;
  state: SidebarInteractiveState;
  variant: AgentOpsStyleVariant;
  reducedMotion: boolean;
  extraRuns: number;
  labels: AgentOpsSidebarTextLabels;
  callbacks: Pick<
    AgentOpsSidebarProps<unknown>,
    "onWorkspaceClick" | "onQuickFind" | "onFilterAgents" | "onSettingsClick"
  >;
}

function SidebarScrollableMiddle(p: SidebarInnerProps) {
  const { bundle, state, labels, callbacks } = p;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-0.5 pb-1">
      <PrimaryNavList
        items={bundle.navItems}
        activeId={state.activeId}
        collapsed={state.collapsed}
        labels={labels}
        onSelectNav={state.selectNav}
        onQuickFind={callbacks.onQuickFind}
      />
      <PinnedAgentsGroup
        agents={state.resolvedAgents}
        activeId={state.activeId}
        collapsed={state.collapsed}
        variant={p.variant}
        reducedMotion={p.reducedMotion}
        labels={labels}
        onSelectAgent={state.selectAgent}
        onToggleAgent={state.toggleAgent}
        onFilterAgents={callbacks.onFilterAgents}
      />
    </div>
  );
}

function SidebarInner(p: SidebarInnerProps) {
  const { bundle, state, labels, callbacks } = p;
  return (
    <>
      <SidebarHeader
        workspace={bundle.workspace}
        collapsed={state.collapsed}
        labels={labels}
        onWorkspaceClick={callbacks.onWorkspaceClick}
        onToggleCollapse={state.toggleCollapse}
      />
      <SidebarScrollableMiddle {...p} />
      {!state.collapsed && bundle.activity ? (
        <ActivityHistogramSection
          activity={bundle.activity}
          extraRuns={p.extraRuns}
          reducedMotion={p.reducedMotion}
          labels={labels}
        />
      ) : null}
      {bundle.user ? (
        <UserFooter
          user={bundle.user}
          collapsed={state.collapsed}
          labels={labels}
          onSettingsClick={callbacks.onSettingsClick}
        />
      ) : null}
    </>
  );
}

export function AgentOpsSidebar<TSource = AgentOpsSidebarData>(
  props: AgentOpsSidebarProps<TSource>,
) {
  const asideId = useId();
  const adapted = useAdaptedData<AgentOpsSidebarData, TSource>(props);
  const bundle = resolveSidebarBundle(props, adapted);
  const variant = props.variant ?? "clean";
  const reducedMotion = useOpsReducedMotion();
  const ticks = useLiveOpsTicker(Boolean(props.liveTicker), reducedMotion, props.liveIntervalMs);
  const state = useSidebarState(props, bundle.navItems, bundle.pinnedAgents, ticks);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_OPS_LABELS, ...props.textLabels }),
    [props.textLabels],
  );
  const isEmpty = bundle.navItems.length === 0 && bundle.pinnedAgents.length === 0;
  const activeTicks = state.resolvedAgents.some((a) => a.enabled) ? ticks : 0;

  return (
    <aside
      aria-label={props.label ?? `${labels.sidebarLabel} ${asideId}`}
      data-collapsed={state.collapsed ? "true" : undefined}
      className={sidebarRootClass(state.collapsed, variant, props.className)}
      {...pickAsideAttrs(props as AgentOpsSidebarProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, isEmpty)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className="flex min-h-0 flex-1 flex-col gap-3"
      >
        <SidebarInner
          bundle={bundle}
          state={state}
          variant={variant}
          reducedMotion={reducedMotion}
          extraRuns={activeTicks}
          labels={labels}
          callbacks={props as AgentOpsSidebarProps<unknown>}
        />
      </DataState>
    </aside>
  );
}

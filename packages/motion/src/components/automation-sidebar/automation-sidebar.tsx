"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { type ComponentProps, useId, useMemo } from "react";
import {
  DEFAULT_AUTOMATION_SIDEBAR_LABELS,
  dedupeAutomationItems,
} from "./automation-sidebar.a-model.js";
import { AutomationPinnedFlows, AutomationPrimaryNav } from "./automation-sidebar.c-flows.js";
import {
  AutomationActionRow,
  AutomationHeader,
  AutomationUsageCard,
  AutomationUserFooter,
} from "./automation-sidebar.d-parts.js";
import {
  useAutomationReducedMotion,
  useAutomationSidebarState,
} from "./automation-sidebar.e-hooks.js";
import type {
  AutomationCreateAction,
  AutomationFlowsGroup,
  AutomationNavItem,
  AutomationSidebarData,
  AutomationSidebarLabels,
  AutomationSidebarProps,
  AutomationSidebarSurface,
  AutomationUsageMeter,
  AutomationUser,
  AutomationWorkflowItem,
  AutomationWorkspace,
} from "./automation-sidebar.types.js";
import { automationRootClass } from "./automation-sidebar.variants.js";

const EMPTY_AUTOMATION_NAV: readonly AutomationNavItem[] = [];
const FALLBACK_AUTOMATION_WS: AutomationWorkspace = { name: "自动化工作台" };

const pickAutomationAsideAttrs = (
  props: AutomationSidebarProps<unknown>,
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
    surface: _su,
    workspace: _ws,
    create: _cr,
    onSearch: _os,
    nav: _nv,
    flows: _fl,
    usage: _us,
    user: _ur,
    current: _cu,
    defaultCurrent: _dc,
    onSelect: _osl,
    collapsed: _co,
    defaultCollapsed: _dco,
    onCollapsedChange: _occ,
    label: _la,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

interface ResolvedAutomationBundle {
  workspace: AutomationWorkspace;
  create?: AutomationCreateAction;
  navItems: readonly AutomationNavItem[];
  flows?: AutomationFlowsGroup;
  flowItems: readonly AutomationWorkflowItem[];
  usage?: AutomationUsageMeter;
  user?: AutomationUser;
}

const resolveAutomationHead = <TSource,>(
  props: AutomationSidebarProps<TSource>,
  adapted: AutomationSidebarData | undefined,
) => ({
  workspace: props.workspace ?? adapted?.workspace ?? FALLBACK_AUTOMATION_WS,
  create: props.create ?? adapted?.create,
  navItems: dedupeAutomationItems(props.nav ?? adapted?.nav ?? EMPTY_AUTOMATION_NAV),
});

const resolveAutomationBundle = <TSource,>(
  props: AutomationSidebarProps<TSource>,
  adapted: AutomationSidebarData | undefined,
): ResolvedAutomationBundle => {
  const flows = props.flows ?? adapted?.flows;
  return {
    ...resolveAutomationHead(props, adapted),
    flows,
    flowItems: dedupeAutomationItems(flows?.items ?? []),
    usage: props.usage ?? adapted?.usage,
    user: props.user ?? adapted?.user,
  };
};

interface AutomationBodyProps {
  navId: string;
  bundle: ResolvedAutomationBundle;
  surface: AutomationSidebarSurface;
  reducedMotion: boolean;
  labels: AutomationSidebarLabels;
  onSearch?: () => void;
  state: ReturnType<typeof useAutomationSidebarState>;
}

function AutomationMiddleScroll(p: AutomationBodyProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto px-0.5 pb-1">
      <AutomationPrimaryNav
        navId={p.navId}
        items={p.bundle.navItems}
        currentId={p.state.currentId}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onSelectNav={p.state.selectNav}
      />
      <AutomationPinnedFlows
        flows={p.bundle.flows}
        items={p.bundle.flowItems}
        currentId={p.state.currentId}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onSelectFlow={p.state.selectFlow}
      />
    </div>
  );
}

function AutomationSidebarBody(p: AutomationBodyProps) {
  return (
    <>
      <AutomationHeader
        workspace={p.bundle.workspace}
        collapsed={p.state.collapsed}
        labels={p.labels}
        onToggleCollapse={p.state.toggleCollapse}
      />
      <AutomationActionRow
        create={p.bundle.create}
        onSearch={p.onSearch}
        collapsed={p.state.collapsed}
        labels={p.labels}
      />
      <AutomationMiddleScroll {...p} />
      <div className="flex shrink-0 flex-col gap-2.5 px-0.5 pt-0.5">
        {!p.state.collapsed && p.bundle.usage ? (
          <AutomationUsageCard usage={p.bundle.usage} surface={p.surface} />
        ) : null}
        {p.bundle.user ? (
          <AutomationUserFooter
            user={p.bundle.user}
            collapsed={p.state.collapsed}
            labels={p.labels}
          />
        ) : null}
      </div>
    </>
  );
}

export function AutomationSidebar<TSource = AutomationSidebarData>(
  props: AutomationSidebarProps<TSource>,
) {
  const asideId = useId();
  const adapted = useAdaptedData<AutomationSidebarData, TSource>(props);
  const bundle = resolveAutomationBundle(props, adapted);
  const surface = props.surface ?? "clean";
  const reducedMotion = useAutomationReducedMotion();
  const state = useAutomationSidebarState(props, bundle.navItems, bundle.flowItems);
  const labels = useMemo(
    () => ({ ...DEFAULT_AUTOMATION_SIDEBAR_LABELS, ...props.labels }),
    [props.labels],
  );
  const isEmpty = bundle.navItems.length === 0 && bundle.flowItems.length === 0;

  return (
    <aside
      aria-label={props.label ?? `${bundle.workspace.name} ${labels.sidebarLabel} ${asideId}`}
      data-collapsed={state.collapsed ? "true" : undefined}
      data-surface={surface}
      className={automationRootClass(state.collapsed, surface, props.className)}
      {...pickAutomationAsideAttrs(props as AutomationSidebarProps<unknown>)}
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
        <AutomationSidebarBody
          navId={asideId}
          bundle={bundle}
          surface={surface}
          reducedMotion={reducedMotion}
          labels={labels}
          onSearch={props.onSearch}
          state={state}
        />
      </DataState>
    </aside>
  );
}

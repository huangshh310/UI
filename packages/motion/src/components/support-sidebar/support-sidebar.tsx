"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { type ComponentProps, useId, useMemo } from "react";
import { dedupeSupportMenu, DEFAULT_SUPPORT_SIDEBAR_LABELS } from "./support-sidebar.a-model.js";
import { SupportItemList } from "./support-sidebar.c-groups.js";
import { SupportGroupSection } from "./support-sidebar.c-section.js";
import { SupportHeader, SupportSlaCard, SupportUserCard } from "./support-sidebar.d-footer.js";
import { useSupportReducedMotion, useSupportSidebarState } from "./support-sidebar.e-hooks.js";
import type {
  SupportGroup,
  SupportItem,
  SupportSidebarData,
  SupportSidebarLabels,
  SupportSidebarProps,
  SupportSlaSummary,
  SupportUser,
  SupportWorkspace,
} from "./support-sidebar.types.js";
import { spsRootClass } from "./support-sidebar.variants.js";

const EMPTY_SPS_NAV: readonly SupportItem[] = [];
const EMPTY_SPS_GROUPS: readonly SupportGroup[] = [];
const FALLBACK_SPS_WS: SupportWorkspace = { name: "客服收件箱" };

const pickSupportAsideAttrs = (
  props: SupportSidebarProps<unknown>,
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
    onSearch: _os,
    nav: _nv,
    groups: _gr,
    sla: _sl,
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

interface ResolvedSupportBundle {
  workspace: SupportWorkspace;
  navItems: readonly SupportItem[];
  groups: readonly SupportGroup[];
  sla?: SupportSlaSummary;
  user?: SupportUser;
}

const resolveSupportMeta = <TSource,>(
  props: SupportSidebarProps<TSource>,
  adapted: SupportSidebarData | undefined,
) => ({
  workspace: props.workspace ?? adapted?.workspace ?? FALLBACK_SPS_WS,
  sla: props.sla ?? adapted?.sla,
  user: props.user ?? adapted?.user,
});

const resolveSupportBundle = <TSource,>(
  props: SupportSidebarProps<TSource>,
  adapted: SupportSidebarData | undefined,
): ResolvedSupportBundle => ({
  ...resolveSupportMeta(props, adapted),
  ...dedupeSupportMenu(
    props.nav ?? adapted?.nav ?? EMPTY_SPS_NAV,
    props.groups ?? adapted?.groups ?? EMPTY_SPS_GROUPS,
  ),
});

interface SupportBodyProps {
  asideId: string;
  bundle: ResolvedSupportBundle;
  reducedMotion: boolean;
  labels: SupportSidebarLabels;
  onSearch?: () => void;
  state: ReturnType<typeof useSupportSidebarState>;
}

function SupportScrollArea(p: SupportBodyProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto pb-1">
      {p.bundle.navItems.length > 0 ? (
        <nav aria-label={`${p.labels.primaryNavLabel} ${p.asideId}`}>
          <SupportItemList
            asideId={p.asideId}
            items={p.bundle.navItems}
            kind="nav"
            currentId={p.state.currentId}
            collapsed={p.state.collapsed}
            reducedMotion={p.reducedMotion}
            openTreeIds={p.state.openTreeIds}
            labels={p.labels}
            onSelect={p.state.selectItem}
            onToggleTree={p.state.toggleTree}
          />
        </nav>
      ) : null}
      {p.bundle.groups.map((group) => (
        <SupportGroupSection
          key={group.id}
          asideId={p.asideId}
          group={group}
          open={p.state.openGroupIds.has(group.id)}
          currentId={p.state.currentId}
          collapsed={p.state.collapsed}
          reducedMotion={p.reducedMotion}
          openTreeIds={p.state.openTreeIds}
          labels={p.labels}
          onToggleGroup={p.state.toggleGroup}
          onSelect={p.state.selectItem}
          onToggleTree={p.state.toggleTree}
        />
      ))}
    </div>
  );
}

function SupportSidebarBody(p: SupportBodyProps) {
  return (
    <>
      <SupportHeader
        workspace={p.bundle.workspace}
        onSearch={p.onSearch}
        collapsed={p.state.collapsed}
        labels={p.labels}
        onToggleCollapse={p.state.toggleCollapse}
      />
      <SupportScrollArea {...p} />
      <div className="flex shrink-0 flex-col gap-2.5">
        {!p.state.collapsed && p.bundle.sla ? (
          <SupportSlaCard sla={p.bundle.sla} reducedMotion={p.reducedMotion} labels={p.labels} />
        ) : null}
        {p.bundle.user ? (
          <SupportUserCard user={p.bundle.user} collapsed={p.state.collapsed} labels={p.labels} />
        ) : null}
      </div>
    </>
  );
}

export function SupportSidebar<TSource = SupportSidebarData>(props: SupportSidebarProps<TSource>) {
  const asideId = useId();
  const adapted = useAdaptedData<SupportSidebarData, TSource>(props);
  const bundle = resolveSupportBundle(props, adapted);
  const surface = props.surface ?? "clean";
  const reducedMotion = useSupportReducedMotion();
  const state = useSupportSidebarState(props, bundle.navItems, bundle.groups);
  const labels = useMemo(
    () => ({ ...DEFAULT_SUPPORT_SIDEBAR_LABELS, ...props.labels }),
    [props.labels],
  );
  const isEmpty = bundle.navItems.length === 0 && bundle.groups.length === 0;

  return (
    <aside
      aria-label={props.label ?? `${bundle.workspace.name} ${labels.sidebarLabel} ${asideId}`}
      data-collapsed={state.collapsed ? "true" : undefined}
      data-surface={surface}
      className={spsRootClass(state.collapsed, surface, props.className)}
      {...pickSupportAsideAttrs(props as SupportSidebarProps<unknown>)}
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
        className="flex min-h-0 flex-1 flex-col gap-3.5"
      >
        <SupportSidebarBody
          asideId={asideId}
          bundle={bundle}
          reducedMotion={reducedMotion}
          labels={labels}
          onSearch={props.onSearch}
          state={state}
        />
      </DataState>
    </aside>
  );
}

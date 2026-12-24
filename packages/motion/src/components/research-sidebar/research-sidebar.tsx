"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { type ComponentProps, useId, useMemo } from "react";
import { dedupeResearchAll, DEFAULT_RESEARCH_SIDEBAR_LABELS } from "./research-sidebar.a-model.js";
import { ResearchHistorySection } from "./research-sidebar.c-history.js";
import { ResearchNotebookSection, ResearchPrimaryNav } from "./research-sidebar.c-middle.js";
import { ResearchFootCard, ResearchUserFooter } from "./research-sidebar.d-footer.js";
import { ResearchHeader, ResearchStartRow } from "./research-sidebar.d-header.js";
import { useResearchReducedMotion, useResearchSidebarState } from "./research-sidebar.e-hooks.js";
import type {
  ResearchBrand,
  ResearchHistoryGroup,
  ResearchHistoryItem,
  ResearchModelOption,
  ResearchNavItem,
  ResearchNotebookGroup,
  ResearchPrimaryAction,
  ResearchSidebarData,
  ResearchSidebarLabels,
  ResearchSidebarProps,
  ResearchSidebarSurface,
  ResearchSourcesSummary,
  ResearchUser,
} from "./research-sidebar.types.js";
import { rsbRootClass } from "./research-sidebar.variants.js";

const EMPTY_RSB_NAV: readonly ResearchNavItem[] = [];
const FALLBACK_RSB_BRAND: ResearchBrand = { name: "深研工作台" };

const pickResearchAsideAttrs = (
  props: ResearchSidebarProps<unknown>,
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
    brand: _br,
    primary: _pr,
    onSearch: _os,
    nav: _nv,
    notebook: _nb,
    history: _hi,
    sources: _so,
    model: _mo,
    deepResearch: _dr,
    defaultDeepResearch: _ddr,
    onDeepResearchChange: _odrc,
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

interface ResolvedResearchBundle {
  brand: ResearchBrand;
  primary?: ResearchPrimaryAction;
  navItems: readonly ResearchNavItem[];
  notebook?: ResearchNotebookGroup;
  notebookItems: readonly ResearchNavItem[];
  history?: ResearchHistoryGroup;
  historyItems: readonly ResearchHistoryItem[];
  sources?: ResearchSourcesSummary;
  model?: ResearchModelOption;
  user?: ResearchUser;
}

const resolveResearchTop = <TSource,>(
  props: ResearchSidebarProps<TSource>,
  adapted: ResearchSidebarData | undefined,
) => ({
  brand: props.brand ?? adapted?.brand ?? FALLBACK_RSB_BRAND,
  primary: props.primary ?? adapted?.primary,
  notebook: props.notebook ?? adapted?.notebook,
  history: props.history ?? adapted?.history,
});

const resolveResearchBottom = <TSource,>(
  props: ResearchSidebarProps<TSource>,
  adapted: ResearchSidebarData | undefined,
) => ({
  sources: props.sources ?? adapted?.sources,
  model: props.model ?? adapted?.model,
  user: props.user ?? adapted?.user,
});

const resolveResearchBundle = <TSource,>(
  props: ResearchSidebarProps<TSource>,
  adapted: ResearchSidebarData | undefined,
): ResolvedResearchBundle => {
  const top = resolveResearchTop(props, adapted);
  const rawNav = props.nav ?? adapted?.nav ?? EMPTY_RSB_NAV;
  const deduped = dedupeResearchAll(rawNav, top.notebook?.items ?? [], top.history?.items ?? []);
  return { ...top, ...deduped, ...resolveResearchBottom(props, adapted) };
};

interface ResearchBodyProps {
  asideId: string;
  bundle: ResolvedResearchBundle;
  surface: ResearchSidebarSurface;
  reducedMotion: boolean;
  showDeepResearch: boolean;
  labels: ResearchSidebarLabels;
  onSearch?: () => void;
  state: ReturnType<typeof useResearchSidebarState>;
}

function ResearchScrollArea(p: ResearchBodyProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto pb-1">
      <ResearchPrimaryNav
        navId={p.asideId}
        items={p.bundle.navItems}
        currentId={p.state.currentId}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onSelectNav={p.state.selectNav}
      />
      <ResearchNotebookSection
        sectionId={p.asideId}
        notebook={p.bundle.notebook}
        items={p.bundle.notebookItems}
        currentId={p.state.currentId}
        open={p.state.notebookOpen}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onToggleOpen={p.state.toggleNotebook}
        onSelectItem={p.state.selectNotebook}
      />
      <ResearchHistorySection
        sectionId={p.asideId}
        history={p.bundle.history}
        items={p.bundle.historyItems}
        currentId={p.state.currentId}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onSelectHistory={p.state.selectHistory}
      />
    </div>
  );
}

function ResearchSidebarBody(p: ResearchBodyProps) {
  return (
    <>
      <ResearchHeader
        brand={p.bundle.brand}
        collapsed={p.state.collapsed}
        labels={p.labels}
        onToggleCollapse={p.state.toggleCollapse}
      />
      <ResearchStartRow
        primary={p.bundle.primary}
        onSearch={p.onSearch}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
      />
      <ResearchScrollArea {...p} />
      <div className="flex shrink-0 flex-col gap-2">
        <ResearchFootCard
          sources={p.bundle.sources}
          model={p.bundle.model}
          deepResearch={p.state.deepResearch}
          showDeepResearch={p.showDeepResearch}
          surface={p.surface}
          collapsed={p.state.collapsed}
          labels={p.labels}
          onToggleDeepResearch={p.state.toggleDeepResearch}
        />
        {p.bundle.user ? (
          <ResearchUserFooter user={p.bundle.user} collapsed={p.state.collapsed} />
        ) : null}
      </div>
    </>
  );
}

const hasDeepResearchControl = (props: ResearchSidebarProps<unknown>): boolean =>
  props.onDeepResearchChange !== undefined ||
  props.deepResearch !== undefined ||
  props.defaultDeepResearch !== undefined;

const isResearchBundleEmpty = (bundle: ResolvedResearchBundle): boolean =>
  bundle.navItems.length === 0 &&
  bundle.notebookItems.length === 0 &&
  bundle.historyItems.length === 0;

function useResearchSidebarSetup<TSource>(props: ResearchSidebarProps<TSource>) {
  const asideId = useId();
  const bundle = resolveResearchBundle(props, useAdaptedData<ResearchSidebarData, TSource>(props));
  const surface = props.surface ?? "clean";
  const reducedMotion = useResearchReducedMotion();
  const state = useResearchSidebarState(
    props,
    bundle.navItems,
    bundle.notebookItems,
    bundle.historyItems,
  );
  const labels = useMemo(
    () => ({ ...DEFAULT_RESEARCH_SIDEBAR_LABELS, ...props.labels }),
    [props.labels],
  );
  return { asideId, bundle, surface, reducedMotion, state, labels };
}

export function ResearchSidebar<TSource = ResearchSidebarData>(
  props: ResearchSidebarProps<TSource>,
) {
  const { asideId, bundle, surface, reducedMotion, state, labels } = useResearchSidebarSetup(props);
  const rawProps = props as ResearchSidebarProps<unknown>;

  return (
    <aside
      aria-label={props.label ?? `${bundle.brand.name} ${labels.sidebarLabel} ${asideId}`}
      data-collapsed={state.collapsed ? "true" : undefined}
      data-surface={surface}
      className={rsbRootClass(state.collapsed, surface, props.className)}
      {...pickResearchAsideAttrs(rawProps)}
    >
      <DataState
        status={resolveDataStatus(props.status, isResearchBundleEmpty(bundle))}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className="flex min-h-0 flex-1 flex-col gap-3"
      >
        <ResearchSidebarBody
          asideId={asideId}
          bundle={bundle}
          surface={surface}
          reducedMotion={reducedMotion}
          showDeepResearch={hasDeepResearchControl(rawProps)}
          labels={labels}
          onSearch={props.onSearch}
          state={state}
        />
      </DataState>
    </aside>
  );
}

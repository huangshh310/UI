"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { type ComponentProps, useId, useMemo } from "react";
import {
  DEFAULT_PLATFORM_SIDEBAR_LABELS,
  dedupePlatformItems,
} from "./platform-sidebar.a-model.js";
import { PlatformPrimaryNav, PlatformSpacesSection } from "./platform-sidebar.c-middle.js";
import {
  PlatformFooterLinks,
  PlatformGpuCard,
  PlatformUserRow,
} from "./platform-sidebar.d-footer.js";
import { PlatformHeader, PlatformModeSwitcher } from "./platform-sidebar.d-parts.js";
import { usePlatformReducedMotion, usePlatformSidebarState } from "./platform-sidebar.e-hooks.js";
import type {
  PlatformFooterLink,
  PlatformGpuUsage,
  PlatformModeOption,
  PlatformNavItem,
  PlatformNotifications,
  PlatformSidebarData,
  PlatformSidebarLabels,
  PlatformSidebarProps,
  PlatformSidebarSurface,
  PlatformSpaceItem,
  PlatformSpacesGroup,
  PlatformUser,
  PlatformWorkspace,
} from "./platform-sidebar.types.js";
import { platformRootClass } from "./platform-sidebar.variants.js";

const EMPTY_PLATFORM_NAV: readonly PlatformNavItem[] = [];
const EMPTY_PLATFORM_MODES: readonly PlatformModeOption[] = [];
const EMPTY_PLATFORM_LINKS: readonly PlatformFooterLink[] = [];
const FALLBACK_PLATFORM_WS: PlatformWorkspace = { name: "智算云平台" };

const pickPlatformAsideAttrs = (
  props: PlatformSidebarProps<unknown>,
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
    modes: _ms,
    mode: _m,
    defaultMode: _dm,
    onModeChange: _omc,
    onSearch: _os,
    notifications: _nt,
    nav: _nv,
    spaces: _sp,
    usage: _us,
    links: _lk,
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

interface ResolvedPlatformBundle {
  workspace: PlatformWorkspace;
  modes: readonly PlatformModeOption[];
  notifications?: PlatformNotifications;
  navItems: readonly PlatformNavItem[];
  spaces?: PlatformSpacesGroup;
  spaceItems: readonly PlatformSpaceItem[];
  usage?: PlatformGpuUsage;
  links: readonly PlatformFooterLink[];
  user?: PlatformUser;
}

const resolvePlatformHead = <TSource,>(
  props: PlatformSidebarProps<TSource>,
  adapted: PlatformSidebarData | undefined,
) => ({
  workspace: props.workspace ?? adapted?.workspace ?? FALLBACK_PLATFORM_WS,
  modes: props.modes ?? adapted?.modes ?? EMPTY_PLATFORM_MODES,
  notifications: props.notifications ?? adapted?.notifications,
});

const resolvePlatformFoot = <TSource,>(
  props: PlatformSidebarProps<TSource>,
  adapted: PlatformSidebarData | undefined,
) => ({
  usage: props.usage ?? adapted?.usage,
  links: dedupePlatformItems(props.links ?? adapted?.links ?? EMPTY_PLATFORM_LINKS),
  user: props.user ?? adapted?.user,
});

const resolvePlatformBundle = <TSource,>(
  props: PlatformSidebarProps<TSource>,
  adapted: PlatformSidebarData | undefined,
): ResolvedPlatformBundle => {
  const spaces = props.spaces ?? adapted?.spaces;
  return {
    ...resolvePlatformHead(props, adapted),
    navItems: dedupePlatformItems(props.nav ?? adapted?.nav ?? EMPTY_PLATFORM_NAV),
    spaces,
    spaceItems: dedupePlatformItems(spaces?.items ?? []),
    ...resolvePlatformFoot(props, adapted),
  };
};

interface PlatformBodyProps {
  asideId: string;
  bundle: ResolvedPlatformBundle;
  surface: PlatformSidebarSurface;
  reducedMotion: boolean;
  labels: PlatformSidebarLabels;
  onSearch?: () => void;
  state: ReturnType<typeof usePlatformSidebarState>;
}

function PlatformMiddleScroll(p: PlatformBodyProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pb-1">
      <PlatformPrimaryNav
        navId={p.asideId}
        items={p.bundle.navItems}
        currentId={p.state.currentId}
        collapsed={p.state.collapsed}
        labels={p.labels}
        onSelectNav={p.state.selectNav}
      />
      <PlatformSpacesSection
        sectionId={p.asideId}
        spaces={p.bundle.spaces}
        items={p.bundle.spaceItems}
        currentId={p.state.currentId}
        collapsed={p.state.collapsed}
        reducedMotion={p.reducedMotion}
        labels={p.labels}
        onSelectSpace={p.state.selectSpace}
      />
    </div>
  );
}

function PlatformSidebarBody(p: PlatformBodyProps) {
  return (
    <>
      <PlatformHeader
        workspace={p.bundle.workspace}
        notifications={p.bundle.notifications}
        onSearch={p.onSearch}
        collapsed={p.state.collapsed}
        labels={p.labels}
        onToggleCollapse={p.state.toggleCollapse}
      />
      {!p.state.collapsed ? (
        <PlatformModeSwitcher
          modes={p.bundle.modes}
          activeModeId={p.state.modeId}
          labels={p.labels}
          onSelectMode={p.state.selectMode}
        />
      ) : null}
      <PlatformMiddleScroll {...p} />
      <div className="grid shrink-0 gap-2">
        {p.bundle.usage ? (
          <PlatformGpuCard
            usage={p.bundle.usage}
            surface={p.surface}
            collapsed={p.state.collapsed}
          />
        ) : null}
        <PlatformFooterLinks
          links={p.bundle.links}
          currentId={p.state.currentId}
          collapsed={p.state.collapsed}
          onSelectLink={p.state.selectLink}
        />
        {p.bundle.user ? (
          <PlatformUserRow user={p.bundle.user} collapsed={p.state.collapsed} labels={p.labels} />
        ) : null}
      </div>
    </>
  );
}

export function PlatformSidebar<TSource = PlatformSidebarData>(
  props: PlatformSidebarProps<TSource>,
) {
  const asideId = useId();
  const adapted = useAdaptedData<PlatformSidebarData, TSource>(props);
  const bundle = resolvePlatformBundle(props, adapted);
  const surface = props.surface ?? "clean";
  const reducedMotion = usePlatformReducedMotion();
  const state = usePlatformSidebarState(props, bundle.modes, bundle.navItems, bundle.spaceItems);
  const labels = useMemo(
    () => ({ ...DEFAULT_PLATFORM_SIDEBAR_LABELS, ...props.labels }),
    [props.labels],
  );
  const isEmpty = bundle.navItems.length === 0 && bundle.spaceItems.length === 0;

  return (
    <aside
      aria-label={props.label ?? `${bundle.workspace.name} ${labels.sidebarLabel} ${asideId}`}
      data-collapsed={state.collapsed ? "true" : undefined}
      data-surface={surface}
      className={platformRootClass(state.collapsed, surface, props.className)}
      {...pickPlatformAsideAttrs(props as PlatformSidebarProps<unknown>)}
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
        <PlatformSidebarBody
          asideId={asideId}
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

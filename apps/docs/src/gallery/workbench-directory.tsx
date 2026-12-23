"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { WorkbenchEntry } from "@/registry/registry.types";
import { useDirectoryFilter } from "./use-directory-filter";
import { WorkbenchCard } from "./workbench-card";
import {
  type IndexedWorkbenchEntry,
  WorkbenchPager,
  WorkbenchStageHeader,
} from "./workbench-chrome";
import {
  WorkbenchMobileDrawer,
  type WorkbenchNavGroup,
  type WorkbenchNavProps,
  WorkbenchSidebar,
} from "./workbench-nav";

export interface WorkbenchDirectoryProps {
  kind: "block" | "template";
  title: string;
  description: string;
  basePath: "/blocks" | "/templates";
  navLabel: string;
  drawerTitle: string;
  searchLabel: string;
  searchPlaceholder: string;
  emptyText: string;
  itemUnit: string;
  groups: WorkbenchNavGroup[];
  renderDemo: (entry: WorkbenchEntry) => ReactNode;
}

const decodeHashSlug = (hash: string): string => {
  if (!hash.startsWith("#")) return "";
  try {
    return decodeURIComponent(hash.slice(1));
  } catch {
    return "";
  }
};

const readRequestedSlug = (
  entryIndex: ReadonlyMap<string, IndexedWorkbenchEntry>,
): string | null => {
  const fromQuery = new URLSearchParams(window.location.search).get("item");
  if (fromQuery && entryIndex.has(fromQuery)) return fromQuery;
  const fromHash = decodeHashSlug(window.location.hash);
  return fromHash && entryIndex.has(fromHash) ? fromHash : null;
};

const scrollTopIfNeeded = () => {
  if (window.scrollY <= 120) return;
  const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "auto"
    : "smooth";
  window.scrollTo({ top: 0, behavior });
};

const useWorkbenchIndex = (groups: WorkbenchNavGroup[]) =>
  useMemo(() => {
    const ordered: WorkbenchEntry[] = [];
    const indexMap = new Map<string, IndexedWorkbenchEntry>();
    for (const group of groups) {
      for (const entry of group.items) {
        indexMap.set(entry.slug, {
          entry,
          groupId: group.id,
          groupLabel: group.label,
          index: ordered.length,
        });
        ordered.push(entry);
      }
    }
    return { ordered, indexMap };
  }, [groups]);

const useWorkbenchState = (
  basePath: "/blocks" | "/templates",
  groups: WorkbenchNavGroup[],
  ordered: WorkbenchEntry[],
  indexMap: ReadonlyMap<string, IndexedWorkbenchEntry>,
) => {
  const fallbackSlug = ordered[0]?.slug ?? "";
  const [activeSlug, setActiveSlug] = useState(fallbackSlug);
  const [openGroups, setOpenGroups] = useState<ReadonlySet<string>>(
    () => new Set(groups[0] ? [groups[0].id] : []),
  );

  const ensureGroupOpen = useCallback((groupId: string) => {
    setOpenGroups((prev) => (prev.has(groupId) ? prev : new Set([...prev, groupId])));
  }, []);

  useEffect(() => {
    const syncFromUrl = () => {
      const requested = readRequestedSlug(indexMap) ?? fallbackSlug;
      const meta = indexMap.get(requested);
      if (!meta) return;
      setActiveSlug(meta.entry.slug);
      ensureGroupOpen(meta.groupId);
    };
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, [indexMap, fallbackSlug, ensureGroupOpen]);

  const selectSlug = useCallback(
    (slug: string) => {
      const meta = indexMap.get(slug);
      if (!meta) return;
      setActiveSlug(slug);
      ensureGroupOpen(meta.groupId);
      const nextUrl = `${basePath}?item=${encodeURIComponent(slug)}`;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.pushState(null, "", nextUrl);
      }
      scrollTopIfNeeded();
    },
    [basePath, indexMap, ensureGroupOpen],
  );

  const toggleGroup = useCallback((groupId: string) => {
    setOpenGroups((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }, []);

  return { activeSlug, openGroups, setOpenGroups, selectSlug, toggleGroup };
};

const filterGroups = (
  groups: WorkbenchNavGroup[],
  searching: boolean,
  matches: WorkbenchEntry[],
): WorkbenchNavGroup[] => {
  if (!searching) return groups;
  const matchSet = new Set(matches.map((entry) => entry.slug));
  return groups
    .map((group) => ({ ...group, items: group.items.filter((item) => matchSet.has(item.slug)) }))
    .filter((group) => group.items.length > 0);
};

const useWorkbenchViewModel = (props: WorkbenchDirectoryProps) => {
  const { ordered, indexMap } = useWorkbenchIndex(props.groups);
  const state = useWorkbenchState(props.basePath, props.groups, ordered, indexMap);
  const { query, setQuery, searching, matches } = useDirectoryFilter(ordered);
  const visibleGroups = useMemo(
    () => filterGroups(props.groups, searching, matches),
    [props.groups, searching, matches],
  );
  const activeMeta = indexMap.get(state.activeSlug) ?? indexMap.get(ordered[0]?.slug ?? "") ?? null;
  const allExpanded = props.groups.every((group) => state.openGroups.has(group.id));
  const toggleAllGroups = () => {
    if (!activeMeta) return;
    state.setOpenGroups(
      allExpanded ? new Set([activeMeta.groupId]) : new Set(props.groups.map((group) => group.id)),
    );
  };
  const previous =
    activeMeta && ordered[activeMeta.index - 1]
      ? indexMap.get(ordered[activeMeta.index - 1]!.slug)
      : undefined;
  const next =
    activeMeta && ordered[activeMeta.index + 1]
      ? indexMap.get(ordered[activeMeta.index + 1]!.slug)
      : undefined;

  const navProps: WorkbenchNavProps | null = activeMeta
    ? {
        kind: props.kind,
        basePath: props.basePath,
        navLabel: props.navLabel,
        searchLabel: props.searchLabel,
        searchPlaceholder: props.searchPlaceholder,
        emptyText: props.emptyText,
        itemUnit: props.itemUnit,
        totalCount: ordered.length,
        matchedCount: matches.length,
        query,
        searching,
        groups: visibleGroups,
        activeSlug: activeMeta.entry.slug,
        activeGroupId: activeMeta.groupId,
        openGroups: state.openGroups,
        allExpanded,
        onQueryChange: setQuery,
        onToggleGroup: state.toggleGroup,
        onToggleAllGroups: toggleAllGroups,
        onSelect: state.selectSlug,
      }
    : null;

  return { ordered, activeMeta, previous, next, navProps, selectSlug: state.selectSlug };
};

export const WorkbenchDirectory = (props: WorkbenchDirectoryProps) => {
  const vm = useWorkbenchViewModel(props);
  if (!vm.activeMeta || !vm.navProps) return null;

  return (
    <div className="mx-auto max-w-[1400px] px-5 pt-8 pb-24 md:px-9">
      <div className="grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <aside className="hidden lg:block">
          <WorkbenchSidebar {...vm.navProps} />
        </aside>
        <div className="min-w-0">
          <WorkbenchMobileDrawer
            navProps={vm.navProps}
            activeEntryName={vm.activeMeta.entry.name}
            activeGroupLabel={vm.activeMeta.groupLabel}
            drawerTitle={props.drawerTitle}
          />
          <WorkbenchStageHeader
            title={props.title}
            description={props.description}
            currentIndex={vm.activeMeta.index}
            totalCount={vm.ordered.length}
            previous={vm.previous?.entry}
            next={vm.next?.entry}
            onSelect={vm.selectSlug}
          />
          <WorkbenchCard
            key={vm.activeMeta.entry.slug}
            entry={vm.activeMeta.entry}
            demo={props.renderDemo(vm.activeMeta.entry)}
            categoryLabel={vm.activeMeta.groupLabel}
            index={0}
            eager
            variant={props.kind}
          />
          <WorkbenchPager previous={vm.previous} next={vm.next} onSelect={vm.selectSlug} />
        </div>
      </div>
    </div>
  );
};

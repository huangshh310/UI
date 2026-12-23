"use client";

import { usePathname } from "next/navigation";
import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { SECTION_META } from "@/registry/helpers";
import type { EntryKind } from "@/registry/registry.types";
import { IntentLink } from "@/site/intent-link";
import {
  SIDEBAR_ITEM_CLASSES,
  SidebarCategoryTrigger,
  SidebarSearchInput,
} from "./sidebar-primitives";
import { SECTION_ORDER, SectionSwitcher } from "./sidebar-section-switcher";

export interface SidebarGroup {
  id: string;
  label: string;
  items: { slug: string; name: string }[];
}

export interface SidebarSelection {
  kind: EntryKind;
  groupId: string;
  groupLabel: string;
  itemName: string;
}

export const activeSlugFromPathname = (pathname: string): string => {
  const segments = pathname.split("/").filter(Boolean);
  return segments[0] === "components" ? (segments[1] ?? "") : "";
};

const findInKind = (
  groups: SidebarGroup[],
  kind: EntryKind,
  slug: string,
): SidebarSelection | null => {
  for (const group of groups) {
    const hit = group.items.find((item) => item.slug === slug);
    if (hit) return { kind, groupId: group.id, groupLabel: group.label, itemName: hit.name };
  }
  return null;
};

export const resolveSidebarSelection = (
  groupsByKind: Record<EntryKind, SidebarGroup[]>,
  activeSlug: string,
): SidebarSelection => {
  for (const kind of SECTION_ORDER) {
    const match = findInKind(groupsByKind[kind], kind, activeSlug);
    if (match) return match;
  }
  const fallback = groupsByKind.component[0];
  return {
    kind: "component",
    groupId: fallback?.id ?? "",
    groupLabel: fallback?.label ?? SECTION_META.component.label,
    itemName: fallback?.items[0]?.name ?? "",
  };
};

const useSidebarScroll = (activeSlug: string, activeKind: EntryKind) => {
  const navRef = useRef<HTMLElement>(null);
  const initializedRef = useRef(false);
  const prevKindRef = useRef<EntryKind>(activeKind);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav || !activeSlug) return;
    if (prevKindRef.current !== activeKind) {
      prevKindRef.current = activeKind;
      initializedRef.current = false;
      nav.scrollTop = 0;
    }
    const active = nav.querySelector<HTMLElement>('[aria-current="page"]');
    if (!active) return;

    const navRect = nav.getBoundingClientRect();
    const itemRect = active.getBoundingClientRect();
    const isAbove = itemRect.top < navRect.top + 12;
    const isBelow = itemRect.bottom > navRect.bottom - 12;

    if (!initializedRef.current) {
      initializedRef.current = true;
      if (isAbove || isBelow) {
        const offset = itemRect.top - navRect.top + nav.scrollTop;
        nav.scrollTop = Math.max(0, offset - nav.clientHeight / 2 + active.offsetHeight / 2);
      }
      return;
    }

    if (isAbove) nav.scrollTop += itemRect.top - navRect.top - 24;
    else if (isBelow) nav.scrollTop += itemRect.bottom - navRect.bottom + 24;
  }, [activeSlug, activeKind]);

  return navRef;
};

interface CategoryGroupProps {
  group: SidebarGroup;
  activeSlug: string;
  expanded: boolean;
  hasActiveItem: boolean;
  onToggle: (groupId: string) => void;
  onSelectSlug: (slug: string) => void;
}

const CategoryGroup = (p: CategoryGroupProps) => {
  const panelId = useId();
  return (
    <div>
      <SidebarCategoryTrigger
        label={p.group.label}
        count={p.group.items.length}
        expanded={p.expanded}
        panelId={panelId}
        hasActiveItem={p.hasActiveItem}
        onToggle={() => p.onToggle(p.group.id)}
      />
      {p.expanded && (
        <ul id={panelId} className="mt-0.5 flex flex-col gap-0.5 pl-2">
          {p.group.items.map(({ slug, name }) => {
            const current = slug === p.activeSlug;
            return (
              <li key={slug}>
                <IntentLink
                  href={`/components/${slug}`}
                  onClick={() => p.onSelectSlug(slug)}
                  aria-current={current ? "page" : undefined}
                  className={SIDEBAR_ITEM_CLASSES}
                >
                  <span className="truncate">{name}</span>
                  {current && (
                    <span
                      aria-hidden="true"
                      className="size-1.5 shrink-0 rounded-full bg-primary"
                    />
                  )}
                </IntentLink>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

const isGroupExpanded = (
  kind: EntryKind,
  groupId: string,
  activeGroupId: string,
  searching: boolean,
  overrides: Record<string, boolean>,
): boolean => {
  if (searching) return true;
  if (Object.hasOwn(overrides, groupId)) return Boolean(overrides[groupId]);
  return kind === "component" ? true : groupId === activeGroupId;
};

const filterSidebarGroups = (groups: SidebarGroup[], needle: string): SidebarGroup[] => {
  if (!needle) return groups;
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter(
        (item) =>
          item.name.toLowerCase().includes(needle) || item.slug.toLowerCase().includes(needle),
      ),
    }))
    .filter((group) => group.items.length > 0);
};

const useSidebarNavState = (groupsByKind: Record<EntryKind, SidebarGroup[]>) => {
  const pathname = usePathname();
  const routeSlug = activeSlugFromPathname(pathname);
  const [pending, setPending] = useState<{ fromPath: string; slug: string } | null>(null);
  const [query, setQuery] = useState("");
  const [overridesByKind, setOverridesByKind] = useState<
    Record<EntryKind, Record<string, boolean>>
  >({ component: {}, block: {}, template: {} });

  const activeSlug = pending && pending.fromPath === pathname ? pending.slug : routeSlug;
  const selection = useMemo(
    () => resolveSidebarSelection(groupsByKind, activeSlug),
    [groupsByKind, activeSlug],
  );
  const needle = useDeferredValue(query).trim().toLowerCase();
  const visibleGroups = useMemo(
    () => filterSidebarGroups(groupsByKind[selection.kind], needle),
    [groupsByKind, selection.kind, needle],
  );
  const overrides = overridesByKind[selection.kind];
  const toggleGroup = (groupId: string) => {
    const next = !isGroupExpanded(selection.kind, groupId, selection.groupId, false, overrides);
    setOverridesByKind((prev) => ({
      ...prev,
      [selection.kind]: { ...prev[selection.kind], [groupId]: next },
    }));
  };
  const markPending = (slug: string) => setPending({ fromPath: pathname, slug });
  return {
    activeSlug,
    selection,
    query,
    setQuery,
    needle,
    visibleGroups,
    overrides,
    toggleGroup,
    markPending,
  };
};

export const SidebarNavContent = ({
  groupsByKind,
  onNavigate,
}: {
  groupsByKind: Record<EntryKind, SidebarGroup[]>;
  onNavigate?: () => void;
}) => {
  const s = useSidebarNavState(groupsByKind);
  return (
    <>
      <SectionSwitcher activeKind={s.selection.kind} onNavigate={onNavigate} />
      <SidebarSearchInput
        label="筛选导航列表"
        placeholder="筛选导航…"
        clearLabel="清空筛选"
        query={s.query}
        onChange={s.setQuery}
      />
      {s.visibleGroups.length === 0 ? (
        <p className="m-0 rounded-2xl bg-(--site-surface) px-3 py-8 text-center text-xs text-muted-foreground">
          没有匹配的导航项
        </p>
      ) : (
        <div className="flex shrink-0 flex-col gap-1">
          {s.visibleGroups.map((group) => (
            <CategoryGroup
              key={group.id}
              group={group}
              activeSlug={s.activeSlug}
              expanded={isGroupExpanded(
                s.selection.kind,
                group.id,
                s.selection.groupId,
                s.needle.length > 0,
                s.overrides,
              )}
              hasActiveItem={group.id === s.selection.groupId}
              onToggle={s.toggleGroup}
              onSelectSlug={(slug) => {
                s.markPending(slug);
                onNavigate?.();
              }}
            />
          ))}
        </div>
      )}
    </>
  );
};

export const ComponentSidebar = ({
  groupsByKind,
}: {
  groupsByKind: Record<EntryKind, SidebarGroup[]>;
}) => {
  const pathname = usePathname();
  const routeSlug = activeSlugFromPathname(pathname);
  const activeKind = useMemo(
    () => resolveSidebarSelection(groupsByKind, routeSlug).kind,
    [groupsByKind, routeSlug],
  );
  const navRef = useSidebarScroll(routeSlug, activeKind);

  return (
    <nav
      ref={navRef}
      aria-label="组件导航"
      className="sticky top-20 flex max-h-[calc(100dvh-5.5rem)] flex-col gap-3 overflow-y-auto overscroll-contain px-1 pt-1 pr-1.5 pb-10 [scrollbar-width:thin]"
    >
      <SidebarNavContent groupsByKind={groupsByKind} />
    </nav>
  );
};

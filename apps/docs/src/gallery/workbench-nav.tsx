"use client";

import { Sheet } from "@matt-ui/ui/sheet";
import { useEffect, useId, useRef, useState } from "react";
import {
  MobileNavTrigger,
  SIDEBAR_FOCUS_RING,
  SIDEBAR_ITEM_CLASSES,
  SidebarCategoryTrigger,
  SidebarSearchInput,
} from "@/detail/sidebar-primitives";
import { SectionSwitcher } from "@/detail/sidebar-section-switcher";
import type { WorkbenchEntry } from "@/registry/registry.types";

export interface WorkbenchNavGroup {
  id: string;
  label: string;
  items: WorkbenchEntry[];
}

export interface WorkbenchNavProps {
  kind: "block" | "template";
  basePath: "/blocks" | "/templates";
  navLabel: string;
  searchLabel: string;
  searchPlaceholder: string;
  emptyText: string;
  itemUnit: string;
  totalCount: number;
  matchedCount: number;
  query: string;
  searching: boolean;
  groups: WorkbenchNavGroup[];
  activeSlug: string;
  activeGroupId: string;
  openGroups: ReadonlySet<string>;
  allExpanded: boolean;
  onQueryChange: (value: string) => void;
  onToggleGroup: (groupId: string) => void;
  onToggleAllGroups: () => void;
  onSelect: (slug: string) => void;
}

const isPlainLeftClick = (event: React.MouseEvent<HTMLAnchorElement>) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

interface CollapsibleCategoryGroupProps {
  group: WorkbenchNavGroup;
  basePath: "/blocks" | "/templates";
  expanded: boolean;
  activeSlug: string;
  hasActiveItem: boolean;
  onToggle: (groupId: string) => void;
  onSelect: (slug: string) => void;
}

const CategoryItemLink = ({
  item,
  basePath,
  current,
  onSelect,
}: {
  item: WorkbenchEntry;
  basePath: "/blocks" | "/templates";
  current: boolean;
  onSelect: (slug: string) => void;
}) => (
  <li>
    <a
      href={`${basePath}?item=${encodeURIComponent(item.slug)}`}
      aria-current={current ? "page" : undefined}
      onClick={(event) => {
        if (!isPlainLeftClick(event)) return;
        event.preventDefault();
        onSelect(item.slug);
      }}
      className={SIDEBAR_ITEM_CLASSES}
    >
      <span className="truncate">{item.name}</span>
      {current && <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-primary" />}
    </a>
  </li>
);

const CollapsibleCategoryGroup = (p: CollapsibleCategoryGroupProps) => {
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
          {p.group.items.map((item) => (
            <CategoryItemLink
              key={item.slug}
              item={item}
              basePath={p.basePath}
              current={item.slug === p.activeSlug}
              onSelect={p.onSelect}
            />
          ))}
        </ul>
      )}
    </div>
  );
};

interface SidebarMetaRowProps {
  searching: boolean;
  matchedCount: number;
  totalCount: number;
  itemUnit: string;
  allExpanded: boolean;
  onToggleAllGroups: () => void;
}

const SidebarMetaRow = (p: SidebarMetaRowProps) => (
  <div className="flex shrink-0 items-center justify-between gap-2 px-2">
    <span className="font-mono text-[11px] font-medium tabular-nums text-muted-foreground">
      {p.searching
        ? `${p.matchedCount} / ${p.totalCount} ${p.itemUnit}`
        : `${p.totalCount} ${p.itemUnit}`}
    </span>
    {!p.searching && (
      <button
        type="button"
        aria-expanded={p.allExpanded}
        onClick={p.onToggleAllGroups}
        className={`cursor-pointer rounded-md px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-(--site-surface) hover:text-foreground ${SIDEBAR_FOCUS_RING}`}
      >
        {p.allExpanded ? "仅展当前" : "展开全部"}
      </button>
    )}
  </div>
);

interface WorkbenchNavBodyProps {
  props: WorkbenchNavProps;
  onSelectItem: (slug: string) => void;
  onNavigateSection?: () => void;
}

const WorkbenchNavBody = ({ props, onSelectItem, onNavigateSection }: WorkbenchNavBodyProps) => {
  const firstMatchSlug = props.groups[0]?.items[0]?.slug ?? null;
  return (
    <>
      <SectionSwitcher activeKind={props.kind} onNavigate={onNavigateSection} />
      <SidebarSearchInput
        label={props.searchLabel}
        placeholder={props.searchPlaceholder}
        clearLabel="清空搜索"
        query={props.query}
        onChange={props.onQueryChange}
        onEnter={firstMatchSlug ? () => onSelectItem(firstMatchSlug) : undefined}
      />
      <SidebarMetaRow
        searching={props.searching}
        matchedCount={props.matchedCount}
        totalCount={props.totalCount}
        itemUnit={props.itemUnit}
        allExpanded={props.allExpanded}
        onToggleAllGroups={props.onToggleAllGroups}
      />
      {props.groups.length === 0 ? (
        <p className="m-0 rounded-2xl bg-(--site-surface) px-3 py-8 text-center text-xs text-muted-foreground">
          {props.emptyText}
        </p>
      ) : (
        <div className="flex shrink-0 flex-col gap-1">
          {props.groups.map((group) => (
            <CollapsibleCategoryGroup
              key={group.id}
              group={group}
              basePath={props.basePath}
              expanded={props.searching || props.openGroups.has(group.id)}
              activeSlug={props.activeSlug}
              hasActiveItem={group.id === props.activeGroupId}
              onToggle={props.onToggleGroup}
              onSelect={onSelectItem}
            />
          ))}
        </div>
      )}
    </>
  );
};

export const WorkbenchSidebar = (props: WorkbenchNavProps) => {
  const navRef = useRef<HTMLElement>(null);
  const { activeSlug } = props;

  useEffect(() => {
    if (!activeSlug) return;
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active) return;
    const navRect = nav.getBoundingClientRect();
    const itemRect = active.getBoundingClientRect();
    if (itemRect.top < navRect.top + 12) {
      nav.scrollTop += itemRect.top - navRect.top - 24;
    } else if (itemRect.bottom > navRect.bottom - 12) {
      nav.scrollTop += itemRect.bottom - navRect.bottom + 24;
    }
  }, [activeSlug]);

  return (
    <nav
      ref={navRef}
      aria-label={props.navLabel}
      className="sticky top-20 flex max-h-[calc(100dvh-5.5rem)] flex-col gap-3 overflow-y-auto overscroll-contain px-1 pt-1 pr-1.5 pb-10 [scrollbar-width:thin]"
    >
      <WorkbenchNavBody props={props} onSelectItem={props.onSelect} />
    </nav>
  );
};

interface WorkbenchMobileDrawerProps {
  navProps: WorkbenchNavProps;
  activeEntryName: string;
  activeGroupLabel: string;
  drawerTitle: string;
}

export const WorkbenchMobileDrawer = (p: WorkbenchMobileDrawerProps) => {
  const [open, setOpen] = useState(false);

  const handleSelect = (slug: string) => {
    p.navProps.onSelect(slug);
    setOpen(false);
  };

  return (
    <div className="mb-4 lg:hidden">
      <MobileNavTrigger
        eyebrow={p.activeGroupLabel}
        title={p.activeEntryName}
        ariaLabel={`打开${p.drawerTitle}`}
        open={open}
        onOpen={() => setOpen(true)}
      />
      <Sheet
        open={open}
        onOpenChange={setOpen}
        side="left"
        size="sm"
        title={p.drawerTitle}
        badge={`${p.navProps.totalCount} ${p.navProps.itemUnit}`}
        labels={{ close: "关闭导航" }}
      >
        <nav aria-label={`移动${p.navProps.navLabel}`} className="flex flex-col gap-3 pb-4">
          <WorkbenchNavBody
            props={p.navProps}
            onSelectItem={handleSelect}
            onNavigateSection={() => setOpen(false)}
          />
        </nav>
      </Sheet>
    </div>
  );
};

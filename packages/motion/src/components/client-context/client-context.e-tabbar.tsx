"use client";

import { cn } from "@matt-ui/utils";
import { Check, ChevronDown, Filter, Search, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState, type RefObject } from "react";
import type {
  ClientContextEntry,
  ClientContextEntryFilter,
  ClientContextLabels,
  ClientContextTab,
} from "./client-context.types.js";
import { clientContextActionBtnClass } from "./client-context.variants.js";

const TAB_KEYS: readonly ClientContextTab[] = ["context", "reports", "financials", "settings"];

const getTabLabel = (tab: ClientContextTab, labels: ClientContextLabels): string => {
  if (tab === "context") return labels.tabContext;
  if (tab === "reports") return labels.tabReports;
  if (tab === "financials") return labels.tabFinancials;
  return labels.tabSettings;
};

const buildFilterOptions = (
  entries: readonly ClientContextEntry[],
  labels: ClientContextLabels,
): readonly { id: ClientContextEntryFilter; label: string; count: number }[] => [
  { id: "all", label: labels.filterAll, count: entries.length },
  { id: "note", label: labels.filterNotes, count: entries.filter((i) => i.kind === "note").length },
  {
    id: "files",
    label: labels.filterFiles,
    count: entries.filter((i) => i.kind === "files").length,
  },
  {
    id: "report",
    label: labels.filterReports,
    count: entries.filter((i) => i.kind === "report").length,
  },
  {
    id: "integration",
    label: labels.filterIntegrations,
    count: entries.filter((i) => i.kind === "integration").length,
  },
];

const FilterOptionsMenu = ({
  options,
  filter,
  labels,
  onSelect,
}: {
  options: readonly { id: ClientContextEntryFilter; label: string; count: number }[];
  filter: ClientContextEntryFilter;
  labels: ClientContextLabels;
  onSelect: (next: ClientContextEntryFilter) => void;
}) => (
  <div
    role="menu"
    aria-label={labels.filterLabel}
    className="absolute top-full right-0 z-(--ui-z-popover) mt-1.5 w-44 rounded-xl bg-popover p-1 shadow-[0_0_0_0.5px_var(--ui-border),0_8px_20px_-6px_rgba(0,0,0,0.12)]"
  >
    {options.map((opt) => {
      const active = opt.id === filter;
      return (
        <button
          key={opt.id}
          type="button"
          role="menuitemradio"
          aria-checked={active}
          onClick={() => onSelect(opt.id)}
          className={cn(
            "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 px-2.5 py-1.5 text-left text-xs outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
            active
              ? "bg-secondary/80 font-medium text-foreground"
              : "bg-transparent text-foreground hover:bg-secondary/50",
          )}
        >
          <span>{opt.label}</span>
          <span className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground tabular-nums">
            {opt.count}
            {active && <Check className="size-3 text-signal" aria-hidden="true" />}
          </span>
        </button>
      );
    })}
  </div>
);

const useCloseOnOutside = (
  open: boolean,
  boxRef: RefObject<HTMLElement | null>,
  onClose: () => void,
) => {
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, boxRef, onClose]);
};

const FilterDropdown = ({
  entries,
  filter,
  labels,
  onFilterChange,
}: {
  entries: readonly ClientContextEntry[];
  filter: ClientContextEntryFilter;
  labels: ClientContextLabels;
  onFilterChange: (next: ClientContextEntryFilter) => void;
}) => {
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  useCloseOnOutside(open, boxRef, () => setOpen(false));

  const options = buildFilterOptions(entries, labels);
  const current = options.find((item) => item.id === filter) ?? options[0]!;

  return (
    <div ref={boxRef} className="relative">
      <button
        type="button"
        aria-label={`${labels.filterLabel}：${current.label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={clientContextActionBtnClass}
      >
        <Filter className="size-3 text-muted-foreground" aria-hidden="true" />
        <span>{current.label}</span>
        <ChevronDown className="size-3 text-muted-foreground" aria-hidden="true" />
      </button>
      {open && (
        <FilterOptionsMenu
          options={options}
          filter={filter}
          labels={labels}
          onSelect={(next) => {
            onFilterChange(next);
            setOpen(false);
          }}
        />
      )}
    </div>
  );
};

const ContextSearchControls = ({
  query,
  filter,
  entries,
  labels,
  onQueryChange,
  onFilterChange,
}: {
  query: string;
  filter: ClientContextEntryFilter;
  entries: readonly ClientContextEntry[];
  labels: ClientContextLabels;
  onQueryChange: (query: string) => void;
  onFilterChange: (filter: ClientContextEntryFilter) => void;
}) => (
  <div className="flex items-center gap-2">
    <div className="relative flex min-w-0 flex-1 items-center @[680px]:w-44 @[680px]:flex-initial">
      <Search
        className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        aria-label={labels.searchLabel}
        placeholder={labels.searchPlaceholder}
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        className="box-border h-7.5 w-full rounded-lg border-0 bg-secondary/50 pr-7 pl-8 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
      />
      {query && (
        <button
          type="button"
          aria-label={labels.clearSearchLabel}
          onClick={() => onQueryChange("")}
          className="absolute right-1.5 inline-flex size-4 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground hover:text-foreground"
        >
          <X className="size-3" aria-hidden="true" />
        </button>
      )}
    </div>
    <FilterDropdown
      entries={entries}
      filter={filter}
      labels={labels}
      onFilterChange={onFilterChange}
    />
  </div>
);

export interface ClientContextTabsBarProps {
  activeTab: ClientContextTab;
  query: string;
  filter: ClientContextEntryFilter;
  entries: readonly ClientContextEntry[];
  labels: ClientContextLabels;
  onTabChange: (tab: ClientContextTab) => void;
  onQueryChange: (query: string) => void;
  onFilterChange: (filter: ClientContextEntryFilter) => void;
}

const SegmentedTabList = ({
  activeTab,
  labels,
  onTabChange,
}: {
  activeTab: ClientContextTab;
  labels: ClientContextLabels;
  onTabChange: (tab: ClientContextTab) => void;
}) => {
  const pillId = useId();
  const reduced = useReducedMotion();
  return (
    <div
      role="tablist"
      aria-label={labels.tabListLabel}
      className="inline-flex w-full items-center gap-0.5 rounded-lg bg-secondary/70 p-0.5 @[680px]:w-auto"
    >
      {TAB_KEYS.map((tab) => {
        const active = activeTab === tab;
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onTabChange(tab)}
            className={cn(
              "relative box-border inline-flex h-7 flex-1 cursor-pointer appearance-none items-center justify-center rounded-[6px] border-0 bg-transparent px-3 text-xs font-medium whitespace-nowrap transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring @[680px]:flex-initial",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active && (
              <motion.span
                layoutId={`client-context-tab-${pillId}`}
                transition={
                  reduced ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 38 }
                }
                aria-hidden="true"
                className="absolute inset-0 rounded-[6px] bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)]"
              />
            )}
            <span className="relative z-1">{getTabLabel(tab, labels)}</span>
          </button>
        );
      })}
    </div>
  );
};

export const ClientContextTabsBar = (props: ClientContextTabsBarProps) => (
  <div
    data-slot="client-context-tabs-bar"
    className="flex flex-col gap-2 border-b border-border/50 px-4 py-3 @[680px]:flex-row @[680px]:items-center @[680px]:justify-between"
  >
    <SegmentedTabList
      activeTab={props.activeTab}
      labels={props.labels}
      onTabChange={props.onTabChange}
    />
    {props.activeTab === "context" && (
      <ContextSearchControls
        query={props.query}
        filter={props.filter}
        entries={props.entries}
        labels={props.labels}
        onQueryChange={props.onQueryChange}
        onFilterChange={props.onFilterChange}
      />
    )}
  </div>
);

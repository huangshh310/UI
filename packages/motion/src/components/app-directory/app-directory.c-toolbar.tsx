import { ArrowUpRight, Check, ListFilter, Search } from "lucide-react";
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  isSafeLearnMoreUrl,
  nextStatusMenuIndex,
  statusFilterLabel,
} from "./app-directory.a-model.js";
import { StatusFilterIcon } from "./app-directory.b-icons.js";
import type {
  AppDirectoryLabels,
  AppDirectoryStatusFilter,
  AppDirectorySurface,
} from "./app-directory.types.js";
import {
  directoryFilterBtnClass,
  directorySearchBoxClass,
  directoryTitleClass,
} from "./app-directory.variants.js";

const FILTER_OPTIONS: readonly AppDirectoryStatusFilter[] = ["all", "connected", "disconnected"];

function LearnMoreTrigger({
  label,
  href,
  surface,
  onLearnMore,
}: {
  label?: string;
  href?: string;
  surface: AppDirectorySurface;
  onLearnMore?: () => void;
}) {
  if (!label) return null;
  const tone =
    surface === "classic"
      ? "text-foreground underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
      : "text-signal hover:underline underline-offset-4";
  const shared = `ml-1.5 inline-flex items-center gap-0.5 font-medium ${tone}`;

  if (isSafeLearnMoreUrl(href)) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={shared}>
        <span>{label}</span>
        <ArrowUpRight size={12} strokeWidth={1.8} aria-hidden="true" />
      </a>
    );
  }
  if (!onLearnMore) return null;
  return (
    <button
      type="button"
      onClick={onLearnMore}
      className={`${shared} cursor-pointer border-0 bg-transparent p-0 text-[13px]`}
    >
      <span>{label}</span>
      <ArrowUpRight size={12} strokeWidth={1.8} aria-hidden="true" />
    </button>
  );
}

export function DirectoryIntroHeader({
  title,
  subtitle,
  learnMoreLabel,
  learnMoreHref,
  connectedCount,
  surface,
  labels,
  onLearnMore,
}: {
  title: ReactNode;
  subtitle: ReactNode;
  learnMoreLabel?: string;
  learnMoreHref?: string;
  connectedCount: number;
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onLearnMore?: () => void;
}) {
  return (
    <header className="flex flex-col justify-between gap-2 @min-[560px]/adc:flex-row @min-[560px]/adc:items-start @min-[560px]/adc:gap-6">
      <div className="min-w-0">
        <h2 className={directoryTitleClass(surface)}>{title}</h2>
        <p className="m-0 mt-1 text-[13px] leading-5 text-muted-foreground">
          <span>{subtitle}</span>
          <LearnMoreTrigger
            label={learnMoreLabel}
            href={learnMoreHref}
            surface={surface}
            onLearnMore={onLearnMore}
          />
        </p>
      </div>
      {surface === "clean" ? (
        <span
          data-connected-counter=""
          className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums @min-[560px]/adc:mt-1.5"
        >
          {labels.connectedCount(connectedCount)}
        </span>
      ) : null}
    </header>
  );
}

function useDismissFilterMenu(
  open: boolean,
  wrapRef: MutableRefObject<HTMLDivElement | null>,
  triggerRef: MutableRefObject<HTMLButtonElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      onClose();
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose, open, triggerRef, wrapRef]);
}

function StatusFilterMenuItem({
  option,
  checked,
  labels,
  onMountEl,
  onSelect,
  onKeyDown,
}: {
  option: AppDirectoryStatusFilter;
  checked: boolean;
  labels: AppDirectoryLabels;
  onMountEl: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      ref={onMountEl}
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className="flex h-7 w-full cursor-pointer items-center gap-2 rounded-md border-0 bg-transparent px-2 text-left text-[13px] text-popover-foreground transition-colors hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
    >
      <span className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground">
        <StatusFilterIcon filter={option} />
      </span>
      <span className={`min-w-0 flex-1 truncate ${checked ? "font-medium" : "font-normal"}`}>
        {statusFilterLabel(option, labels)}
      </span>
      <Check
        size={14}
        strokeWidth={2}
        aria-hidden="true"
        className={`shrink-0 text-signal ${checked ? "opacity-100" : "opacity-0"}`}
      />
    </button>
  );
}

function StatusFilterMenu({
  statusFilter,
  labels,
  onSelect,
}: {
  statusFilter: AppDirectoryStatusFilter;
  labels: AppDirectoryLabels;
  onSelect: (next: AppDirectoryStatusFilter) => void;
}) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const handleKey = (index: number, event: ReactKeyboardEvent<HTMLButtonElement>) => {
    const next = nextStatusMenuIndex(event.key, index, FILTER_OPTIONS.length);
    if (next === null) return;
    event.preventDefault();
    itemRefs.current[next]?.focus();
  };

  return (
    <div
      role="menu"
      aria-label={labels.filterButtonLabel}
      className="absolute right-0 z-(--ui-z-dropdown) mt-1.5 flex min-w-[184px] flex-col gap-0.5 rounded-[10px] bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-border"
    >
      {FILTER_OPTIONS.map((option, idx) => (
        <StatusFilterMenuItem
          key={option}
          option={option}
          checked={statusFilter === option}
          labels={labels}
          onMountEl={(el) => {
            itemRefs.current[idx] = el;
          }}
          onSelect={() => onSelect(option)}
          onKeyDown={(event) => handleKey(idx, event)}
        />
      ))}
    </div>
  );
}

function FilterDropdownControl({
  statusFilter,
  surface,
  labels,
  onStatusFilterChange,
}: {
  statusFilter: AppDirectoryStatusFilter;
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onStatusFilterChange: (next: AppDirectoryStatusFilter) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  useDismissFilterMenu(menuOpen, wrapRef, triggerRef, () => setMenuOpen(false));
  const filterActive = statusFilter !== "all";
  const btnText = filterActive ? statusFilterLabel(statusFilter, labels) : labels.filterButtonLabel;

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        data-active={filterActive ? "true" : undefined}
        onClick={() => setMenuOpen((prev) => !prev)}
        className={directoryFilterBtnClass(surface, filterActive)}
      >
        <ListFilter size={14} strokeWidth={1.7} aria-hidden="true" />
        <span>{btnText}</span>
      </button>
      {menuOpen ? (
        <StatusFilterMenu
          statusFilter={statusFilter}
          labels={labels}
          onSelect={(next) => {
            onStatusFilterChange(next);
            setMenuOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}

export interface DirectoryToolbarProps {
  query: string;
  statusFilter: AppDirectoryStatusFilter;
  surface: AppDirectorySurface;
  labels: AppDirectoryLabels;
  onQueryChange: (next: string) => void;
  onStatusFilterChange: (next: AppDirectoryStatusFilter) => void;
}

export function DirectoryToolbar({
  query,
  statusFilter,
  surface,
  labels,
  onQueryChange,
  onStatusFilterChange,
}: DirectoryToolbarProps) {
  return (
    <div className="mt-5 flex items-center gap-2">
      <label className={directorySearchBoxClass(surface)}>
        <Search
          size={15}
          strokeWidth={1.6}
          aria-hidden="true"
          className="shrink-0 text-muted-foreground"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.searchAriaLabel}
          autoComplete="off"
          className="h-full min-w-0 flex-1 border-0 bg-transparent text-[13px] text-foreground placeholder:text-muted-foreground focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
      </label>
      <FilterDropdownControl
        statusFilter={statusFilter}
        surface={surface}
        labels={labels}
        onStatusFilterChange={onStatusFilterChange}
      />
    </div>
  );
}

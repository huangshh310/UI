"use client";

import {
  CaretDownIcon,
  CaretRightIcon,
  ListIcon,
  MagnifyingGlassIcon,
  XIcon,
} from "@phosphor-icons/react/dist/ssr";
import { useId } from "react";

export const SIDEBAR_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const SIDEBAR_ITEM_CLASSES = `group flex items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-[13px] leading-snug text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-(--site-surface)/70 hover:text-foreground aria-[current=page]:bg-(--site-surface) aria-[current=page]:font-medium aria-[current=page]:text-foreground aria-[current=page]:shadow-2xs ${SIDEBAR_FOCUS_RING}`;

const TRIGGER_CLASSES = `flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-(--site-surface)/65 hover:text-foreground ${SIDEBAR_FOCUS_RING}`;

export interface SidebarSearchInputProps {
  label: string;
  placeholder: string;
  clearLabel: string;
  query: string;
  onChange: (value: string) => void;
  onEnter?: () => void;
}

export const SidebarSearchInput = (p: SidebarSearchInputProps) => {
  const inputId = useId();
  return (
    <div className="relative flex h-9 min-h-9 shrink-0 items-center gap-2 rounded-xl bg-(--site-surface) px-3 text-[13px] shadow-xs transition-shadow focus-within:outline-2 focus-within:outline-solid focus-within:outline-offset-1 focus-within:outline-ring">
      <label htmlFor={inputId} className="sr-only">
        {p.label}
      </label>
      <MagnifyingGlassIcon aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
      <input
        id={inputId}
        type="search"
        placeholder={p.placeholder}
        value={p.query}
        onChange={(event) => p.onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && p.onEnter) {
            event.preventDefault();
            p.onEnter();
          }
        }}
        className="h-full min-w-0 flex-1 bg-transparent text-[13px] leading-none text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
      />
      {p.query && (
        <button
          type="button"
          onClick={() => p.onChange("")}
          aria-label={p.clearLabel}
          className={`inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground ${SIDEBAR_FOCUS_RING}`}
        >
          <XIcon weight="bold" aria-hidden="true" className="size-3" />
        </button>
      )}
    </div>
  );
};

export interface SidebarCategoryTriggerProps {
  label: string;
  count: number;
  expanded: boolean;
  panelId: string;
  hasActiveItem: boolean;
  onToggle: () => void;
}

export const SidebarCategoryTrigger = (p: SidebarCategoryTriggerProps) => (
  <button
    type="button"
    aria-expanded={p.expanded}
    aria-controls={p.panelId}
    onClick={p.onToggle}
    className={TRIGGER_CLASSES}
  >
    <span className="flex min-w-0 items-center gap-1.5">
      <CaretRightIcon
        weight="bold"
        aria-hidden="true"
        className={`size-3 shrink-0 transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none ${
          p.expanded ? "rotate-90 text-foreground" : ""
        }`}
      />
      <span className={`truncate ${p.hasActiveItem ? "font-semibold text-foreground" : ""}`}>
        {p.label}
      </span>
    </span>
    <span className="shrink-0 font-mono text-[11px] tabular-nums text-muted-foreground">
      {p.count}
    </span>
  </button>
);

export interface MobileNavTriggerProps {
  eyebrow: string;
  title: string;
  ariaLabel: string;
  open: boolean;
  onOpen: () => void;
}

export const MobileNavTrigger = (p: MobileNavTriggerProps) => (
  <button
    type="button"
    aria-expanded={p.open}
    aria-label={p.ariaLabel}
    onClick={p.onOpen}
    className={`flex w-full min-w-0 cursor-pointer items-center justify-between gap-3 rounded-2xl bg-(--site-surface) px-3.5 py-2.5 text-left shadow-xs transition-colors hover:bg-accent/50 ${SIDEBAR_FOCUS_RING}`}
  >
    <span className="flex min-w-0 items-center gap-2.5">
      <ListIcon
        weight="bold"
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground"
      />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-[11px] font-medium text-muted-foreground">{p.eyebrow}</span>
        <span className="truncate text-sm font-semibold text-foreground">{p.title}</span>
      </span>
    </span>
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-(--site-stage) px-2.5 py-1 text-xs font-medium text-foreground">
      <span>切换</span>
      <CaretDownIcon weight="bold" aria-hidden="true" className="size-3 text-muted-foreground" />
    </span>
  </button>
);

"use client";

import { cn } from "@matt-ui/utils";
import { ChevronLeft } from "lucide-react";
import { useEffect, useId, type KeyboardEvent, type RefObject } from "react";
import type {
  IntegrationItem,
  IntegrationPickerLabels,
  IntegrationTone,
} from "./integration-picker.types.js";
import {
  ipBackBtn,
  ipContextPill,
  ipGroupTitle,
  ipKbd,
  ipListPane,
  ipListRow,
  ipSearchBar,
  ipSearchInput,
} from "./integration-picker.variants.js";

const TILE_TONE_CLASS: Record<IntegrationTone, string> = {
  brand: "text-signal-foreground shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]",
  light: "border border-border/85 bg-card text-foreground shadow-2xs",
  ink: "bg-foreground text-background",
};

export function IntegrationTileBadge({
  item,
  size,
}: {
  item: Pick<IntegrationItem, "name" | "tone" | "color" | "icon">;
  size: "sm" | "lg";
}) {
  const tone: IntegrationTone = item.tone ?? (item.color ? "brand" : "light");
  const style =
    tone === "brand" ? { backgroundColor: item.color ?? "var(--ui-signal)" } : undefined;
  return (
    <span
      aria-hidden="true"
      style={style}
      className={cn(
        "inline-grid shrink-0 place-items-center",
        size === "sm" ? "size-6 rounded-[6px]" : "size-11 rounded-xl shadow-xs",
        TILE_TONE_CLASS[tone],
      )}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center",
          size === "sm" ? "size-4" : "size-5",
        )}
      >
        {item.icon ?? <span className="text-xs font-semibold">{item.name.slice(0, 1)}</span>}
      </span>
    </span>
  );
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

export function useSearchShortcut(inputRef: RefObject<HTMLInputElement | null>) {
  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "/") return;
      const isCmdSlash = event.metaKey || event.ctrlKey;
      if (!isCmdSlash && (event.altKey || isEditableTarget(event.target))) return;
      event.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inputRef]);
}

export interface SearchKeyController {
  query: string;
  setQuery: (next: string) => void;
  flatVisible: readonly IntegrationItem[];
  activeItem: IntegrationItem | null;
  selectItem: (id: string) => void;
  toggleItem: (id: string) => void;
}

function stepSelection(ctrl: SearchKeyController, step: 1 | -1) {
  const { flatVisible, activeItem } = ctrl;
  if (flatVisible.length === 0) return;
  const idx = activeItem ? flatVisible.findIndex((item) => item.id === activeItem.id) : -1;
  const next = flatVisible[(idx + step + flatVisible.length) % flatVisible.length];
  if (next) ctrl.selectItem(next.id);
}

function handleEscapeOrBack(
  key: string,
  ctrl: SearchKeyController,
  onBack?: () => void,
  onClose?: () => void,
) {
  if (key === "Escape") {
    if (ctrl.query) ctrl.setQuery("");
    else onClose?.();
    return true;
  }
  if (key === "ArrowLeft" && !ctrl.query && onBack) {
    onBack();
    return true;
  }
  return false;
}

export function handleSearchKeyDown(
  event: KeyboardEvent<HTMLInputElement>,
  ctrl: SearchKeyController,
  onBack?: () => void,
  onClose?: () => void,
) {
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    stepSelection(ctrl, event.key === "ArrowDown" ? 1 : -1);
    return;
  }
  if (event.key === "Enter" && ctrl.activeItem) {
    event.preventDefault();
    ctrl.toggleItem(ctrl.activeItem.id);
    return;
  }
  if (handleEscapeOrBack(event.key, ctrl, onBack, onClose)) event.preventDefault();
}

export interface IntegrationSearchBarProps {
  query: string;
  labels: IntegrationPickerLabels;
  inputRef: RefObject<HTMLInputElement | null>;
  onQueryChange: (next: string) => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onBack?: () => void;
}

export function IntegrationSearchBar({
  query,
  labels,
  inputRef,
  onQueryChange,
  onKeyDown,
  onBack,
}: IntegrationSearchBarProps) {
  return (
    <div data-slot="integration-picker-search" className={ipSearchBar}>
      {onBack && (
        <button type="button" aria-label={labels.backAria} onClick={onBack} className={ipBackBtn}>
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
      )}
      <span className={ipContextPill}>{labels.contextPill}</span>
      <input
        ref={inputRef}
        type="text"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder={labels.searchPlaceholder}
        aria-label={labels.searchAria}
        className={ipSearchInput}
      />
      <kbd className={ipKbd}>⌘/</kbd>
    </div>
  );
}

function IntegrationListGroup({
  title,
  items,
  activeId,
  onSelect,
}: {
  title: string;
  items: readonly IntegrationItem[];
  activeId: string | null;
  onSelect: (id: string) => void;
}) {
  const headingId = useId();
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={headingId} className="min-w-0">
      <p id={headingId} className={ipGroupTitle}>
        {title}
      </p>
      <ul className="m-0 grid list-none gap-0.5 p-0">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <li key={item.id} className="min-w-0">
              <button
                type="button"
                aria-current={active ? "true" : undefined}
                data-selected={active ? "true" : "false"}
                onClick={() => onSelect(item.id)}
                className={ipListRow}
              >
                <IntegrationTileBadge item={item} size="sm" />
                <span className="grid min-w-0 flex-1 leading-tight">
                  <span className="truncate text-[13px] font-medium text-foreground">
                    {item.name}
                  </span>
                  <span className="truncate text-[11px] text-muted-foreground">
                    {item.category}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export interface IntegrationListPaneProps {
  connectedItems: readonly IntegrationItem[];
  availableItems: readonly IntegrationItem[];
  activeId: string | null;
  query: string;
  labels: IntegrationPickerLabels;
  onSelect: (id: string) => void;
}

export function IntegrationListPane(p: IntegrationListPaneProps) {
  const isEmpty = p.connectedItems.length === 0 && p.availableItems.length === 0;
  return (
    <div data-slot="integration-picker-list" className={ipListPane}>
      {isEmpty ? (
        <p className="m-0 px-3 py-10 text-center text-xs text-muted-foreground">
          {p.labels.noMatches(p.query.trim())}
        </p>
      ) : (
        <div className="grid gap-1">
          <IntegrationListGroup
            title={p.labels.connectedGroup}
            items={p.connectedItems}
            activeId={p.activeId}
            onSelect={p.onSelect}
          />
          <IntegrationListGroup
            title={p.labels.availableGroup}
            items={p.availableItems}
            activeId={p.activeId}
            onSelect={p.onSelect}
          />
        </div>
      )}
    </div>
  );
}

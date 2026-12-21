/**
 * AskFilter 释义切换浮层菜单与底部回读状态栏。
 */
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import { type ReactNode, type RefObject, useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useAfPopoverPosition } from "./ask-filter.layout.js";
import type { AskFilterClause, AskFilterLabels, AskFilterReading } from "./ask-filter.types.js";
import {
  AF_CLEAR_BTN_CLASS,
  AF_POPOVER_OPTION_CLASS,
  AF_POPOVER_SHELL_CLASS,
} from "./ask-filter.variants.js";

const useAfOutsideClose = (
  active: boolean,
  popoverRef: RefObject<HTMLDivElement | null>,
  anchorEl: HTMLElement | null,
  onClose: () => void,
) => {
  useEffect(() => {
    if (!active) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (popoverRef.current?.contains(target) || anchorEl?.contains(target)) return;
      onClose();
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [active, anchorEl, onClose, popoverRef]);
};

const AfReadingMenuItem = ({
  reading,
  selected,
  onSelect,
}: {
  reading: AskFilterReading;
  selected: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    role="menuitemradio"
    aria-checked={selected}
    onClick={onSelect}
    className={cn(AF_POPOVER_OPTION_CLASS, selected && "bg-accent/70 font-medium")}
  >
    <span className="inline-flex min-w-0 items-center gap-2">
      <Check
        className={cn(
          "size-3.5 shrink-0 text-trail-strong",
          selected ? "opacity-100" : "opacity-0",
        )}
        aria-hidden="true"
      />
      <span className="truncate">{reading.label}</span>
    </span>
    {reading.detail && (
      <span className="shrink-0 font-mono text-[11.5px] tabular-nums text-muted-foreground">
        {reading.detail}
      </span>
    )}
  </button>
);

export const AfReadingsPopover = ({
  clause,
  anchorEl,
  labels,
  onSelect,
  onClose,
}: {
  clause: AskFilterClause | null;
  anchorEl: HTMLElement | null;
  labels: AskFilterLabels;
  onSelect: (clauseId: string, readingIndex: number) => void;
  onClose: () => void;
}) => {
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const headingId = useId();
  const coords = useAfPopoverPosition(anchorEl, Boolean(clause && anchorEl));
  useAfOutsideClose(Boolean(clause), popoverRef, anchorEl, onClose);

  if (!clause || !coords || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={popoverRef}
      data-slot="ask-filter-popover"
      style={{ top: coords.top, left: coords.left, minWidth: coords.minWidth }}
      className={AF_POPOVER_SHELL_CLASS}
    >
      <div
        id={headingId}
        className="px-2.5 py-1.5 font-mono text-[10.5px] tracking-[0.06em] uppercase text-muted-foreground"
      >
        {labels.readingsHeading(clause.phrase)}
      </div>
      <div
        role="menu"
        aria-label={labels.readingsAriaLabel(clause.phrase)}
        className="flex flex-col gap-0.5"
      >
        {clause.readings.map((reading, index) => (
          <AfReadingMenuItem
            key={reading.id}
            reading={reading}
            selected={clause.selectedIndex === index}
            onSelect={() => onSelect(clause.id, index)}
          />
        ))}
      </div>
    </div>,
    document.body,
  );
};

const AfStatusCopy = ({
  error,
  reading,
  isDirty,
  hasSubmitted,
  hasTypingQuery,
  hasTabMatch,
  readbackText,
  labels,
}: {
  error: ReactNode;
  reading: boolean;
  isDirty: boolean;
  hasSubmitted: boolean;
  hasTypingQuery: boolean;
  hasTabMatch: boolean;
  readbackText: string;
  labels: AskFilterLabels;
}) => {
  if (error) {
    return (
      <p role="alert" className="m-0 font-medium text-destructive">
        {error}
      </p>
    );
  }
  if (reading) return <p className="m-0 text-muted-foreground">{labels.readingHint}</p>;
  if (isDirty) return <p className="m-0 text-muted-foreground">{labels.dirtyHint}</p>;
  if (hasSubmitted) {
    return (
      <p className="m-0 text-muted-foreground">
        <span>{labels.showingPrefix}</span>
        <span className="text-foreground">{readbackText || labels.showingEverything}</span>
      </p>
    );
  }
  if (hasTabMatch) return <p className="m-0 text-muted-foreground">{labels.tabHint}</p>;
  if (hasTypingQuery) return <p className="m-0 text-muted-foreground">{labels.enterHint}</p>;
  return <p className="m-0 text-muted-foreground">{labels.emptyHint}</p>;
};

export interface AfFooterRowProps {
  error: ReactNode;
  reading: boolean;
  isDirty: boolean;
  hasSubmitted: boolean;
  hasTypingQuery: boolean;
  hasTabMatch: boolean;
  readbackText: string;
  canClear: boolean;
  disabled: boolean;
  readOnly: boolean;
  labels: AskFilterLabels;
  onClear: () => void;
}

export const AfFooterRow = (props: AfFooterRowProps) => (
  <div
    data-slot="ask-filter-footer"
    className="flex min-h-11 items-center justify-between gap-3 text-[13px]"
  >
    <div className="min-w-0 flex-1">
      <AfStatusCopy
        error={props.error}
        reading={props.reading}
        isDirty={props.isDirty}
        hasSubmitted={props.hasSubmitted}
        hasTypingQuery={props.hasTypingQuery}
        hasTabMatch={props.hasTabMatch}
        readbackText={props.readbackText}
        labels={props.labels}
      />
    </div>
    {props.canClear && (
      <button
        type="button"
        data-slot="ask-filter-clear"
        disabled={props.disabled || props.readOnly}
        onClick={props.onClear}
        className={AF_CLEAR_BTN_CLASS}
      >
        {props.labels.clear}
      </button>
    )}
  </div>
);

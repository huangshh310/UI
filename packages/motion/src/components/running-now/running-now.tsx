"use client";

import { resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { ChevronDown } from "lucide-react";
import {
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { DEFAULT_RUNNING_NOW_LABELS } from "./running-now.model.js";
import {
  buildAnnouncement,
  RunningNowPopover,
  summarizeTasks,
  TriggerSummary,
} from "./running-now.popover.js";
import type { ResolvedLabels } from "./running-now.ring.js";
import type { RunningNowBaseProps, RunningNowProps, RunningTask } from "./running-now.types.js";
import { rnRoot, rnTrigger } from "./running-now.variants.js";

function getRowButtons(panel: HTMLElement | null): HTMLButtonElement[] {
  if (!panel) return [];
  return Array.from(panel.querySelectorAll<HTMLButtonElement>('[data-rn-row="true"]'));
}

function resolveNextRowIndex(key: string, current: number, length: number): number | null {
  if (key === "Home") return 0;
  if (key === "End") return length - 1;
  if (key === "ArrowDown") return current < 0 ? 0 : (current + 1) % length;
  if (key === "ArrowUp") return current <= 0 ? length - 1 : current - 1;
  return null;
}

function focusPanelEdge(panel: HTMLElement | null, edge: "first" | "last") {
  const rows = getRowButtons(panel);
  (edge === "first" ? rows[0] : rows[rows.length - 1])?.focus();
}

function shouldHandleEscape(root: HTMLElement | null): boolean {
  const active = document.activeElement;
  return active === document.body || Boolean(root?.contains(active));
}

function handleDocumentKey(
  e: globalThis.KeyboardEvent,
  root: HTMLElement | null,
  panel: HTMLElement | null,
  closeWithFocus: () => void,
) {
  if (e.key === "Escape") {
    if (!shouldHandleEscape(root)) return;
    e.preventDefault();
    closeWithFocus();
    return;
  }
  if (!panel?.contains(document.activeElement)) return;
  const rows = getRowButtons(panel);
  if (rows.length === 0) return;
  const current = rows.indexOf(document.activeElement as HTMLButtonElement);
  const next = resolveNextRowIndex(e.key, current, rows.length);
  if (next === null) return;
  e.preventDefault();
  rows[next]?.focus();
}

function useMenuListeners(
  isOpen: boolean,
  controlledOpen: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
  setInternalOpen: (open: boolean) => void,
  rootRef: RefObject<HTMLDivElement | null>,
  triggerRef: RefObject<HTMLButtonElement | null>,
  panelRef: RefObject<HTMLDialogElement | null>,
  pendingFocusRef: RefObject<"first" | "last" | null>,
) {
  useEffect(() => {
    if (!isOpen) return;
    if (pendingFocusRef.current) {
      focusPanelEdge(panelRef.current, pendingFocusRef.current);
      pendingFocusRef.current = null;
    }
    const closeMenu = (restore: boolean) => {
      if (controlledOpen === undefined) setInternalOpen(false);
      onOpenChange?.(false);
      if (restore) triggerRef.current?.focus();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) closeMenu(false);
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) =>
      handleDocumentKey(e, rootRef.current, panelRef.current, () => closeMenu(true));
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [
    isOpen,
    controlledOpen,
    onOpenChange,
    setInternalOpen,
    rootRef,
    triggerRef,
    panelRef,
    pendingFocusRef,
  ]);
}

const NO_TASKS: readonly RunningTask[] = [];

function stripRunningProps<TSource>(raw: RunningNowProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _rt,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    open: _o,
    defaultOpen: _do,
    onOpenChange: _oc,
    onPause: _op,
    onResume: _or,
    onOpen: _oo,
    onOpenAll: _oa,
    align: _al,
    surface: _sf,
    labels: _lb,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

interface TriggerButtonProps {
  buttonRef: RefObject<HTMLButtonElement | null>;
  isOpen: boolean;
  panelId: string;
  counts: ReturnType<typeof summarizeTasks>;
  labels: ResolvedLabels;
  onToggle: () => void;
  onArrow: (edge: "first" | "last") => void;
}

function RunningNowTrigger({
  buttonRef,
  isOpen,
  panelId,
  counts,
  labels,
  onToggle,
  onArrow,
}: TriggerButtonProps) {
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    onArrow(e.key === "ArrowDown" ? "first" : "last");
  };
  return (
    <button
      ref={buttonRef}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-controls={panelId}
      onClick={onToggle}
      onKeyDown={onKeyDown}
      className={rnTrigger}
    >
      <TriggerSummary counts={counts} labels={labels} />
      <ChevronDown
        size={12}
        aria-hidden="true"
        className={cn(
          "shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          isOpen && "rotate-180",
        )}
      />
    </button>
  );
}

function usePopoverState(
  raw: RunningNowBaseProps,
  rootRef: RefObject<HTMLDivElement | null>,
  triggerRef: RefObject<HTMLButtonElement | null>,
  panelRef: RefObject<HTMLDialogElement | null>,
) {
  const [internalOpen, setInternalOpen] = useState(raw.defaultOpen ?? false);
  const pendingFocusRef = useRef<"first" | "last" | null>(null);
  const isOpen = raw.open ?? internalOpen;

  useMenuListeners(
    isOpen,
    raw.open,
    raw.onOpenChange,
    setInternalOpen,
    rootRef,
    triggerRef,
    panelRef,
    pendingFocusRef,
  );

  const setOpen = (next: boolean) => {
    if (raw.open === undefined) setInternalOpen(next);
    raw.onOpenChange?.(next);
  };

  const onArrow = (edge: "first" | "last") => {
    if (!isOpen) {
      pendingFocusRef.current = edge;
      setOpen(true);
      return;
    }
    focusPanelEdge(panelRef.current, edge);
  };

  return { isOpen, setOpen, onArrow };
}

function pickStateProps(raw: RunningNowBaseProps) {
  return {
    error: raw.error,
    onRetry: raw.onRetry,
    loadingState: raw.loadingState,
    emptyState: raw.emptyState,
    errorState: raw.errorState,
  };
}

function useRunningNowData<TSource>(raw: RunningNowProps<TSource>) {
  const data = useAdaptedData(raw);
  const status = resolveDataStatus(raw.status, !data || data.length === 0);
  const tasks = status === "success" ? (data ?? NO_TASKS) : NO_TASKS;
  const labels = useMemo(() => ({ ...DEFAULT_RUNNING_NOW_LABELS, ...raw.labels }), [raw.labels]);
  const counts = useMemo(() => summarizeTasks(tasks), [tasks]);
  return { status, tasks, labels, counts };
}

export function RunningNow<TSource = readonly RunningTask[]>(raw: RunningNowProps<TSource>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDialogElement>(null);
  const { isOpen, setOpen, onArrow } = usePopoverState(raw, rootRef, triggerRef, panelRef);
  const panelId = useId();
  const headingId = useId();
  const { status, tasks, labels, counts } = useRunningNowData(raw);

  return (
    <div
      {...stripRunningProps(raw)}
      ref={rootRef}
      data-slot="running-now"
      data-surface={raw.surface ?? "clean"}
      data-status={status}
      data-open={isOpen ? "true" : "false"}
      className={cn(rnRoot, raw.className)}
    >
      <span className="sr-only" aria-live="polite">
        {status === "loading" ? labels.loading : buildAnnouncement(counts, labels)}
      </span>
      <RunningNowTrigger
        buttonRef={triggerRef}
        isOpen={isOpen}
        panelId={panelId}
        counts={counts}
        labels={labels}
        onToggle={() => setOpen(!isOpen)}
        onArrow={onArrow}
      />
      {isOpen && (
        <RunningNowPopover
          id={panelId}
          headingId={headingId}
          align={raw.align ?? "end"}
          tasks={tasks}
          status={status}
          stateProps={pickStateProps(raw)}
          labels={labels}
          panelRef={panelRef}
          onPause={raw.onPause}
          onResume={raw.onResume}
          onOpen={raw.onOpen}
          onOpenAll={raw.onOpenAll}
        />
      )}
    </div>
  );
}

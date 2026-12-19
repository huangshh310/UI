"use client";

import { cn } from "@matt-ui/utils";
import { EyeOff, GitFork, Loader2 } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
} from "react";
import { NarrowTreeList, nextTreeFocusId, WideTreeCanvas } from "./root-cause-tree.canvas.js";
import { EvidencePanel } from "./root-cause-tree.evidence.js";
import {
  buildTreeSummary,
  computeWideLayout,
  formatDefaultTime,
  type TreeSummary,
  type WideLayout,
} from "./root-cause-tree.model.js";
import type { FailureRoot, RootCauseTreeProps } from "./root-cause-tree.types.js";
import { rctFilterBtn, rctHeader, rctRoot } from "./root-cause-tree.variants.js";

function subscribeMotion(listener: () => void) {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", listener);
  return () => mq.removeEventListener("change", listener);
}

function getMotionSnapshot() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function useReducedMotionPref() {
  return useSyncExternalStore(subscribeMotion, getMotionSnapshot, () => false);
}

function useContainerWidth(ref: React.RefObject<HTMLDivElement | null>) {
  const [width, setWidth] = useState(680);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    setWidth(el.clientWidth || 680);
    const ro = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width;
      if (next && next > 0) setWidth(Math.round(next));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

function HeaderControls(props: {
  summary: TreeSummary;
  hideRuledOut: boolean;
  onToggleHide: () => void;
}) {
  const { summary } = props;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {summary.checkingCount > 0 && (
        <span className="inline-flex h-5 items-center gap-1 rounded-full bg-trail/12 px-2 text-[11px] font-medium text-trail-strong">
          <Loader2
            size={10}
            aria-hidden="true"
            className="animate-spin motion-reduce:animate-none"
          />
          排查中
        </span>
      )}
      {summary.ruledOutCount > 0 && (
        <button
          type="button"
          aria-pressed={props.hideRuledOut}
          onClick={props.onToggleHide}
          className={cn(
            rctFilterBtn,
            props.hideRuledOut && "bg-trail/14 text-trail-strong ring-1 ring-trail/35",
          )}
        >
          <EyeOff size={11} aria-hidden="true" />
          <span className="hidden @min-[30rem]/rct:inline">隐藏已排除</span>
          <span className="@min-[30rem]/rct:hidden">筛选</span>
        </button>
      )}
      <span className="text-xs text-muted-foreground">
        <span className="hidden @min-[30rem]/rct:inline">
          {summary.totalHypotheses} 项假设 · 已排除 {summary.ruledOutCount} 项
        </span>
        <span className="@min-[30rem]/rct:hidden">
          {summary.ruledOutCount}/{summary.totalHypotheses} 已排除
        </span>
      </span>
    </div>
  );
}

function TreeHeader(props: {
  title: string;
  summary: TreeSummary;
  hideRuledOut: boolean;
  onToggleHide: () => void;
}) {
  return (
    <div className={rctHeader}>
      <div className="flex min-w-0 items-center gap-2">
        <GitFork size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
        <span className="truncate text-[0.875rem] leading-5 font-semibold text-card-foreground">
          {props.title}
        </span>
      </div>
      <HeaderControls
        summary={props.summary}
        hideRuledOut={props.hideRuledOut}
        onToggleHide={props.onToggleHide}
      />
    </div>
  );
}

function stripRootCauseProps(raw: RootCauseTreeProps) {
  const {
    failure: _f,
    title: _t,
    surface: _s,
    formatTime: _ft,
    onAction: _oa,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function useTreeInteraction(
  summary: TreeSummary,
  narrow: boolean,
  containerRef: React.RefObject<HTMLDivElement | null>,
) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const handleSelect = useCallback((id: string) => {
    setFocusedId(id);
    setSelectedId((prev) => (prev === id ? null : id));
  }, []);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>, id: string) => {
      if (e.key === "Escape") return setSelectedId(null);
      const current = summary.byId.get(id);
      if (!current) return;
      const targetId = nextTreeFocusId(e.key, current, summary, narrow);
      if (!targetId) return;
      e.preventDefault();
      setFocusedId(targetId);
      containerRef.current
        ?.querySelector<HTMLButtonElement>(`[data-cause-id="${targetId}"]`)
        ?.focus();
    },
    [summary, narrow, containerRef],
  );

  const activeFocusId =
    focusedId && summary.byId.has(focusedId) ? focusedId : summary.defaultSelectedId;
  const activeItem =
    (selectedId ? summary.byId.get(selectedId) : undefined) ??
    summary.byId.get(summary.defaultSelectedId) ??
    summary.root;
  return { selectedId, activeFocusId, activeItem, handleSelect, handleKeyDown };
}

function TreeViewport(props: {
  narrow: boolean;
  layout: WideLayout;
  failure: FailureRoot;
  summary: TreeSummary;
  ui: ReturnType<typeof useTreeInteraction>;
  reduced: boolean;
  formatTime: (ms: number) => string;
}) {
  const { ui } = props;
  return (
    <div role="tree" aria-label={`故障分析：${props.failure.title}`}>
      {props.narrow ? (
        <NarrowTreeList
          failure={props.failure}
          summary={props.summary}
          selectedId={ui.selectedId}
          focusedId={ui.activeFocusId}
          formatTime={props.formatTime}
          onSelect={ui.handleSelect}
          onKeyDown={ui.handleKeyDown}
        />
      ) : (
        <WideTreeCanvas
          layout={props.layout}
          failure={props.failure}
          summary={props.summary}
          selectedId={ui.selectedId}
          focusedId={ui.activeFocusId}
          reduced={props.reduced}
          formatTime={props.formatTime}
          onSelect={ui.handleSelect}
          onKeyDown={ui.handleKeyDown}
        />
      )}
    </div>
  );
}

export function RootCauseTree(raw: RootCauseTreeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionPref();
  const width = useContainerWidth(containerRef);
  const narrow = width < 520;
  const [hideRuledOut, setHideRuledOut] = useState(false);
  const summary = useMemo(
    () => buildTreeSummary(raw.failure, hideRuledOut),
    [raw.failure, hideRuledOut],
  );
  const layout = useMemo(() => computeWideLayout(summary.root, width), [summary.root, width]);
  const ui = useTreeInteraction(summary, narrow, containerRef);
  const formatTime = raw.formatTime ?? formatDefaultTime;

  return (
    <div
      {...stripRootCauseProps(raw)}
      ref={containerRef}
      data-slot="root-cause-tree"
      data-surface={raw.surface ?? "clean"}
      className={cn(rctRoot, raw.className)}
    >
      <TreeHeader
        title={raw.title ?? "根因定位"}
        summary={summary}
        hideRuledOut={hideRuledOut}
        onToggleHide={() => setHideRuledOut((prev) => !prev)}
      />
      <TreeViewport
        narrow={narrow}
        layout={layout}
        failure={raw.failure}
        summary={summary}
        ui={ui}
        reduced={reduced}
        formatTime={formatTime}
      />
      <EvidencePanel
        item={ui.activeItem}
        summary={summary}
        formatTime={formatTime}
        reduced={reduced}
        onAction={raw.onAction}
      />
    </div>
  );
}

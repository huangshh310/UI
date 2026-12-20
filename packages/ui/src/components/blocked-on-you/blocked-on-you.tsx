"use client";

import { cn } from "@matt-ui/utils";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import type { BlockedView } from "./blocked-on-you.detail.js";
import { BlockedRow } from "./blocked-on-you.lane.js";
import {
  blockedDuration,
  blockedPlan,
  blockedTicks,
  blockedTime,
  DEFAULT_BLOCKED_ON_YOU_LABELS,
  type BlockedPlan,
} from "./blocked-on-you.model.js";
import type {
  BlockedOnYouBaseProps,
  BlockedOnYouData,
  BlockedOnYouProps,
} from "./blocked-on-you.types.js";
import { blockedMotion, blockedOnYouVariants, blockedPink } from "./blocked-on-you.variants.js";

/** 与测量无关的展示配置：文案、格式化与批准回调 */
type BlockedBaseView = Omit<BlockedView, "width" | "compact" | "track">;

function useBlockedClock(now: BlockedOnYouBaseProps["now"]) {
  const [clock, setClock] = useState<number | null>(null);
  const live = now === undefined;
  useEffect(() => {
    if (!live) return;
    function tick() {
      setClock(Date.now());
    }
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [live]);
  return live ? clock : +now;
}
function useBlockedBoard() {
  const board = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(728);
  useLayoutEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      if (entry?.contentRect.width) setWidth(entry.contentRect.width);
    });
    observer.observe(board.current!);
    return () => observer.disconnect();
  }, []);
  const compact = width < 528;
  return { board, width, compact, track: Math.max(0, width - (compact ? 82 : 208)) };
}
function BlockedAxis({ plan, view }: { plan: BlockedPlan; view: BlockedView }) {
  const { cursor } = plan;
  const { track, formatTime } = view;
  const nowX = cursor === undefined ? undefined : cursor * track;
  const times = blockedTicks(plan, track, nowX, formatTime);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-y-0 right-[58px] left-6 text-[11px] leading-4 text-muted-foreground @min-[560px]:left-[150px]"
    >
      {times.map(({ time, x, label }) => {
        return (
          <div key={time} className="absolute inset-y-0 w-px" style={{ left: x }}>
            {label && (
              <span className="absolute top-0.5 left-0 -translate-x-1/2 whitespace-nowrap">
                {label}
              </span>
            )}
            <span className="absolute inset-x-0 top-6 bottom-0 border-0 border-l border-dashed border-border" />
          </div>
        );
      })}
      {nowX !== undefined && (
        <div
          data-slot="blocked-now"
          className="absolute top-0.5 bottom-0 w-px bg-foreground/30"
          style={{ left: nowX }}
        >
          <span className="absolute left-0 -translate-x-1/2 rounded-md bg-foreground px-1.5 whitespace-nowrap text-background">
            {view.labels.now}
          </span>
        </div>
      )}
    </div>
  );
}
function BlockedHead({
  titleId,
  title,
  plan,
  view,
}: {
  titleId: string;
  title: ReactNode;
  plan: BlockedPlan | null;
  view: BlockedBaseView;
}) {
  const { labels } = view;
  return (
    <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <h2 id={titleId} className="m-0 min-w-0 text-[13px] leading-5 font-medium wrap-anywhere">
        {title}
      </h2>
      <output
        aria-live="polite"
        data-slot="blocked-summary"
        className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs leading-5 text-muted-foreground"
      >
        {plan && (
          <>
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-1.5 font-medium",
                plan.pending ? "bg-(--blocked-pink)/10 text-(--blocked-pink)" : "bg-muted",
              )}
            >
              {plan.pending > 0 && (
                <span aria-hidden className="size-1.5 rounded-full bg-current" />
              )}
              {plan.pending ? labels.pending(plan.pending) : labels.nonePending}
            </span>
            <span>{labels.totalWaited(view.formatDuration(plan.total))}</span>
          </>
        )}
      </output>
    </div>
  );
}
function BlockedBoard({
  plan,
  base,
  clock,
}: {
  plan: BlockedPlan;
  base: BlockedBaseView;
  clock: number | null;
}) {
  const { board, ...size } = useBlockedBoard();
  const view: BlockedView = { ...size, ...base };
  return (
    <div
      data-slot="blocked-board"
      className="relative mt-3 [--blocked-columns:24px_minmax(0,1fr)_58px] @min-[560px]:[--blocked-columns:150px_minmax(0,1fr)_58px]"
      ref={board}
    >
      <div
        aria-hidden
        className="h-6 pt-0.5 text-right text-[11px] leading-4 text-muted-foreground"
      >
        {view.labels.waitColumn}
      </div>
      {clock !== null && <BlockedAxis plan={plan} view={view} />}
      <ul className="m-0 list-none p-0 shadow-[inset_0_1px_var(--ui-border,var(--border))]">
        {plan.lanes.map((lane) => (
          <BlockedRow key={lane.agent.id} lane={lane} view={view} from={plan.from} />
        ))}
      </ul>
    </div>
  );
}
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeSectionProps<TSource>(props: BlockedOnYouProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    now: _now,
    from: _from,
    to: _to,
    formatTime: _formatTime,
    formatDuration: _formatDuration,
    labels: _labels,
    onResolve: _onResolve,
    title: _title,
    className: _className,
    ...rest
  } = props;
  return rest;
}
function useBlockedPlan<TSource>(props: BlockedOnYouProps<TSource>, clock: number | null) {
  const data = useAdaptedData(props);
  const { from, to } = props;
  const plan = useMemo(
    () => (data ? blockedPlan(data.agents, data.spans, clock ?? -Infinity, from, to) : null),
    [data, clock, from, to],
  );
  const status = resolveDataStatus(props.status, !data || data.agents.length === 0);
  return { plan: status === "success" ? plan : null, status };
}
export function BlockedOnYou<TSource = BlockedOnYouData>(props: BlockedOnYouProps<TSource>) {
  const titleId = useId();
  const clock = useBlockedClock(props.now);
  const { plan, status } = useBlockedPlan(props, clock);
  const { labels: customLabels } = props;
  const labels = useMemo(
    () => ({ ...DEFAULT_BLOCKED_ON_YOU_LABELS, ...customLabels }),
    [customLabels],
  );
  const base: BlockedBaseView = {
    labels,
    formatTime: props.formatTime ?? blockedTime,
    formatDuration: props.formatDuration ?? blockedDuration,
    onResolve: props.onResolve,
  };
  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="blocked-on-you"
      data-status={status}
      className={cn(blockedOnYouVariants, blockedPink, props.className)}
      {...nativeSectionProps(props)}
    >
      <style>{blockedMotion}</style>
      <div className="px-4 pt-3 pb-3.5">
        <BlockedHead
          titleId={titleId}
          title={props.title ?? labels.title}
          plan={plan}
          view={base}
        />
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
        >
          {plan && <BlockedBoard plan={plan} base={base} clock={clock} />}
        </DataState>
      </div>
    </article>
  );
}

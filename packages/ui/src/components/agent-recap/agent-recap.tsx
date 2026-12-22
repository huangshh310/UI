"use client";

/**
 * AgentRecap：回放离线期间的智能体活动。事件由使用者提供（data，可经 adapter 转换），
 * 组件按时间绘制活动曲线，分栏展示待处理、失败与已完成事件；处理、查看、撤销与重做经回调交给使用者，
 * 回调成功后卡片才切换为已处理状态。数据区域支持加载 / 空 / 错误状态。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { RecapCard, type RecapActions } from "./agent-recap.card.js";
import { RecapChart } from "./agent-recap.chart.js";
import { DEFAULT_AGENT_RECAP_LABELS } from "./agent-recap.labels.js";
import {
  recapBoard,
  recapItems,
  recapPeriod,
  type RecapKind,
  type RecapPeriod,
} from "./agent-recap.model.js";
import type { AgentRecapItem, AgentRecapLabels, AgentRecapProps } from "./agent-recap.types.js";
import { agentRecapVariants, recapAnimations, recapKinds } from "./agent-recap.variants.js";

type Board = ReturnType<typeof recapBoard>;

const KINDS = ["needs", "failed", "done"] as const;
const NO_ITEMS: AgentRecapItem[] = [];

interface RecapHeaderProps {
  heading: string;
  title: ReactNode;
  period: RecapPeriod;
  board?: Board;
  labels: AgentRecapLabels;
}

function RecapCounts({
  period,
  board,
  labels,
}: Required<Omit<RecapHeaderProps, "heading" | "title">>) {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
      {(["done", "needs", "failed"] as const).map((kind) => {
        const Icon = recapKinds[kind].icon;
        return (
          <span key={kind} className="inline-flex items-center gap-1 whitespace-nowrap">
            <Icon size={13} aria-hidden />
            <span className="font-medium text-card-foreground tabular-nums">
              {period.number.format(kind === "done" ? board.completed : board.counts[kind])}
            </span>
            {labels.kind[kind]}
          </span>
        );
      })}
    </div>
  );
}

function RecapHeader({ heading, title, period, board, labels }: RecapHeaderProps) {
  return (
    <div
      data-slot="recap-header"
      className="flex flex-wrap items-start justify-between gap-2 text-muted-foreground"
    >
      <div className="min-w-0">
        <h2
          className="m-0 text-[15px] leading-6 font-medium wrap-anywhere text-card-foreground"
          id={heading}
        >
          {title}
        </h2>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <span>
            {labels.sincePrefix}{" "}
            <time dateTime={new Date(period.start).toISOString()}>
              {period.clock.format(period.start)}
            </time>{" "}
            {labels.sinceSuffix}
          </span>
          <span className="rounded-sm bg-muted px-1.5 py-0.5 text-[11px] font-medium tabular-nums">
            {period.duration}
          </span>
        </div>
      </div>
      {board && <RecapCounts period={period} board={board} labels={labels} />}
    </div>
  );
}

interface RecapLaneProps {
  kind: RecapKind;
  board: Board;
  actions: RecapActions;
  changed: ReadonlyMap<string, RecapKind>;
  number: Intl.NumberFormat;
  labels: AgentRecapLabels;
}

function RecapLane({ kind, board, actions, changed, number, labels }: RecapLaneProps) {
  const Icon = recapKinds[kind].icon;
  const label = labels.kind[kind];
  const items = board.lanes[kind];
  return (
    <div
      data-slot="recap-lane"
      data-kind={kind}
      className="min-w-0 rounded-2xl bg-muted/80 p-1 text-muted-foreground ring-1 ring-border/60 dark:bg-background/70"
    >
      <h3 className="m-0 flex h-8 items-center gap-2 px-2.5 text-xs font-medium">
        <Icon aria-hidden size={13} />
        {label}{" "}
        <span className="ml-auto rounded-md bg-foreground/5 px-1.5 py-0.5 text-[11px] tabular-nums">
          {number.format(board.counts[kind])}
        </span>
      </h3>
      {items.length ? (
        <ul className="m-0 grid list-none gap-1 p-0 text-card-foreground">
          {items.map((item) => (
            <RecapCard
              key={item.event.id}
              item={item}
              actions={actions}
              changed={changed.get(item.event.id) === kind}
              number={number}
              labels={labels}
            />
          ))}
        </ul>
      ) : (
        <p className="m-0 py-6 text-center">{labels.laneEmpty(label)}</p>
      )}
    </div>
  );
}

/** 回调成功后的已处理 / 已撤销标记、联动高亮与读屏播报 */
function useRecapState() {
  const [changed, setChanged] = useState(() => new Map<string, RecapKind>());
  const [hovered, hover] = useState<string | null>(null);
  const [focused, focus] = useState<string | null>(null);
  const [message, announce] = useState("");
  function toggle({ id, kind }: AgentRecapItem) {
    setChanged((previous) => {
      const next = new Map(previous);
      if (next.get(id) === kind) next.delete(id);
      else next.set(id, kind);
      return next;
    });
  }
  return {
    changed,
    active: hovered ?? focused,
    message,
    actions: { hover, focus, announce, toggle },
  };
}

function useRecapPeriod<TSource>(props: AgentRecapProps<TSource>, labels: AgentRecapLabels) {
  const [opened] = useState(Date.now);
  const start = new Date(props.since).getTime();
  const end = Math.max(start, new Date(props.until ?? opened).getTime());
  const locale = props.locale ?? "zh-CN";
  const { formatDate } = props;
  return useMemo(
    () => recapPeriod(start, end, { locale, formatDate, labels }),
    [start, end, locale, formatDate, labels],
  );
}

function useRecapData<TSource>(props: AgentRecapProps<TSource>) {
  const events = useAdaptedData(props) ?? NO_ITEMS;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_RECAP_LABELS, ...props.labels }),
    [props.labels],
  );
  const replay = props.replay ?? 1800;
  const period = useRecapPeriod(props, labels);
  const items = useMemo(() => recapItems(events, period, replay), [events, period, replay]);
  const { changed, active, message, actions } = useRecapState();
  const slots = Math.max(1, Math.floor(props.limit ?? 3));
  const board = useMemo(() => recapBoard(items, changed, slots), [items, changed, slots]);
  const { onAction, onUndo, onRedo } = props;
  return {
    events,
    labels,
    items,
    board,
    changed,
    period,
    active,
    message,
    replay,
    actions: { ...actions, onAction, onUndo, onRedo },
    style: {
      "--recap-replay": `${replay}ms`,
      "--recap-height": `${36 + slots * 94}px`,
      ...props.style,
    } as CSSProperties,
  };
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: AgentRecapProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    since: _since,
    until: _until,
    limit: _limit,
    replay: _replay,
    locale: _locale,
    formatDate: _formatDate,
    labels: _labels,
    onAction: _onAction,
    onUndo: _onUndo,
    onRedo: _onRedo,
    className: _className,
    style: _style,
    ...rest
  } = props;
  return rest;
}

function RecapLanes({ board, actions, changed, number, labels }: Omit<RecapLaneProps, "kind">) {
  return (
    <div className="grid grid-cols-1 gap-2 @min-[608px]:min-h-(--recap-height) @min-[608px]:grid-cols-3">
      {KINDS.map((kind) => (
        <RecapLane
          key={kind}
          kind={kind}
          board={board}
          actions={actions}
          changed={changed}
          number={number}
          labels={labels}
        />
      ))}
    </div>
  );
}

export function AgentRecap<TSource = AgentRecapItem[]>(props: AgentRecapProps<TSource>) {
  const heading = useId();
  const data = useRecapData(props);
  const { period, board, items, changed, active, actions, labels } = data;
  const status = resolveDataStatus(props.status, data.events.length === 0);
  const success = status === "success";
  return (
    <article
      data-slot="agent-recap"
      data-status={status}
      aria-labelledby={props["aria-label"] ? undefined : heading}
      aria-busy={status === "loading" || undefined}
      data-replay={success && data.replay > 0}
      className={cn(agentRecapVariants, props.className)}
      style={data.style}
      {...nativeArticleProps(props)}
    >
      {success && data.replay > 0 && <style>{recapAnimations}</style>}
      <RecapHeader
        heading={heading}
        title={props.title ?? "你离开期间"}
        period={period}
        board={success ? board : undefined}
        labels={labels}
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
        <RecapChart items={items} period={period} active={active} changed={changed} />
        <RecapLanes
          board={board}
          actions={actions}
          changed={changed}
          number={period.number}
          labels={labels}
        />
      </DataState>
      <output aria-live="polite" className="sr-only">
        {data.message}
      </output>
    </article>
  );
}

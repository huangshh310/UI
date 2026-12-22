// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentTimeSplit：用分段刻度展示智能体的总耗时、各项时长与占比。
 * 数据由使用者提供（data，可经 adapter 转换），支持加载 / 空 / 错误状态、受控高亮与键盘聚焦。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { ArrowRight, Timer } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const agentTimeSplitVariants =
  "@container box-border w-full min-w-0 rounded-xl bg-foreground/[.025] p-0.5 font-sans text-[13px] leading-5 text-foreground ring-1 ring-border ring-inset [&_*]:box-border";
export const splitTile =
  "inline-flex h-7 shrink-0 items-center justify-center bg-card text-card-foreground shadow-xs ring-1 ring-border";
export const splitDim =
  "transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none";
const splitColors = [
  "oklch(from var(--ui-info,var(--primary)) max(l,0.65) 0.19 250)",
  "oklch(from var(--ui-info,var(--primary)) max(l,0.61) 0.22 303)",
  "oklch(from var(--ui-info,var(--primary)) max(l,0.66) 0.22 352)",
  "oklch(from var(--ui-warning,var(--primary)) max(l,0.78) 0.16 87)",
];
export const splitColor = (index: number) =>
  splitColors[index] ?? "var(--ui-muted-foreground,var(--muted-foreground))";
export const splitMotion = `@media (prefers-reduced-motion:no-preference){
 @keyframes matt-split-rise{from{transform:scaleY(.08);opacity:0}}
 @keyframes matt-split-shimmer{0%,100%{opacity:1}50%{opacity:.36}}
 [data-slot=time-split-tick]::before{animation:matt-split-rise calc(var(--ui-duration-slow) + var(--ui-duration-instant)*.75) var(--ui-ease-out) calc(var(--split-index) * var(--ui-duration-slow) / 40) backwards}
 [data-slot=time-split-tick][data-live]::before{animation-name:matt-split-rise,matt-split-shimmer;animation-duration:calc(var(--ui-duration-slow)*1.16),calc(var(--ui-duration-slow)*3.6);animation-iteration-count:1,infinite;animation-timing-function:var(--ui-ease-out),ease-in-out;animation-delay:calc(var(--split-index) * var(--ui-duration-slow) / 40),calc(var(--ui-duration-slow)*2);animation-fill-mode:backwards,none}
}`;
/** 单项耗时分段数据 */
export interface TimeSlice {
  id: string;
  label: string;
  ms: number;
  color?: string;
}

/** 列表条目别名 */
export type AgentTimeSplitItem = TimeSlice;

/** 组件数据模型：耗时分段列表 */
export type AgentTimeSplitData = readonly TimeSlice[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentTimeSplitLabels extends DataStateLabels {
  /** 默认卡片标题 */
  title: string;
  /** 右上角操作按钮文案 */
  action: string;
  /** 分段明细列表的读屏名称 */
  listLabel: (title: string, total: string) => string;
}

export interface AgentTimeSplitBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 卡片标题，默认读取 labels.title */
  title?: ReactNode;
  /** 是否以动态闪烁表示正在运行的最新刻度 */
  live?: boolean;
  /** 总刻度数（自动限制在 12~160） */
  ticks?: number;
  /** 标题前图标，传 null 隐藏 */
  icon?: ReactNode;
  /** 分段未指定 color 时依次使用的颜色 */
  palette?: readonly string[];
  /** 受控的当前高亮分段 id */
  activeId?: string;
  /** 非受控的初始高亮分段 id */
  defaultActiveId?: string;
  /** 悬停或聚焦导致高亮分段变化时触发 */
  onActiveIdChange?: (id: string | undefined) => void;
  /** 点击某分段明细时触发 */
  onSliceSelect?: (slice: TimeSlice) => void;
  /** 提供时右上角渲染操作按钮 */
  onAction?: () => void;
  /** 覆盖合计与各分段的耗时格式化 */
  formatValue?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentTimeSplitLabels>;
}

export type AgentTimeSplitProps<TSource = AgentTimeSplitData> = AgentTimeSplitBaseProps &
  DataSourceProps<AgentTimeSplitData, TSource>;
const DEFAULT_AGENT_TIME_SPLIT_LABELS: AgentTimeSplitLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无耗时数据",
  title: "Agent Time Split",
  action: "打开",
  listLabel: (title, total) => (title ? `${title}：${total}` : total),
};

function splitDuration(ms: number) {
  const seconds = Math.floor(ms / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${String(seconds % 60).padStart(2, "0")}s`;
  return `${Math.floor(minutes / 60)}h ${String(minutes % 60).padStart(2, "0")}m`;
}

// 先保留最小可见刻度，再按实际占比与已分配数量的差值逐个补齐。
function distributeTime(shares: number[], size: number, minimum: number) {
  const counts = shares.map((share) => (share > 0 ? minimum : 0));
  let remaining = size - counts.reduce((a, b) => a + b, 0);
  while (remaining > 0) {
    let best = 0;
    for (let i = 1; i < shares.length; i++) {
      if (shares[i]! * size - counts[i]! > shares[best]! * size - counts[best]!) best = i;
    }
    counts[best] = counts[best]! + 1;
    remaining--;
  }
  return counts;
}

function splitTime(
  slices: readonly TimeSlice[],
  ticks: number,
  format: (ms: number) => string,
  palette?: readonly string[],
) {
  const times = slices.map((s) => (Number.isFinite(s.ms) ? Math.max(0, s.ms) : 0));
  const total = times.reduce((a, b) => a + b, 0);
  const positive = times.reduce((count, t) => count + Number(t > 0), 0);
  const size = Math.min(
    160,
    Math.max(12, positive, Number.isFinite(ticks) ? Math.round(ticks) : 60),
  );
  const shares = times.map((ms) => (total ? ms / total : 0));
  const counts = distributeTime(shares, total ? size : 0, positive <= size ? 1 : 0);
  const percent = distributeTime(shares, total ? 100 : 0, 0);
  const parts = slices.map((slice, index) => ({
    id: slice.id,
    label: slice.label,
    slice,
    color: slice.color ?? palette?.[index] ?? splitColor(index),
    time: format(times[index]!),
    count: counts[index]!,
    percent: percent[index]!,
  }));
  return { parts, total: format(total), size };
}

type SplitPart = ReturnType<typeof splitTime>["parts"][number];
type SplitView = { parts: SplitPart[]; active?: string };

function SplitHeader({
  titleId,
  icon,
  title,
  onAction,
  actionLabel,
}: {
  titleId: string;
  icon: ReactNode;
  title: ReactNode;
  onAction?: () => void;
  actionLabel: string;
}) {
  return (
    <div data-slot="time-split-header" className="flex min-h-12 items-center gap-2.5 px-3 py-2.5">
      {icon != null && (
        <span aria-hidden className={cn(splitTile, "w-7 rounded-lg text-primary [&_svg]:size-4")}>
          {icon}
        </span>
      )}
      <h2 id={titleId} className="m-0 min-w-0 flex-1 text-sm leading-5 font-medium wrap-anywhere">
        {title}
      </h2>
      {onAction && (
        <button
          type="button"
          data-slot="time-split-action"
          onClick={onAction}
          className={cn(
            splitTile,
            "cursor-pointer appearance-none gap-1.5 rounded-md border-0 px-2.5 py-0 font-sans text-[13px] leading-5 font-medium outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[.98]",
          )}
        >
          {actionLabel}
          <ArrowRight size={13} aria-hidden className="text-muted-foreground" />
        </button>
      )}
    </div>
  );
}

function SplitLegend({ parts, active }: SplitView) {
  return (
    <div
      aria-hidden
      data-slot="time-split-legend"
      className="hidden min-w-0 flex-wrap justify-end gap-x-3.5 gap-y-1 text-xs leading-4 text-muted-foreground @min-[416px]:flex"
    >
      {parts.map((part) => (
        <span
          key={part.id}
          className={cn(
            "inline-flex min-w-0 items-center gap-1.5 wrap-anywhere",
            active === part.id && "text-card-foreground",
          )}
        >
          <span
            className={cn(
              splitDim,
              "size-2 shrink-0 rounded-xs",
              active !== undefined && part.id !== active && "opacity-40",
            )}
            style={{ backgroundColor: part.color }}
          />
          {part.label}
        </span>
      ))}
    </div>
  );
}

function SplitTicks({ parts, active, live, size }: SplitView & { live: boolean; size: number }) {
  const ticks = [];
  for (const part of parts) {
    const dim = active !== undefined && active !== part.id;
    for (let i = 0; i < part.count; i++) {
      const index = ticks.length;
      ticks.push(
        <span
          key={index}
          data-slot="time-split-tick"
          data-part={part.id}
          data-live={(live && part === parts[0] && i === part.count - 1) || undefined}
          className={cn(
            splitDim,
            "min-w-0 flex-1 before:block before:size-full before:rounded-xs before:bg-current before:content-['']",
            dim && "opacity-[.22]",
          )}
          style={{ color: part.color, "--split-index": index } as CSSProperties}
        />,
      );
    }
  }
  return (
    <div
      aria-hidden
      data-slot="time-split-ticks"
      className="flex h-5"
      style={{ gap: `min(2px,${38 / size}%)` }}
    >
      {ticks}
    </div>
  );
}

function SplitDetailItem({
  part,
  active,
  onHover,
  onFocus,
  onSelect,
}: {
  part: SplitPart;
  active?: string;
  onHover: (id?: string) => void;
  onFocus: (id?: string) => void;
  onSelect?: (slice: TimeSlice) => void;
}) {
  const dim = active !== undefined && active !== part.id;
  return (
    <li className="min-w-0">
      <button
        type="button"
        aria-pressed={active === part.id}
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          onSelect?.(part.slice);
        }}
        onFocus={() => {
          onHover();
          onFocus(part.id);
        }}
        onBlur={() => onFocus()}
        onMouseEnter={() => onHover(part.id)}
        onMouseLeave={() => onHover()}
        className="relative m-0 block w-full cursor-pointer appearance-none rounded-sm border-0 bg-transparent p-0 pl-2.5 text-left font-sans text-[13px] leading-5 wrap-anywhere text-card-foreground tabular-nums outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span
          aria-hidden
          className={cn(
            splitDim,
            "absolute inset-y-0.5 left-0 w-[1.5px] rounded-full",
            dim && "opacity-40",
          )}
          style={{ backgroundColor: part.color }}
        />
        <span className={cn("block font-medium", dim && "text-muted-foreground")}>{part.time}</span>{" "}
        <span className="block text-[11px] leading-[14px] text-muted-foreground">
          {part.percent}%<span className="@min-[416px]:sr-only"> · {part.label}</span>
        </span>
      </button>
    </li>
  );
}
function nativeDivProps<TSource>(props: AgentTimeSplitProps<TSource>) {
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
    live: _live,
    ticks: _ticks,
    icon: _icon,
    palette: _palette,
    activeId: _activeId,
    defaultActiveId: _defaultActiveId,
    onActiveIdChange: _onActiveIdChange,
    onSliceSelect: _onSliceSelect,
    onAction: _onAction,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useActiveSlice(
  parts: SplitPart[],
  controlledId: string | undefined,
  defaultActiveId: string | undefined,
  onActiveIdChange?: (id: string | undefined) => void,
) {
  const [hover, setHover] = useState<string>();
  const [focus, setFocus] = useState<string | undefined>(defaultActiveId);

  const updateHover = (id?: string) => {
    if (controlledId === undefined) setHover(id);
    onActiveIdChange?.(id ?? (controlledId === undefined ? focus : undefined));
  };
  const updateFocus = (id?: string) => {
    if (controlledId === undefined) setFocus(id);
    onActiveIdChange?.(id);
  };

  const rawId = controlledId !== undefined ? controlledId : (hover ?? focus);
  const active = parts.some((part) => part.id === rawId) ? rawId : undefined;
  return { active, updateHover, updateFocus };
}

interface SplitPanelProps extends ReturnType<typeof splitTime> {
  live: boolean;
  listName: string;
  props: Pick<
    AgentTimeSplitBaseProps,
    "activeId" | "defaultActiveId" | "onActiveIdChange" | "onSliceSelect"
  >;
}

function SplitPanel({ parts, total, size, live, listName, props }: SplitPanelProps) {
  const { active, updateHover, updateFocus } = useActiveSlice(
    parts,
    props.activeId,
    props.defaultActiveId,
    props.onActiveIdChange,
  );
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <bdi
          data-slot="time-split-total"
          className="max-w-full shrink-0 text-lg leading-6 font-medium wrap-anywhere"
        >
          {total}
        </bdi>
        <SplitLegend parts={parts} active={active} />
      </div>
      <SplitTicks parts={parts} active={active} live={live} size={size} />
      <ul
        data-slot="time-split-details"
        className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(min(100%,80px),1fr))] gap-3 p-0"
        aria-label={listName}
      >
        {parts.map((part) => (
          <SplitDetailItem
            key={part.id}
            part={part}
            active={active}
            onHover={updateHover}
            onFocus={updateFocus}
            onSelect={props.onSliceSelect}
          />
        ))}
      </ul>
    </>
  );
}

const resolveTitleText = (title: ReactNode, fallback: string): string =>
  typeof title === "string" ? title : fallback;

function useSplitState<TSource>(props: AgentTimeSplitProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.length === 0);
  const labels: AgentTimeSplitLabels = useMemo(
    () => ({ ...DEFAULT_AGENT_TIME_SPLIT_LABELS, ...props.labels }),
    [props.labels],
  );
  const format = props.formatValue ?? splitDuration;
  const ticks = props.ticks ?? 60;
  const model = useMemo(
    () => (data && data.length > 0 ? splitTime(data, ticks, format, props.palette) : null),
    [data, ticks, format, props.palette],
  );
  return { status, labels, settled: status === "success" ? model : null };
}

export function AgentTimeSplit<TSource = AgentTimeSplitData>(props: AgentTimeSplitProps<TSource>) {
  const { status, labels, settled } = useSplitState(props);
  const titleId = useId();
  const title = props.title ?? labels.title;

  return (
    <div
      data-slot="agent-time-split"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(agentTimeSplitVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <style>{splitMotion}</style>
      <SplitHeader
        titleId={titleId}
        title={title}
        icon={props.icon === undefined ? <Timer /> : props.icon}
        actionLabel={labels.action}
        onAction={props.onAction}
      />
      <div
        data-slot="time-split-panel"
        className="flex flex-col gap-3 rounded-lg bg-card px-[18px] py-6 text-card-foreground tabular-nums shadow-sm ring-1 ring-border @max-[340px]:px-3"
      >
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
        >
          {settled && (
            <SplitPanel
              {...settled}
              live={props.live ?? false}
              listName={labels.listLabel(resolveTitleText(title, labels.title), settled.total)}
              props={props}
            />
          )}
        </DataState>
      </div>
    </div>
  );
}

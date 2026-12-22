// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Context：AI 上下文窗口环形微表盘与分段 Token 预算检查器。
 * 数据由使用者通过 data 提供（可经 adapter 转换），支持 loading / empty / error / success 状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import { cva } from "class-variance-authority";
import { Minimize2 } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const CONTEXT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** 克制的中性灰阶分段色谱（高占用由环形与状态文本渐进提示） */
export const CONTEXT_TONE_BAR: Record<ContextSegmentTone, string> = {
  primary: "bg-foreground",
  signal: "bg-palette-blue dark:bg-sky-400",
  success: "bg-palette-green dark:bg-emerald-400",
  warning: "bg-palette-amber dark:bg-amber-400",
};

export const CONTEXT_POPOVER_SURFACE =
  "w-84 origin-(--transform-origin) overflow-hidden rounded-2xl border border-solid border-border/85 bg-popover/98 text-popover-foreground shadow-[0_18px_46px_-14px_rgba(15,23,42,0.18),0_2px_8px_rgba(15,23,42,0.05)] backdrop-blur-xl transition-[transform,opacity] duration-(--ui-duration-normal) ease-(--ui-ease-out) outline-none data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-starting-style:scale-[0.97] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/12 dark:shadow-[0_24px_54px_-12px_rgba(0,0,0,0.72)]";

export const contextTriggerVariants = cva(
  `inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid font-mono font-medium text-foreground tabular-nums select-none transition-[border-color,background-color,box-shadow] duration-(--ui-duration-fast) data-popup-open:border-foreground/25 data-popup-open:bg-accent/65 ${CONTEXT_FOCUS_RING}`,
  {
    variants: {
      size: {
        sm: "h-7 px-2.5 text-[11px]",
        md: "h-8 px-3 text-xs",
      },
      surface: {
        default:
          "border-border/85 bg-card shadow-[0_2px_8px_-4px_rgba(15,23,42,0.12)] hover:border-foreground/25 hover:bg-accent/45 dark:border-white/12 dark:hover:border-white/22",
        subtle:
          "border-transparent bg-secondary/75 hover:bg-secondary dark:bg-white/[0.08] dark:hover:bg-white/[0.12]",
        glass:
          "border-border/80 bg-popover/90 shadow-xs backdrop-blur-xl hover:border-foreground/25 dark:border-white/12 dark:bg-popover/80",
      },
    },
    defaultVariants: {
      size: "md",
      surface: "default",
    },
  },
);

export const contextInlineVariants = cva(
  "w-full rounded-2xl border border-solid text-card-foreground",
  {
    variants: {
      surface: {
        default:
          "border-border/85 bg-card shadow-[0_10px_30px_-18px_rgba(15,23,42,0.15)] dark:border-white/10",
        subtle: "border-border/75 bg-secondary/40 dark:border-white/10 dark:bg-white/[0.03]",
        glass:
          "border-border/80 bg-popover/90 shadow-[0_10px_30px_-18px_rgba(15,23,42,0.16)] backdrop-blur-xl dark:border-white/12 dark:bg-popover/85",
      },
    },
    defaultVariants: {
      surface: "default",
    },
  },
);
export type ContextSegmentTone = "primary" | "signal" | "success" | "warning";

export interface ContextSegment {
  id: string;
  label: string;
  tokens: number;
  tone?: ContextSegmentTone;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface ContextData {
  /** 模型最大上下文窗口 Token 容量 */
  maxTokens: number;
  /** 分段 Token 占用明细 */
  segments: ContextSegment[];
  /** 可选当前模型标识（如 "matt-pro"） */
  modelName?: string;
  /** 可选预估当轮会话成本说明（如 "~$0.024"） */
  costLabel?: string;
  /** 可选外部压缩后释放的 Token 数量 */
  savedTokens?: number;
}

export type ContextVariant = "pill" | "inline";
export type ContextSize = "sm" | "md";
export type ContextSurface = "default" | "subtle" | "glass";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ContextLabels extends DataStateLabels {
  title: string;
  triggerAria: (pct: number, used: string) => string;
  triggerStatusAria: (statusLabel: string) => string;
  saved: (tokens: string) => string;
  compact: string;
  compacting: string;
  remaining: (tokens: string) => string;
  statusHealthy: string;
  statusSuggestCompact: string;
  statusNearLimit: string;
  segmentAria: (label: string, share: number, tokens: string) => string;
}

export interface ContextBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  /** 面板标题，默认取 labels.title */
  title?: ReactNode;
  /** 展示形态：pill 紧凑环形微胶囊（点击展开浮层明细），inline 直接平铺明细卡片 */
  variant?: ContextVariant;
  /** 胶囊或面板紧凑度，默认 md */
  size?: ContextSize;
  /** 表面质感：default 发丝卡片、subtle 轻量填充、glass 毛玻璃，默认 default */
  surface?: ContextSurface;
  /** 是否展示成本徽章（当 data.costLabel 存在时生效），默认 true */
  showCost?: boolean;
  /** 建议压缩的占用百分比阈值（0~100），默认 80 */
  warnAt?: number;
  /** 接近上限的占用百分比阈值（0~100），默认 90 */
  criticalAt?: number;
  /** 外部压缩进行中状态；为 true 时禁用压缩按钮 */
  compacting?: boolean;
  /** 受控浮层展开态（variant="pill"） */
  open?: boolean;
  /** 非受控初始浮层展开态（variant="pill"） */
  defaultOpen?: boolean;
  /** 浮层展开态变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 受控当前高亮分段 id */
  focusedSegmentId?: string | null;
  /** 非受控初始高亮分段 id */
  defaultFocusedSegmentId?: string | null;
  /** 高亮分段切换回调 */
  onFocusedSegmentChange?: (id: string | null) => void;
  /** 点击分段图例时回调原始分段数据 */
  onSegmentSelect?: (segment: ContextSegment) => void;
  /** 点击压缩上下文按钮时回调；未提供时不渲染压缩按钮 */
  onCompact?: (data: ContextData) => void;
  /** 覆盖 Token 数值格式化 */
  formatValue?: (tokens: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ContextLabels>;
}

export type ContextProps<TSource = ContextData> = ContextBaseProps &
  DataSourceProps<ContextData, TSource>;
interface ContextView {
  labels: ContextLabels;
  formatValue: (tokens: number) => string;
  warnAt: number;
  criticalAt: number;
}

const ContextRingIcon = ({
  pct,
  warnAt,
  criticalAt,
}: {
  pct: number;
  warnAt: number;
  criticalAt: number;
}) => {
  const radius = 5.5;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.min(100, Math.max(0, pct)) / 100);
  const toneClass =
    pct >= criticalAt ? "text-destructive" : pct >= warnAt ? "text-warning" : "text-signal";

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={cn("size-3.5 shrink-0 -rotate-90", toneClass)}
    >
      <circle
        cx="8"
        cy="8"
        r={radius}
        fill="none"
        className="stroke-border dark:stroke-white/14"
        strokeWidth="2.2"
      />
      <circle
        cx="8"
        cy="8"
        r={radius}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        className="transition-[stroke-dashoffset] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none"
      />
    </svg>
  );
};

interface ContextHeaderProps {
  title: ReactNode;
  settled: boolean;
  data: ContextData | undefined;
  used: number;
  maxTokens: number;
  pct: number;
  showCost: boolean;
  compacting: boolean;
  view: ContextView;
  onCompact?: () => void;
}

const headerBadgeText = (p: ContextHeaderProps) => {
  if (!p.settled || !p.data) return null;
  if (p.data.savedTokens !== undefined && p.data.savedTokens > 0) {
    return p.view.labels.saved(p.view.formatValue(p.data.savedTokens));
  }
  return p.showCost && p.data.costLabel ? p.data.costLabel : null;
};

const ContextBreakdownHeader = (p: ContextHeaderProps) => {
  const badge = headerBadgeText(p);
  const fmt = p.view.formatValue;
  return (
    <div data-slot="context-header" className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold text-foreground">{p.title}</span>
          {badge && (
            <span className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground dark:bg-white/8">
              {badge}
            </span>
          )}
        </div>
        {p.settled && p.data && (
          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
            {fmt(p.used)} / {fmt(p.maxTokens)} · {p.pct}%
            {p.data.modelName ? ` · ${p.data.modelName}` : ""}
          </span>
        )}
      </div>
      {p.onCompact && (
        <button
          type="button"
          data-slot="context-compact-button"
          disabled={!p.settled || p.compacting}
          onClick={p.onCompact}
          className={cn(
            "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-solid border-border bg-card px-2.5 font-sans text-xs font-medium text-foreground shadow-xs transition-colors duration-(--ui-duration-fast) hover:border-foreground/20 hover:bg-accent/50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:hover:border-white/20",
            CONTEXT_FOCUS_RING,
          )}
        >
          <Minimize2 aria-hidden="true" className="size-3 text-muted-foreground" />
          <span>{p.compacting ? p.view.labels.compacting : p.view.labels.compact}</span>
        </button>
      )}
    </div>
  );
};

interface ContextLegendProps {
  segments: ContextSegment[];
  maxTokens: number;
  focusedId: string | null;
  view: ContextView;
  onSelect: (seg: ContextSegment) => void;
}

const ContextSegmentLegend = ({
  segments,
  maxTokens,
  focusedId,
  view,
  onSelect,
}: ContextLegendProps) => (
  <div data-slot="context-legend" className="flex flex-col gap-0.5">
    {segments.map((seg) => {
      const active = focusedId === seg.id;
      const barTone = CONTEXT_TONE_BAR[seg.tone ?? "signal"];
      const share = Math.round((seg.tokens / maxTokens) * 100);
      const formatted = view.formatValue(seg.tokens);
      return (
        <button
          key={seg.id}
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(seg)}
          className={cn(
            `flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-solid px-2 py-1.5 text-left text-xs transition-colors duration-(--ui-duration-fast) ${CONTEXT_FOCUS_RING}`,
            active
              ? "border-border bg-secondary/80 text-foreground dark:border-white/12 dark:bg-white/10"
              : "border-transparent bg-transparent text-muted-foreground hover:bg-accent/55 hover:text-foreground",
          )}
        >
          <span className="sr-only">{view.labels.segmentAria(seg.label, share, formatted)}</span>
          <span aria-hidden="true" className="inline-flex min-w-0 items-center gap-2 truncate">
            <span className={cn("size-2 shrink-0 rounded-full", barTone)} />
            <span className={cn("truncate", active && "font-medium text-foreground")}>
              {seg.label}
            </span>
          </span>
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center gap-2 font-mono text-[11px] tabular-nums"
          >
            <span className="text-muted-foreground">{share}%</span>
            <span className="font-medium text-foreground">{formatted}</span>
          </span>
        </button>
      );
    })}
  </div>
);

interface ContextBreakdownBodyProps {
  segments: ContextSegment[];
  maxTokens: number;
  remaining: number;
  pct: number;
  focusedId: string | null;
  view: ContextView;
  onSelect: (seg: ContextSegment) => void;
}

const budgetStatus = (pct: number, view: ContextView) => {
  if (pct >= view.criticalAt)
    return { tone: "text-destructive", text: view.labels.statusNearLimit };
  if (pct >= view.warnAt) return { tone: "text-warning", text: view.labels.statusSuggestCompact };
  return { tone: undefined, text: view.labels.statusHealthy };
};

const ContextBreakdownBody = ({
  segments,
  maxTokens,
  remaining,
  pct,
  focusedId,
  view,
  onSelect,
}: ContextBreakdownBodyProps) => {
  const { tone, text } = budgetStatus(pct, view);
  return (
    <>
      <div
        data-slot="context-bar"
        className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full bg-secondary/90 p-0.5 dark:bg-white/10"
      >
        {segments.map((seg) => (
          <div
            key={seg.id}
            style={{ width: `${Math.min(100, Math.max(2, (seg.tokens / maxTokens) * 100))}%` }}
            className={cn(
              "h-full rounded-full transition-[width,opacity] duration-(--ui-duration-slow) ease-out motion-reduce:transition-none",
              CONTEXT_TONE_BAR[seg.tone ?? "signal"],
              focusedId !== null && focusedId !== seg.id && "opacity-25",
            )}
          />
        ))}
      </div>
      <ContextSegmentLegend
        segments={segments}
        maxTokens={maxTokens}
        focusedId={focusedId}
        view={view}
        onSelect={onSelect}
      />
      <div
        data-slot="context-footer"
        className="flex items-center justify-between border-t border-solid border-border pt-2 font-mono text-[11px] text-muted-foreground tabular-nums dark:border-white/10"
      >
        <span>{view.labels.remaining(view.formatValue(remaining))}</span>
        <span className={tone}>{text}</span>
      </div>
    </>
  );
};

interface PillTriggerProps {
  status: DataStatus;
  pct: number;
  used: number;
  size: ContextSize;
  surface: ContextSurface;
  view: ContextView;
  ariaLabel?: string;
}

const triggerStatusText = (status: DataStatus, view: ContextView) =>
  status === "loading"
    ? view.labels.loading
    : status === "error"
      ? view.labels.error
      : view.labels.empty;

const ContextPillTrigger = ({
  status,
  pct,
  used,
  size,
  surface,
  view,
  ariaLabel,
}: PillTriggerProps) => {
  const settled = status === "success";
  const formattedUsed = view.formatValue(used);
  const statusLabel = triggerStatusText(status, view);
  const label = settled
    ? view.labels.triggerAria(pct, formattedUsed)
    : view.labels.triggerStatusAria(statusLabel);

  return (
    <Popover.Trigger
      data-slot="context-trigger"
      className={contextTriggerVariants({ size, surface })}
    >
      <span className="sr-only">{ariaLabel ?? label}</span>
      <ContextRingIcon pct={settled ? pct : 0} warnAt={view.warnAt} criticalAt={view.criticalAt} />
      {settled ? (
        <>
          <span aria-hidden="true">{pct}%</span>
          <span aria-hidden="true" className="text-muted-foreground">
            · {formattedUsed}
          </span>
        </>
      ) : (
        <span aria-hidden="true" className="text-muted-foreground">
          {statusLabel}
        </span>
      )}
    </Popover.Trigger>
  );
};
export const DEFAULT_CONTEXT_LABELS: ContextLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "上下文窗口",
  triggerAria: (pct, used) => `上下文窗口占用 ${pct}% · ${used}`,
  triggerStatusAria: (statusLabel) => `上下文窗口 · ${statusLabel}`,
  saved: (tokens) => `已释放 ${tokens}`,
  compact: "压缩上下文",
  compacting: "压缩中…",
  remaining: (tokens) => `剩余可用 ${tokens}`,
  statusHealthy: "预算健康",
  statusSuggestCompact: "建议压缩",
  statusNearLimit: "接近上限",
  segmentAria: (label, share, tokens) => `${label} ${share}% · ${tokens}`,
};

const compactFormatter = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatContextTokens = (tokens: number): string => compactFormatter.format(tokens);

const computeContextMetrics = (data: ContextData | undefined) => {
  const safeMax = Math.max(1, data?.maxTokens ?? 1);
  const segments = data?.segments ?? [];
  const used = segments.reduce((sum, seg) => sum + Math.max(0, seg.tokens), 0);
  const pct = data ? Math.min(100, Math.round((used / safeMax) * 100)) : 0;
  const remaining = data ? Math.max(0, safeMax - used) : 0;
  return { safeMax, segments, used, pct, remaining };
};
function nativeDivProps<TSource>(props: ContextProps<TSource>) {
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
    variant: _variant,
    size: _size,
    surface: _surface,
    showCost: _showCost,
    warnAt: _warnAt,
    criticalAt: _criticalAt,
    compacting: _compacting,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    focusedSegmentId: _focusedSegmentId,
    defaultFocusedSegmentId: _defaultFocusedSegmentId,
    onFocusedSegmentChange: _onFocusedSegmentChange,
    onSegmentSelect: _onSegmentSelect,
    onCompact: _onCompact,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useContextState(props: ContextBaseProps) {
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const [innerFocus, setInnerFocus] = useState<string | null>(
    props.defaultFocusedSegmentId ?? null,
  );
  const open = props.open !== undefined ? props.open : innerOpen;
  const focusedId = props.focusedSegmentId !== undefined ? props.focusedSegmentId : innerFocus;

  const setOpen = (next: boolean) => {
    if (props.open === undefined) setInnerOpen(next);
    props.onOpenChange?.(next);
  };

  const selectSegment = (seg: ContextSegment) => {
    const next = focusedId === seg.id ? null : seg.id;
    if (props.focusedSegmentId === undefined) setInnerFocus(next);
    props.onFocusedSegmentChange?.(next);
    props.onSegmentSelect?.(seg);
  };

  return { open, setOpen, focusedId, selectSegment };
}

function useContextView(props: ContextBaseProps): ContextView {
  const labels = useMemo(() => ({ ...DEFAULT_CONTEXT_LABELS, ...props.labels }), [props.labels]);
  return {
    labels,
    formatValue: props.formatValue ?? formatContextTokens,
    warnAt: props.warnAt ?? 80,
    criticalAt: props.criticalAt ?? 90,
  };
}

interface ContextPanelProps {
  props: ContextBaseProps;
  data: ContextData | undefined;
  status: DataStatus;
  metrics: ReturnType<typeof computeContextMetrics>;
  focusedId: string | null;
  view: ContextView;
  compact: boolean;
  onSelect: (seg: ContextSegment) => void;
}

const ContextPanel = ({
  props,
  data,
  status,
  metrics,
  focusedId,
  view,
  compact,
  onSelect,
}: ContextPanelProps): ReactNode => {
  const settled = status === "success";
  const onCompact = props.onCompact && data ? () => props.onCompact?.(data) : undefined;
  return (
    <div className={cn("flex flex-col gap-3 font-sans", compact ? "p-3" : "p-3.5")}>
      <ContextBreakdownHeader
        title={props.title ?? view.labels.title}
        settled={settled}
        data={data}
        used={metrics.used}
        maxTokens={metrics.safeMax}
        pct={metrics.pct}
        showCost={props.showCost ?? true}
        compacting={Boolean(props.compacting)}
        view={view}
        onCompact={props.onCompact ? (onCompact ?? (() => {})) : undefined}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={3}
      >
        <ContextBreakdownBody
          segments={metrics.segments}
          maxTokens={metrics.safeMax}
          remaining={metrics.remaining}
          pct={metrics.pct}
          focusedId={focusedId}
          view={view}
          onSelect={onSelect}
        />
      </DataState>
    </div>
  );
};

const ContextPopoverView = ({
  status,
  metrics,
  size,
  surface,
  view,
  open,
  onOpenChange,
  ariaLabel,
  panel,
}: {
  status: DataStatus;
  metrics: ReturnType<typeof computeContextMetrics>;
  size: ContextSize;
  surface: ContextSurface;
  view: ContextView;
  open: boolean;
  onOpenChange: (next: boolean) => void;
  ariaLabel?: string;
  panel: ReactNode;
}) => (
  <Popover.Root open={open} onOpenChange={onOpenChange}>
    <ContextPillTrigger
      status={status}
      pct={metrics.pct}
      used={metrics.used}
      size={size}
      surface={surface}
      view={view}
      ariaLabel={ariaLabel}
    />
    <Popover.Portal>
      <Popover.Positioner sideOffset={8} align="end" className="z-(--ui-z-popover) outline-none">
        <Popover.Popup data-slot="context-popover" className={CONTEXT_POPOVER_SURFACE}>
          {panel}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
);

function useContextModel<TSource>(props: ContextProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.segments.length === 0);
  const view = useContextView(props);
  const metrics = useMemo(() => computeContextMetrics(data), [data]);
  const state = useContextState(props);
  return {
    data,
    status,
    view,
    metrics,
    state,
    variant: props.variant ?? "pill",
    size: props.size ?? "md",
    surface: props.surface ?? "default",
  };
}

export function Context<TSource = ContextData>(props: ContextProps<TSource>) {
  const m = useContextModel(props);
  const panel = (
    <ContextPanel
      props={props}
      data={m.data}
      status={m.status}
      metrics={m.metrics}
      focusedId={m.state.focusedId}
      view={m.view}
      compact={m.size === "sm"}
      onSelect={m.state.selectSegment}
    />
  );

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={m.status === "loading" || undefined}
      data-slot="context"
      data-variant={m.variant}
      data-status={m.status}
      className={cn(
        m.variant === "inline" ? contextInlineVariants({ surface: m.surface }) : "inline-flex",
        props.className,
      )}
    >
      {m.variant === "inline" ? (
        panel
      ) : (
        <ContextPopoverView
          status={m.status}
          metrics={m.metrics}
          size={m.size}
          surface={m.surface}
          view={m.view}
          open={m.state.open}
          onOpenChange={m.state.setOpen}
          ariaLabel={props["aria-label"]}
          panel={panel}
        />
      )}
    </div>
  );
}

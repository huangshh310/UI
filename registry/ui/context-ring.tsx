// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ContextRing：上下文窗口用量的微型环形表盘。
 * 数据由使用者通过 data 提供（可经 adapter 转换），支持 loading / empty / error / success 状态、
 * 配速刻度、受控浮层展开与压缩回调。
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
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const contextRingToneVariants = cva("shrink-0 -rotate-90", {
  variants: {
    tone: {
      primary: "text-primary",
      warning: "text-warning",
      destructive: "text-destructive",
    },
  },
  defaultVariants: { tone: "primary" },
});

/** 前景弧的过渡：dashoffset 驱动、慢速 ease-out；reduced-motion 直接切换 */
export const CONTEXT_RING_ARC_CLASS =
  "transition-[stroke-dashoffset] duration-(--ui-duration-slow) ease-(--ui-ease-out) motion-reduce:transition-none";

/** 触发按钮：负外边距抵消内边距，保持行内布局紧凑 */
export const CONTEXT_RING_TRIGGER_CLASS =
  "-m-1 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full p-1 outline-none transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid";

/** 浮层表面：沿用 popover 组件的浮层质感，宽度按内容自适应 */
export const CONTEXT_RING_POPUP_CLASS =
  "w-max min-w-44 max-w-64 rounded-xl border border-solid border-border/80 bg-popover px-3 py-2.5 text-popover-foreground shadow-[0_12px_32px_-10px_rgba(0,0,0,0.16)] outline-none backdrop-blur-xl transition-[opacity,transform] duration-(--ui-duration-fast) ease-out data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-starting-style:scale-[0.98] data-starting-style:opacity-0 motion-reduce:transition-none dark:border-white/10 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.7)]";

/** 压缩操作按钮 */
export const CONTEXT_RING_COMPACT_CLASS =
  "mt-1.5 inline-flex h-7 w-full cursor-pointer items-center justify-center rounded-lg border border-solid border-border bg-card px-2.5 font-sans text-xs font-medium text-foreground shadow-xs transition-colors duration-(--ui-duration-fast) hover:border-foreground/20 hover:bg-accent/50 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid dark:border-white/10 dark:hover:border-white/20";
/** 用量水位语义色调 */
export type ContextRingTone = "primary" | "warning" | "destructive";

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口转换 */
export interface ContextRingData {
  /** 已用量（token 数） */
  used: number;
  /** 上下文窗口总量（token 数），省略时默认 200000 */
  max?: number;
  /** 配速刻度（0–1）：按时间均匀消耗时此刻应该的用量比例 */
  paceAt?: number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ContextRingLabels extends DataStateLabels {
  /** 明细浮层标题 */
  title: string;
  /** 压缩操作按钮文案 */
  compact: string;
  /** 空态触发器的可访问名称 */
  emptyAria: string;
  /** 加载态触发器的可访问名称 */
  loadingAria: string;
  /** 错误态触发器的可访问名称 */
  errorAria: string;
  /** 成功态触发器的可访问名称 */
  usageAria: (pct: number, usage: string) => string;
  /** 与配速持平时的提示文案 */
  paceEqual: (pacePct: number) => string;
  /** 超前配速时的提示文案 */
  paceAhead: (pacePct: number, points: number) => string;
  /** 落后配速时的提示文案 */
  paceBehind: (pacePct: number, points: number) => string;
}

export interface ContextRingBaseProps
  extends Omit<ComponentProps<"span">, "children" | "title">, DataStatusProps {
  /** 明细浮层标题，省略时取 labels.title */
  title?: ReactNode;
  /** 浮层中追加的自定义明细（如缓存详情、自动压缩目标、费用） */
  details?: ReactNode;
  /** SVG 尺寸（px），默认 16 */
  size?: number;
  /** 进入警示色调的用量比例（0–1），默认 0.75 */
  warnAt?: number;
  /** 进入危险色调的用量比例（0–1），默认 0.9 */
  criticalAt?: number;
  /** 受控明细浮层展开态 */
  open?: boolean;
  /** 非受控初始明细浮层展开态 */
  defaultOpen?: boolean;
  /** 明细浮层展开态变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 压缩操作回调；提供时浮层渲染压缩按钮，未提供时不渲染 */
  onCompact?: (data: ContextRingData) => void;
  /** 覆盖 token 数值格式化 */
  formatValue?: (tokens: number) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<ContextRingLabels>;
}

export type ContextRingProps<TSource = ContextRingData> = ContextRingBaseProps &
  DataSourceProps<ContextRingData, TSource>;
const DEFAULT_CONTEXT_RING_MAX = 200_000;

export const DEFAULT_CONTEXT_RING_LABELS: ContextRingLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无上下文用量",
  title: "上下文窗口",
  compact: "立即压缩",
  emptyAria: "上下文用量未知",
  loadingAria: "上下文用量加载中",
  errorAria: "上下文用量加载失败",
  usageAria: (pct, usage) => `上下文用量 ${pct}%（${usage}）`,
  paceEqual: (pacePct) => `配速参考 ${pacePct}% · 与配速持平`,
  paceAhead: (pacePct, points) => `配速参考 ${pacePct}% · 超前 ${points} 个百分点`,
  paceBehind: (pacePct, points) => `配速参考 ${pacePct}% · 落后 ${points} 个百分点`,
};

/** 比例 → 用量语义色调 */
const resolveContextRingTone = (
  ratio: number,
  warnAt = 0.75,
  criticalAt = 0.9,
): ContextRingTone => {
  if (ratio > criticalAt) return "destructive";
  if (ratio > warnAt) return "warning";
  return "primary";
};

/** 默认 token 数值格式：千位以下取整数，其余按 K 缩写一位小数 */
export const formatRingTokens = (value: number): string =>
  value < 1000 ? `${Math.round(value)}` : `${(value / 1000).toFixed(1)}K`;

/** 配速提示：用量比例与配速刻度的差值，换算成百分点的超前/落后描述 */
const formatPaceHint = (
  ratio: number,
  paceAt: number,
  labels: Pick<ContextRingLabels, "paceEqual" | "paceAhead" | "paceBehind">,
): string => {
  const pacePct = Math.round(paceAt * 100);
  const delta = ratio - paceAt;
  const points = Math.round(Math.abs(delta) * 100);
  if (points === 0) return labels.paceEqual(pacePct);
  return delta > 0 ? labels.paceAhead(pacePct, points) : labels.paceBehind(pacePct, points);
};

interface ContextRingMetrics {
  ratio: number;
  pct: number;
  tone: ContextRingTone;
  usage: string;
  paceAt?: number;
}

const computeRingMetrics = (
  data: ContextRingData | undefined,
  format: (tokens: number) => string,
  warnAt: number,
  criticalAt: number,
): ContextRingMetrics => {
  if (!data) {
    return { ratio: 0, pct: 0, tone: "primary", usage: "" };
  }
  const safeMax = Math.max(1, data.max ?? DEFAULT_CONTEXT_RING_MAX);
  const ratio = Math.max(0, data.used) / safeMax;
  return {
    ratio,
    pct: Math.round(ratio * 100),
    tone: resolveContextRingTone(ratio, warnAt, criticalAt),
    usage: `${format(data.used)} / ${format(safeMax)}`,
    paceAt: data.paceAt,
  };
};

const resolveTriggerAriaLabel = (
  status: DataStatus,
  metrics: ContextRingMetrics,
  labels: ContextRingLabels,
): string => {
  if (status === "loading") return labels.loadingAria;
  if (status === "error") return labels.errorAria;
  if (status === "empty") return labels.emptyAria;
  return labels.usageAria(metrics.pct, metrics.usage);
};
const VIEW_SIZE = 16;
const CENTER = VIEW_SIZE / 2;
const STROKE = 2.2;
const RADIUS = 6.4;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/** 坐标取整到小数点后三位，避免 SSR 与客户端浮点序列化差异引发水合不匹配 */
const round3 = (value: number): number => Math.round(value * 1000) / 1000;

const RingPaceTick = ({ paceAt }: { paceAt: number }) => {
  const angle = Math.min(1, Math.max(0, paceAt)) * 2 * Math.PI;
  const inner = RADIUS - 1.6;
  const outer = RADIUS + 1.6;
  return (
    <line
      data-slot="context-ring-pace"
      x1={round3(CENTER + inner * Math.cos(angle))}
      y1={round3(CENTER + inner * Math.sin(angle))}
      x2={round3(CENTER + outer * Math.cos(angle))}
      y2={round3(CENTER + outer * Math.sin(angle))}
      strokeWidth={1.25}
      strokeLinecap="round"
      className="stroke-foreground opacity-60"
    />
  );
};

interface RingSvgProps {
  ratio: number;
  size: number;
  status: DataStatus;
  tone: ContextRingTone;
  paceAt?: number;
}

const RingSvg = ({ ratio, size, status, tone, paceAt }: RingSvgProps) => {
  const settled = status === "success";
  const clamped = settled ? Math.min(1, Math.max(0, ratio)) : 0;
  const trackTone =
    status === "error"
      ? "stroke-destructive/65"
      : status === "loading"
        ? "stroke-muted-foreground/35 motion-safe:animate-pulse"
        : "stroke-border dark:stroke-white/14";

  return (
    <svg
      aria-hidden="true"
      data-slot="context-ring-svg"
      width={size}
      height={size}
      viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
      className={cn(contextRingToneVariants({ tone: status === "error" ? "destructive" : tone }))}
      data-tone={status === "error" ? "destructive" : tone}
    >
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RADIUS}
        fill="none"
        strokeWidth={STROKE}
        className={trackTone}
      />
      {clamped > 0 && (
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - clamped)}
          className={CONTEXT_RING_ARC_CLASS}
        />
      )}
      {settled && paceAt !== undefined && <RingPaceTick paceAt={paceAt} />}
    </svg>
  );
};
function nativeSpanProps<TSource>(props: ContextRingProps<TSource>) {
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
    details: _details,
    size: _size,
    warnAt: _warnAt,
    criticalAt: _criticalAt,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    onCompact: _onCompact,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    "aria-label": _ariaLabel,
    ...rest
  } = props;
  return rest;
}

function useRingOpenState(
  props: Pick<ContextRingBaseProps, "open" | "defaultOpen" | "onOpenChange">,
) {
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const open = props.open !== undefined ? props.open : innerOpen;
  const setOpen = (next: boolean) => {
    if (props.open === undefined) setInnerOpen(next);
    props.onOpenChange?.(next);
  };
  return { open, setOpen };
}

interface RingSuccessBodyProps {
  data: ContextRingData;
  metrics: ContextRingMetrics;
  labels: ContextRingLabels;
  details?: ReactNode;
  onCompact?: (data: ContextRingData) => void;
  onClose: () => void;
}

const RingSuccessBody = ({
  data,
  metrics,
  labels,
  details,
  onCompact,
  onClose,
}: RingSuccessBodyProps) => (
  <div data-slot="context-ring-metrics" className="flex flex-col gap-0.5">
    <div className="flex items-baseline gap-1.5">
      <span className="text-sm font-semibold text-foreground tabular-nums">{metrics.pct}%</span>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">{metrics.usage}</span>
    </div>
    {metrics.paceAt !== undefined && (
      <span className="text-xs leading-snug text-muted-foreground">
        {formatPaceHint(metrics.ratio, metrics.paceAt, labels)}
      </span>
    )}
    {details}
    {onCompact && (
      <button
        type="button"
        data-slot="context-ring-compact"
        className={CONTEXT_RING_COMPACT_CLASS}
        onClick={() => {
          onClose();
          onCompact(data);
        }}
      >
        {labels.compact}
      </button>
    )}
  </div>
);

interface RingDetailPopupProps {
  props: ContextRingBaseProps;
  data: ContextRingData | undefined;
  status: DataStatus;
  metrics: ContextRingMetrics;
  labels: ContextRingLabels;
  onClose: () => void;
}

const RingDetailPopup = ({
  props,
  data,
  status,
  metrics,
  labels,
  onClose,
}: RingDetailPopupProps) => (
  <Popover.Portal>
    <Popover.Positioner
      side="top"
      align="end"
      sideOffset={6}
      className="z-(--ui-z-popover) outline-none"
    >
      <Popover.Popup data-slot="context-ring-popover" className={CONTEXT_RING_POPUP_CLASS}>
        <div className="flex flex-col gap-1.5">
          <span
            data-slot="context-ring-title"
            className="text-xs font-medium text-muted-foreground"
          >
            {props.title ?? labels.title}
          </span>
          <DataState
            status={status}
            error={props.error}
            onRetry={props.onRetry}
            loadingState={props.loadingState}
            emptyState={props.emptyState}
            errorState={props.errorState}
            labels={labels}
            skeletonRows={2}
            className="min-h-14 py-2 text-xs"
          >
            {data && (
              <RingSuccessBody
                data={data}
                metrics={metrics}
                labels={labels}
                details={props.details}
                onCompact={props.onCompact}
                onClose={onClose}
              />
            )}
          </DataState>
        </div>
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
);

function useContextRingModel<TSource>(props: ContextRingProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const labels = useMemo(
    () => ({ ...DEFAULT_CONTEXT_RING_LABELS, ...props.labels }),
    [props.labels],
  );
  const format = props.formatValue ?? formatRingTokens;
  const metrics = useMemo(
    () => computeRingMetrics(data, format, props.warnAt ?? 0.75, props.criticalAt ?? 0.9),
    [data, format, props.warnAt, props.criticalAt],
  );
  const { open, setOpen } = useRingOpenState(props);
  const triggerAria = props["aria-label"] ?? resolveTriggerAriaLabel(status, metrics, labels);
  return { data, status, labels, metrics, open, setOpen, triggerAria };
}

export function ContextRing<TSource = ContextRingData>(props: ContextRingProps<TSource>) {
  const m = useContextRingModel(props);

  return (
    <span
      {...nativeSpanProps(props)}
      data-slot="context-ring"
      data-status={m.status}
      aria-busy={m.status === "loading" || undefined}
      className={cn("inline-flex shrink-0 align-middle", props.className)}
    >
      <Popover.Root open={m.open} onOpenChange={m.setOpen}>
        <Popover.Trigger
          data-slot="context-ring-trigger"
          aria-label={m.triggerAria}
          openOnHover
          delay={150}
          closeDelay={100}
          className={CONTEXT_RING_TRIGGER_CLASS}
        >
          <RingSvg
            ratio={m.metrics.ratio}
            size={props.size ?? 16}
            status={m.status}
            tone={m.metrics.tone}
            paceAt={m.metrics.paceAt}
          />
        </Popover.Trigger>
        <RingDetailPopup
          props={props}
          data={m.data}
          status={m.status}
          metrics={m.metrics}
          labels={m.labels}
          onClose={() => m.setOpen(false)}
        />
      </Popover.Root>
    </span>
  );
}

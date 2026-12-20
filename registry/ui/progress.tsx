// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Progress as BaseProgress } from "@base-ui/react/progress";
import { type CSSProperties } from "react";

export const PROGRESS_TONE_CLASS: Record<ProgressTone, string> = {
  default: "bg-primary",
  primary: "bg-primary",
  signal: "bg-signal",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
};

export const PROGRESS_SIZE_CLASS: Record<ProgressSize, string> = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-3.5",
};

export const PROGRESS_INDETERMINATE_CLASS =
  "relative w-2/5 overflow-hidden animate-pulse motion-reduce:animate-none after:pointer-events-none after:absolute after:inset-0 after:bg-gradient-to-r after:from-transparent after:via-white/35 after:to-transparent";

/** 默认文案，可经 labels 覆盖 */
export const DEFAULT_PROGRESS_LABELS: ProgressLabels = {
  progress: "进度",
};
export type ProgressTone = "default" | "primary" | "signal" | "success" | "warning" | "destructive";

export type ProgressSize = "sm" | "md" | "lg";

/** 组件内部生成的文案 */
export interface ProgressLabels {
  /** 未提供 label 时进度条的默认可访问名称 */
  progress: string;
}

export interface ProgressProps {
  /** 当前进度值；传 null 或配合 indeterminate 表示不确定加载状态 */
  value?: number | null;
  /** 最大值，默认 100 */
  max?: number;
  /** 顶部左侧标签 */
  label?: string;
  /** 是否在右侧展示等宽百分比读数 */
  showValue?: boolean;
  /** 是否强制切换为不确定流光加载态 */
  indeterminate?: boolean;
  /** 指示条色调 */
  tone?: ProgressTone;
  /** 轨道高度 */
  size?: ProgressSize;
  /** 自定义容器类名 */
  className?: string;
  /** 透传到根节点的内联样式 */
  style?: CSSProperties;
  /** 覆盖百分比读数格式，入参为 0~100 的整数百分比 */
  formatValue?: (percent: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ProgressLabels>;
}
const resolveProgress = (props: ProgressProps) => {
  const max = typeof props.max === "number" && props.max > 0 ? props.max : 100;
  const isIndeterminate =
    Boolean(props.indeterminate) || props.value === null || props.value === undefined;
  if (isIndeterminate) return { max, isIndeterminate: true, clamped: null, pct: null };
  const rawValue = Number.isFinite(props.value) ? (props.value as number) : 0;
  const clamped = Math.min(Math.max(rawValue, 0), max);
  const pct = props.showValue ? Math.round((clamped / max) * 100) : null;
  return { max, isIndeterminate: false, clamped, pct };
};

const ProgressHeader = ({
  label,
  pct,
  formatValue,
}: {
  label?: string;
  pct: number | null;
  formatValue: (percent: number) => string;
}) => {
  if (!label && pct === null) return null;
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      {label ? (
        <BaseProgress.Label className="font-medium text-foreground">{label}</BaseProgress.Label>
      ) : (
        <span />
      )}
      {pct !== null && (
        <span data-slot="progress-value" className="font-mono text-muted-foreground tabular-nums">
          {formatValue(pct)}
        </span>
      )}
    </div>
  );
};

export const Progress = (props: ProgressProps) => {
  const tone = props.tone ?? "signal";
  const size = props.size ?? "sm";
  const { max, isIndeterminate, clamped, pct } = resolveProgress(props);

  return (
    <BaseProgress.Root
      value={clamped}
      max={max}
      aria-label={
        props.label ? undefined : (props.labels?.progress ?? DEFAULT_PROGRESS_LABELS.progress)
      }
      data-slot="progress"
      data-tone={tone}
      data-size={size}
      data-indeterminate={isIndeterminate ? "true" : undefined}
      className={cn("flex w-full flex-col gap-1.5", props.className)}
      style={props.style}
    >
      <ProgressHeader
        label={props.label}
        pct={pct}
        formatValue={props.formatValue ?? ((percent) => `${percent}%`)}
      />
      <BaseProgress.Track
        data-slot="progress-track"
        className={cn(
          "relative w-full overflow-hidden rounded-full bg-foreground/[0.08] shadow-[inset_0_1px_1px_rgba(0,0,0,0.06)] dark:bg-foreground/[0.12] dark:shadow-[inset_0_1px_1px_rgba(0,0,0,0.28)]",
          PROGRESS_SIZE_CLASS[size],
        )}
      >
        <BaseProgress.Indicator
          data-slot="progress-indicator"
          className={cn(
            "h-full rounded-full transition-[width] duration-(--ui-duration-normal) ease-(--ui-ease-out) motion-reduce:transition-none",
            PROGRESS_TONE_CLASS[tone],
            isIndeterminate && PROGRESS_INDETERMINATE_CLASS,
          )}
        />
      </BaseProgress.Track>
    </BaseProgress.Root>
  );
};

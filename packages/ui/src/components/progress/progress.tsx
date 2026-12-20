"use client";

import { Progress as BaseProgress } from "@base-ui/react/progress";
import { cn } from "@matt-ui/utils";
import type { ProgressProps } from "./progress.types.js";
import {
  DEFAULT_PROGRESS_LABELS,
  PROGRESS_INDETERMINATE_CLASS,
  PROGRESS_SIZE_CLASS,
  PROGRESS_TONE_CLASS,
} from "./progress.variants.js";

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

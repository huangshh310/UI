"use client";

/**
 * AiDiffReview 顶部文件头与底部操作栏部件。
 */
import { cn } from "@matt-ui/utils";
import { Check, FileDiff, RotateCcw, X } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../button/index.js";
import type { AiDiffReviewLabels } from "./ai-diff-review.types.js";

const FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export interface DiffHeaderStats {
  adds: number;
  removes: number;
  allSelected: boolean;
  disabled: boolean;
  onToggleAll: () => void;
}

export interface DiffHeaderProps {
  titleId: string;
  fileName: ReactNode;
  summary?: string;
  language?: string;
  obsidian: boolean;
  stats?: DiffHeaderStats;
  formatValue: (value: number) => string;
  labels: AiDiffReviewLabels;
}

const DiffStats = ({
  stats,
  obsidian,
  formatValue,
  labels,
}: {
  stats: DiffHeaderStats;
  obsidian: boolean;
  formatValue: (value: number) => string;
  labels: AiDiffReviewLabels;
}) => (
  <div className="flex items-center gap-2">
    <span
      className={cn(
        "font-mono text-[11px] font-medium tabular-nums",
        obsidian ? "text-emerald-400" : "text-success",
      )}
    >
      +{formatValue(stats.adds)}
    </span>
    <span
      className={cn(
        "font-mono text-[11px] font-medium tabular-nums",
        obsidian ? "text-rose-400" : "text-rose-700 dark:text-rose-400",
      )}
    >
      -{formatValue(stats.removes)}
    </span>
    <button
      type="button"
      disabled={stats.disabled}
      onClick={stats.onToggleAll}
      className={cn(
        "inline-flex h-7 cursor-pointer items-center rounded-md border-0 px-2 font-sans text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        FOCUS_RING,
        obsidian
          ? "bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
          : "bg-secondary text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      {stats.allSelected ? labels.deselectAll : labels.selectAll}
    </button>
  </div>
);

export const DiffHeader = (p: DiffHeaderProps) => {
  const muted = p.obsidian ? "text-zinc-400" : "text-muted-foreground";
  return (
    <div
      data-slot="diff-header"
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 px-4 py-3",
        p.obsidian ? "bg-zinc-900/60" : "bg-card",
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        <FileDiff aria-hidden="true" className={cn("size-3.5 shrink-0", muted)} />
        <div className="flex min-w-0 flex-col">
          <div className="flex min-w-0 items-center gap-2">
            <h2 id={p.titleId} className="m-0 truncate font-mono text-xs font-semibold">
              {p.fileName}
            </h2>
            {p.language && (
              <span className={cn("shrink-0 font-mono text-[11px] uppercase tabular-nums", muted)}>
                {p.language}
              </span>
            )}
          </div>
          {p.summary && <span className={cn("truncate text-[11px]", muted)}>{p.summary}</span>}
        </div>
      </div>
      {p.stats && (
        <DiffStats
          stats={p.stats}
          obsidian={p.obsidian}
          formatValue={p.formatValue}
          labels={p.labels}
        />
      )}
    </div>
  );
};

export interface DiffFooterProps {
  applied: boolean;
  selectedCount: number;
  totalCount: number;
  disabled: boolean;
  obsidian: boolean;
  formatValue: (value: number) => string;
  labels: AiDiffReviewLabels;
  onReset?: () => void;
  onRejectAll?: () => void;
  onApply?: () => void;
}

const AppliedResetAction = ({
  obsidian,
  disabled,
  label,
  onReset,
}: {
  obsidian: boolean;
  disabled: boolean;
  label: string;
  onReset: () => void;
}) => (
  <Button
    size="sm"
    variant="ghost"
    className={cn("h-8 rounded-lg", obsidian && "text-zinc-200 hover:bg-zinc-800")}
    disabled={disabled}
    onClick={onReset}
  >
    <RotateCcw className="size-3.5" />
    <span>{label}</span>
  </Button>
);

const ReviewActionButtons = (p: Omit<DiffFooterProps, "totalCount" | "applied" | "onReset">) => (
  <div className="flex items-center gap-2">
    {p.onRejectAll && (
      <Button
        size="sm"
        variant="outline"
        className={cn(
          "h-8 rounded-lg",
          p.obsidian && "border-zinc-700 bg-zinc-900 text-zinc-100 hover:bg-zinc-800",
        )}
        disabled={p.disabled}
        onClick={p.onRejectAll}
      >
        <X className="size-3.5" />
        <span>{p.labels.rejectAll}</span>
      </Button>
    )}
    {p.onApply && (
      <Button
        size="sm"
        variant="primary"
        className={cn(
          "h-8 rounded-lg",
          p.obsidian
            ? "bg-zinc-100 text-zinc-950 hover:bg-zinc-200"
            : "bg-foreground text-background hover:bg-foreground/90",
        )}
        disabled={p.disabled || p.selectedCount === 0}
        onClick={p.onApply}
      >
        <Check className="size-3.5" />
        <span>{p.labels.apply(p.formatValue(p.selectedCount))}</span>
      </Button>
    )}
  </div>
);

const DiffFooterActions = (p: Omit<DiffFooterProps, "totalCount">) => {
  if (p.applied) {
    return p.onReset ? (
      <AppliedResetAction
        obsidian={p.obsidian}
        disabled={p.disabled}
        label={p.labels.reset}
        onReset={p.onReset}
      />
    ) : null;
  }
  if (!p.onRejectAll && !p.onApply) return null;
  return <ReviewActionButtons {...p} />;
};

export const DiffFooter = (p: DiffFooterProps) => (
  <div
    data-slot="diff-footer"
    className={cn(
      "flex flex-wrap items-center justify-between gap-2 px-4 py-3",
      p.obsidian ? "bg-zinc-900/60" : "bg-card",
    )}
  >
    <span
      className={cn(
        "font-mono text-[11px] tabular-nums",
        p.obsidian ? "text-zinc-400" : "text-muted-foreground",
      )}
    >
      {p.applied
        ? p.labels.appliedStatus
        : p.labels.selectedCount(p.formatValue(p.selectedCount), p.formatValue(p.totalCount))}
    </span>
    <DiffFooterActions
      applied={p.applied}
      selectedCount={p.selectedCount}
      disabled={p.disabled}
      obsidian={p.obsidian}
      formatValue={p.formatValue}
      labels={p.labels}
      onReset={p.onReset}
      onRejectAll={p.onRejectAll}
      onApply={p.onApply}
    />
  </div>
);

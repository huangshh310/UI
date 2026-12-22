"use client";

/**
 * AiDiffReview 代码差异行与可滚动视口部件。
 */
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import type { AiDiffLine, AiDiffReviewLabels, AiDiffReviewTheme } from "./ai-diff-review.types.js";
import { DIFF_MARKER_STYLE, DIFF_ROW_STYLE } from "./ai-diff-review.variants.js";

const DiffCheckbox = ({
  ariaLabel,
  checked,
  disabled,
  obsidian,
  onToggle,
}: {
  ariaLabel: string;
  checked: boolean;
  disabled: boolean;
  obsidian: boolean;
  onToggle: () => void;
}) => {
  const checkedCls = obsidian
    ? "border-zinc-100 bg-zinc-100 text-zinc-950"
    : "border-foreground bg-foreground text-background";
  const idleCls = obsidian
    ? "border-zinc-600 bg-transparent text-transparent"
    : "border-border bg-card text-transparent dark:border-white/20";
  return (
    <label
      className={cn(
        "relative inline-flex size-3.5 shrink-0 items-center justify-center",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
      )}
    >
      <input
        type="checkbox"
        aria-label={ariaLabel}
        checked={checked}
        disabled={disabled}
        onChange={onToggle}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-3.5 items-center justify-center rounded-[4px] border border-solid transition-colors peer-focus-visible:border-ring peer-focus-visible:ring-1 peer-focus-visible:ring-ring peer-focus-visible:ring-inset",
          checked ? checkedCls : idleCls,
        )}
      >
        <Check className="size-2.5 stroke-[2.5]" />
      </span>
    </label>
  );
};

interface RowProps {
  line: AiDiffLine;
  theme: AiDiffReviewTheme;
  compact: boolean;
  checked: boolean;
  disabled: boolean;
  formatValue: (value: number) => string;
  labels: AiDiffReviewLabels;
  onToggle: () => void;
}

const linePrefix = (type: AiDiffLine["type"]) =>
  type === "add" ? "+" : type === "remove" ? "-" : " ";

const DiffRow = (p: RowProps) => {
  const { line, theme, compact, checked, disabled, formatValue, labels, onToggle } = p;
  const isChange = line.type !== "context";
  const obsidian = theme === "obsidian";
  const uncheckedStyle = obsidian
    ? "border-l-transparent bg-transparent text-zinc-500 opacity-55"
    : "border-l-transparent bg-transparent text-muted-foreground opacity-55";
  const numCls = obsidian ? "text-zinc-400" : "text-muted-foreground";

  return (
    <div
      data-slot="diff-row"
      data-line-type={line.type}
      className={cn(
        "flex items-center gap-2.5 font-mono text-xs leading-relaxed",
        compact ? "px-3 py-1" : "px-3.5 py-1.5",
        DIFF_ROW_STYLE[theme][line.type],
        isChange && !checked && uncheckedStyle,
      )}
    >
      {isChange ? (
        <DiffCheckbox
          ariaLabel={labels.acceptLine(line.lineNumber)}
          checked={checked}
          disabled={disabled}
          obsidian={obsidian}
          onToggle={onToggle}
        />
      ) : (
        <span className="size-3.5 shrink-0" />
      )}
      <span className={cn("w-6 shrink-0 select-none text-right text-[11px] tabular-nums", numCls)}>
        {formatValue(line.lineNumber)}
      </span>
      <span
        className={cn(
          "w-3 shrink-0 select-none font-semibold",
          DIFF_MARKER_STYLE[theme][line.type],
        )}
      >
        {linePrefix(line.type)}
      </span>
      <code className="whitespace-pre pr-4">{line.content}</code>
    </div>
  );
};

export const DiffViewport = ({
  lines,
  theme,
  compact,
  disabled,
  selected,
  formatValue,
  labels,
  onToggleLine,
}: {
  lines: readonly AiDiffLine[];
  theme: AiDiffReviewTheme;
  compact: boolean;
  disabled: boolean;
  selected: string[];
  formatValue: (value: number) => string;
  labels: AiDiffReviewLabels;
  onToggleLine: (id: string) => void;
}) => (
  <div
    data-slot="diff-viewport"
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG scrollable-region-focusable 要求横向滚动代码区支持键盘聚焦
    tabIndex={0}
    className={cn(
      "overflow-x-auto py-1.5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
      theme === "obsidian" ? "bg-zinc-950" : "bg-muted/50 text-foreground dark:bg-white/[0.04]",
    )}
  >
    <div className="min-w-max">
      {lines.map((line) => (
        <DiffRow
          key={line.id}
          line={line}
          theme={theme}
          compact={compact}
          disabled={disabled}
          checked={selected.includes(line.id)}
          formatValue={formatValue}
          labels={labels}
          onToggle={() => onToggleLine(line.id)}
        />
      ))}
    </div>
  </div>
);

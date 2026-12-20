// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiDiffReview：智能代码与配置变更行级审阅卡片。
 * 数据由使用者提供（data，可经 adapter 转换），支持加载 / 空 / 错误状态、受控行级勾选与显式动作回调。
 */

import { Button } from "@/components/ui/button";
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
import { cva } from "class-variance-authority";
import { Check, FileDiff, RotateCcw, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useId, useMemo, useState } from "react";

export const diffReviewShellVariants = cva(
  "w-full overflow-hidden rounded-[22px] border border-solid",
  {
    variants: {
      theme: {
        adaptive:
          "border-border/85 bg-card text-card-foreground shadow-[0_14px_36px_-18px_rgba(15,23,42,0.16),0_1px_3px_rgba(15,23,42,0.04)] dark:border-white/10",
        obsidian:
          "[color-scheme:dark] border-white/12 bg-zinc-950 text-zinc-100 shadow-[0_22px_54px_-22px_rgba(0,0,0,0.85)]",
      },
    },
    defaultVariants: {
      theme: "adaptive",
    },
  },
);

export const DEFAULT_AI_DIFF_REVIEW_LABELS: AiDiffReviewLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无待审阅变更",
  title: "变更审阅",
  selectAll: "全选",
  deselectAll: "全不选",
  acceptLine: (lineNumber) => `采纳第 ${lineNumber} 行变更`,
  selectedCount: (selected, total) => `已勾选 ${selected} / ${total} 处变更`,
  appliedStatus: "已应用变更",
  apply: (count) => `应用 ${count} 处变更`,
  rejectAll: "放弃",
  reset: "重新审阅",
};

export const DIFF_ROW_STYLE: Record<AiDiffReviewTheme, Record<AiDiffLineType, string>> = {
  obsidian: {
    add: "border-l-2 border-l-emerald-500/80 bg-emerald-500/12 text-emerald-100",
    remove: "border-l-2 border-l-rose-500/80 bg-rose-500/12 text-rose-100",
    context: "border-l-2 border-l-transparent bg-transparent text-zinc-300",
  },
  adaptive: {
    add: "border-l-2 border-l-emerald-500/75 bg-emerald-500/[0.08] text-foreground dark:bg-emerald-500/12",
    remove:
      "border-l-2 border-l-rose-500/75 bg-rose-500/[0.08] text-foreground dark:bg-rose-500/12",
    context: "border-l-2 border-l-transparent bg-transparent text-muted-foreground",
  },
};

export const DIFF_MARKER_STYLE: Record<AiDiffReviewTheme, Record<AiDiffLineType, string>> = {
  obsidian: {
    add: "text-emerald-400",
    remove: "text-rose-400",
    context: "text-zinc-400",
  },
  adaptive: {
    add: "text-emerald-700 dark:text-emerald-400",
    remove: "text-rose-700 dark:text-rose-400",
    context: "text-muted-foreground",
  },
};
export type AiDiffLineType = "context" | "remove" | "add";
export type AiDiffReviewTheme = "obsidian" | "adaptive";

/** 单行差异条目 */
export interface AiDiffLine {
  id: string;
  lineNumber: number;
  type: AiDiffLineType;
  content: string;
}

/** 组件数据模型：文件信息与差异行列表 */
export interface AiDiffReviewData {
  /** 目标文件路径 */
  fileName: string;
  /** 可选变更意图摘要 */
  summary?: string;
  /** 可选语言标识角标（如 "css" / "json" / "tsx"） */
  language?: string;
  /** Diff 行列表 */
  lines: readonly AiDiffLine[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiDiffReviewLabels extends DataStateLabels {
  /** 无文件名时的默认标题 */
  title: string;
  /** 全选按钮文案 */
  selectAll: string;
  /** 全不选按钮文案 */
  deselectAll: string;
  /** 行复选框的无障碍名称 */
  acceptLine: (lineNumber: number) => string;
  /** 底部已勾选计数文案 */
  selectedCount: (selected: string, total: string) => string;
  /** 已应用状态提示文案 */
  appliedStatus: string;
  /** 应用按钮文案 */
  apply: (count: string) => string;
  /** 放弃全部变更按钮文案 */
  rejectAll: string;
  /** 重置审阅按钮文案 */
  reset: string;
}

export interface AiDiffReviewBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 非成功态或 data 缺失时显示在顶部的标题 */
  title?: ReactNode;
  /** 代码差异视口主题：自适应模式（adaptive）或曜石暗色舞台（obsidian） */
  theme?: AiDiffReviewTheme;
  /** 紧凑行距模式 */
  compact?: boolean;
  /** 禁用交互（例如流式生成或提交中） */
  disabled?: boolean;
  /** 是否处于已应用状态（由外部状态控制，组件不自行模拟成功） */
  applied?: boolean;
  /** 受控的已勾选变更行 ID 列表 */
  selectedIds?: string[];
  /** 非受控的初始已勾选变更行 ID 列表；省略时默认勾选全部变更行 */
  defaultSelectedIds?: string[];
  /** 勾选变更行集合变化时触发 */
  onSelectedIdsChange?: (ids: string[]) => void;
  /** 应用选中变更回调；未提供时不渲染应用按钮 */
  onApply?: (acceptedLineIds: string[]) => void;
  /** 全部放弃变更回调；未提供时不渲染放弃按钮 */
  onRejectAll?: () => void;
  /** 已应用态的重新审阅回调；仅在 applied 为 true 且提供时渲染重置按钮 */
  onReset?: () => void;
  /** 覆盖增删行数、勾选计数与行号的数字格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiDiffReviewLabels>;
}

export type AiDiffReviewProps<TSource = AiDiffReviewData> = AiDiffReviewBaseProps &
  DataSourceProps<AiDiffReviewData, TSource>;
const FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

interface DiffHeaderStats {
  adds: number;
  removes: number;
  allSelected: boolean;
  disabled: boolean;
  onToggleAll: () => void;
}

interface DiffHeaderProps {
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
        obsidian ? "text-emerald-400" : "text-emerald-700 dark:text-emerald-400",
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

const DiffHeader = (p: DiffHeaderProps) => {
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

interface DiffFooterProps {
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

const DiffFooter = (p: DiffFooterProps) => (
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

const DiffViewport = ({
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
      "overflow-x-auto py-1.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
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
const defaultFormatNumber = (value: number): string =>
  new Intl.NumberFormat(undefined).format(value);

function nativeDivProps<TSource>(props: AiDiffReviewProps<TSource>) {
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
    theme: _theme,
    compact: _compact,
    disabled: _disabled,
    applied: _applied,
    selectedIds: _selectedIds,
    defaultSelectedIds: _defaultSelectedIds,
    onSelectedIdsChange: _onSelectedIdsChange,
    onApply: _onApply,
    onRejectAll: _onRejectAll,
    onReset: _onReset,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface SelectionOptions {
  lines: readonly AiDiffLine[];
  disabled: boolean;
  selectedIds?: string[];
  defaultSelectedIds?: string[];
  onSelectedIdsChange?: (ids: string[]) => void;
  onApply?: (ids: string[]) => void;
  onRejectAll?: () => void;
}

function useDiffSelection({
  lines,
  disabled,
  selectedIds,
  defaultSelectedIds,
  onSelectedIdsChange,
  onApply,
  onRejectAll,
}: SelectionOptions) {
  const changeIds = useMemo(
    () => lines.filter((line) => line.type !== "context").map((line) => line.id),
    [lines],
  );
  const [innerDeselected, setInnerDeselected] = useState<string[]>(() =>
    defaultSelectedIds ? changeIds.filter((id) => !defaultSelectedIds.includes(id)) : [],
  );
  const isControlled = selectedIds !== undefined;
  const selected = isControlled
    ? changeIds.filter((id) => selectedIds.includes(id))
    : changeIds.filter((id) => !innerDeselected.includes(id));

  const commit = (nextSelected: string[]) => {
    if (!isControlled) setInnerDeselected(changeIds.filter((id) => !nextSelected.includes(id)));
    onSelectedIdsChange?.(nextSelected);
  };
  const toggleLine = (id: string) => {
    if (disabled) return;
    const next = selected.includes(id)
      ? selected.filter((item) => item !== id)
      : changeIds.filter((item) => selected.includes(item) || item === id);
    commit(next);
  };
  const toggleAll = () => {
    if (!disabled) commit(selected.length === changeIds.length ? [] : [...changeIds]);
  };
  const rejectAll = () => {
    if (disabled) return;
    commit([]);
    onRejectAll?.();
  };
  const apply = () => {
    if (!disabled && selected.length > 0) onApply?.(selected);
  };
  return { changeIds, selected, toggleLine, toggleAll, rejectAll, apply };
}

const countDiffLines = (lines?: readonly AiDiffLine[]) => ({
  adds: lines ? lines.filter((line) => line.type === "add").length : 0,
  removes: lines ? lines.filter((line) => line.type === "remove").length : 0,
});

const buildHeaderStats = (
  settled: AiDiffReviewData | undefined,
  counts: { adds: number; removes: number },
  selection: ReturnType<typeof useDiffSelection>,
  disabled: boolean,
) =>
  settled
    ? {
        ...counts,
        allSelected: selection.selected.length === selection.changeIds.length,
        disabled,
        onToggleAll: selection.toggleAll,
      }
    : undefined;

const resolveFileName = (
  settled: AiDiffReviewData | undefined,
  title: AiDiffReviewProps["title"],
  fallback: string,
) => settled?.fileName ?? title ?? fallback;

function useDiffReviewModel<TSource>(props: AiDiffReviewProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data?.lines.length);
  const settled = status === "success" ? data : undefined;
  const theme = props.theme ?? "adaptive";
  const disabled = Boolean(props.disabled);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_DIFF_REVIEW_LABELS, ...props.labels }),
    [props.labels],
  );
  const lines = settled?.lines ?? [];
  const selection = useDiffSelection({
    lines,
    disabled,
    selectedIds: props.selectedIds,
    defaultSelectedIds: props.defaultSelectedIds,
    onSelectedIdsChange: props.onSelectedIdsChange,
    onApply: props.onApply,
    onRejectAll: props.onRejectAll,
  });
  const counts = useMemo(() => countDiffLines(settled?.lines), [settled?.lines]);
  return {
    status,
    settled,
    theme,
    obsidian: theme === "obsidian",
    disabled,
    applied: Boolean(props.applied),
    labels,
    formatValue: props.formatValue ?? defaultFormatNumber,
    selection,
    headerStats: buildHeaderStats(settled, counts, selection, disabled),
    fileName: resolveFileName(settled, props.title, labels.title),
  };
}

function DiffReviewBody({
  model,
  compact,
  onReset,
  hasReject,
  hasApply,
}: {
  model: ReturnType<typeof useDiffReviewModel>;
  compact: boolean;
  onReset?: () => void;
  hasReject: boolean;
  hasApply: boolean;
}) {
  if (!model.settled) return null;
  return (
    <>
      <DiffViewport
        lines={model.settled.lines}
        theme={model.theme}
        compact={compact}
        disabled={model.disabled}
        selected={model.selection.selected}
        formatValue={model.formatValue}
        labels={model.labels}
        onToggleLine={model.selection.toggleLine}
      />
      <DiffFooter
        applied={model.applied}
        selectedCount={model.selection.selected.length}
        totalCount={model.selection.changeIds.length}
        disabled={model.disabled}
        obsidian={model.obsidian}
        formatValue={model.formatValue}
        labels={model.labels}
        onReset={onReset}
        onRejectAll={hasReject ? model.selection.rejectAll : undefined}
        onApply={hasApply ? model.selection.apply : undefined}
      />
    </>
  );
}

export function AiDiffReview<TSource = AiDiffReviewData>(props: AiDiffReviewProps<TSource>) {
  const m = useDiffReviewModel(props);
  const titleId = useId();

  return (
    <div
      data-slot="ai-diff-review"
      data-theme={m.theme}
      data-status={m.status}
      aria-labelledby={titleId}
      aria-busy={m.status === "loading" || undefined}
      className={cn(diffReviewShellVariants({ theme: m.theme }), props.className)}
      {...nativeDivProps(props)}
    >
      <DiffHeader
        titleId={titleId}
        fileName={m.fileName}
        summary={m.settled?.summary}
        language={m.settled?.language}
        obsidian={m.obsidian}
        formatValue={m.formatValue}
        labels={m.labels}
        stats={m.headerStats}
      />
      <DataState
        status={m.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={m.labels}
      >
        <DiffReviewBody
          model={m}
          compact={Boolean(props.compact)}
          onReset={props.onReset}
          hasReject={Boolean(props.onRejectAll)}
          hasApply={Boolean(props.onApply)}
        />
      </DataState>
    </div>
  );
}

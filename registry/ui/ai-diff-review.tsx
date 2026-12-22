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
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  CornerDownLeft,
  FileDiff,
  Loader2,
  RotateCcw,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";

export const diffReviewShellVariants = cva(
  "w-full overflow-hidden rounded-[22px] border border-solid",
  {
    variants: {
      theme: {
        adaptive: "border-border/85 bg-card text-card-foreground shadow-lg dark:border-white/10",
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
    add: "border-l-2 border-l-emerald-500/80 bg-palette-green/12 text-emerald-100",
    remove: "border-l-2 border-l-rose-500/80 bg-palette-red/12 text-rose-100",
    context: "border-l-2 border-l-transparent bg-transparent text-zinc-300",
  },
  adaptive: {
    add: "border-l-2 border-l-emerald-500/75 bg-palette-green/[0.08] text-foreground dark:bg-palette-green/12",
    remove:
      "border-l-2 border-l-rose-500/75 bg-palette-red/[0.08] text-foreground dark:bg-palette-red/12",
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
    add: "text-success",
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
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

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
function CodeTokens({ spans, kind }: { spans: CodeSpan[]; kind: HunkDiffLineKind }) {
  const highlightClass =
    kind === "add"
      ? "rounded-[3px] bg-success/22 px-0.5 text-foreground"
      : kind === "del"
        ? "rounded-[3px] bg-destructive/22 px-0.5 text-foreground"
        : "";

  return (
    <>
      {spans.map((span, idx) => {
        const toneClass =
          span.tone === "keyword"
            ? "font-semibold text-foreground"
            : span.tone === "punct"
              ? "text-muted-foreground"
              : "text-foreground";
        return (
          <span key={idx} className={span.changed ? highlightClass : toneClass}>
            {span.text}
          </span>
        );
      })}
    </>
  );
}

function rowToneClasses(kind: HunkDiffLineKind): { row: string; bar: string; sign: string } {
  if (kind === "add") {
    return {
      row: "bg-success/[0.08] dark:bg-success/[0.12]",
      bar: "bg-success",
      sign: "text-success",
    };
  }
  if (kind === "del") {
    return {
      row: "bg-destructive/[0.08] dark:bg-destructive/[0.12]",
      bar: "bg-destructive",
      sign: "text-destructive",
    };
  }
  return { row: "", bar: "bg-transparent", sign: "text-transparent" };
}

function DiffCodeLine({ row, side }: { row: NumberedRow | null; side?: "left" | "right" }) {
  if (!row) {
    return <div aria-hidden="true" className="min-h-[22px] bg-muted/45 dark:bg-white/[0.03]" />;
  }
  const tone = rowToneClasses(row.kind);
  const lineNo =
    side === "left" ? row.oldNo : side === "right" ? row.newNo : (row.newNo ?? row.oldNo);
  const sign = row.kind === "add" ? "+" : row.kind === "del" ? "−" : " ";

  return (
    <div
      className={`relative flex min-h-[22px] items-stretch font-mono text-[12px] leading-[22px] ${tone.row}`}
    >
      <span aria-hidden="true" className={`w-[2px] shrink-0 ${tone.bar}`} />
      <span className="w-9 shrink-0 pr-2 text-right text-[11px] text-muted-foreground select-none">
        {lineNo ?? ""}
      </span>
      <span aria-hidden="true" className={`w-4 shrink-0 text-center select-none ${tone.sign}`}>
        {sign}
      </span>
      <code className="min-w-0 flex-1 pr-3 whitespace-pre">
        <CodeTokens spans={row.spans} kind={row.kind} />
      </code>
    </div>
  );
}

interface HunkActionsProps {
  item: ComputedHunk;
  focused: boolean;
  applied: boolean;
  labels: HunkDiffLabels;
  onAccept: () => void;
  onReject: () => void;
  onUndo: () => void;
}

function HunkActions(p: HunkActionsProps) {
  const { item, focused, applied, labels, onAccept, onReject, onUndo } = p;
  if (item.writing) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="size-3 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        <span>{labels.writing}</span>
      </span>
    );
  }
  if (item.verdict !== "pending") {
    const isAccepted = item.verdict === "accepted";
    return (
      <div className="flex items-center gap-1.5">
        {!applied && (
          <button type="button" onClick={onUndo} className={hdHunkGhostBtn}>
            {labels.undo}
          </button>
        )}
        <span className={isAccepted ? hdBadgeAccepted : hdBadgeRejected}>
          {isAccepted ? labels.accepted : labels.rejected}
        </span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={onReject} className={hdHunkGhostBtn}>
        <X className="size-3" aria-hidden="true" />
        <span>{labels.reject}</span>
        <kbd className={hdKbd}>R</kbd>
      </button>
      <button
        type="button"
        data-primary={focused || undefined}
        onClick={onAccept}
        className={hdHunkAcceptBtn}
      >
        <Check className="size-3" aria-hidden="true" />
        <span>{labels.accept}</span>
        <kbd className={hdKbd}>A</kbd>
      </button>
    </div>
  );
}

function HunkCodeViewport({ item, view }: { item: ComputedHunk; view: HunkDiffView }) {
  return (
    <>
      {view === "split" && (
        <div className="hidden @min-[35rem]/hdiff:grid grid-cols-2 divide-x divide-border/70 dark:divide-white/8">
          <div className="min-w-0 overflow-hidden">
            {item.splitRows.map((pair) => (
              <DiffCodeLine key={`${pair.key}-l`} row={pair.left} side="left" />
            ))}
          </div>
          <div className="min-w-0 overflow-hidden">
            {item.splitRows.map((pair) => (
              <DiffCodeLine key={`${pair.key}-r`} row={pair.right} side="right" />
            ))}
          </div>
        </div>
      )}
      <div
        className={
          view === "split" ? "overflow-x-auto @min-[35rem]/hdiff:hidden" : "overflow-x-auto"
        }
      >
        <div className="w-max min-w-full">
          {item.unifiedRows.map((row) => (
            <DiffCodeLine key={row.key} row={row} />
          ))}
        </div>
      </div>
    </>
  );
}

interface HunkDiffCardProps extends HunkActionsProps {
  view: HunkDiffView;
  onFocus: () => void;
}

/** 单个变更块卡片：支持 Unified 单栏与 Split 左右分栏对照 */
function HunkDiffCard(props: HunkDiffCardProps) {
  const { item, view, focused, labels, onFocus } = props;
  if (!item.visible) return null;

  return (
    <div
      data-slot="hunk-diff-card"
      data-hunk-id={item.hunk.id}
      data-verdict={item.verdict}
      data-focused={focused || undefined}
      className={hdHunkCard}
    >
      <div className={hdHunkHeader}>
        <button
          type="button"
          onClick={onFocus}
          className="flex min-w-0 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-left focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="truncate font-mono text-[12px] font-medium text-foreground">
            <span className="mr-1 italic text-muted-foreground" aria-hidden="true">
              ƒ
            </span>
            {item.hunk.scope}
          </span>
          <span className="hidden @min-[32rem]/hdiff:inline shrink-0 font-mono text-[11px] text-muted-foreground">
            {labels.linesRange(item.rangeStart, item.rangeEnd)}
          </span>
        </button>
        <HunkActions {...props} />
      </div>
      <HunkCodeViewport item={item} view={view} />
    </div>
  );
}
function ProgressPills({
  model,
  focusedIndex,
}: {
  model: ComputedDiffModel;
  focusedIndex: number;
}) {
  return (
    <div aria-hidden="true" className="hidden @min-[26rem]/hdiff:flex items-center gap-1">
      {model.hunks.map((item, idx) => {
        const isFocused = idx === focusedIndex && !model.streaming;
        const tone = !item.visible
          ? "bg-muted-foreground/20"
          : item.verdict === "accepted"
            ? "bg-success"
            : item.verdict === "rejected"
              ? "bg-destructive"
              : isFocused
                ? "bg-trail"
                : "bg-muted-foreground/45";
        return (
          <span key={item.hunk.id} className={`h-1 w-3.5 rounded-full transition-colors ${tone}`} />
        );
      })}
    </div>
  );
}

function FooterStatusText({
  model,
  applied,
  labels,
}: {
  model: ComputedDiffModel;
  applied: boolean;
  labels: HunkDiffLabels;
}) {
  if (model.streaming) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
        <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
        <span>{labels.writingChanges}</span>
      </span>
    );
  }
  if (applied) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
        <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{labels.appliedTo(model.fileName)}</span>
      </span>
    );
  }
  if (model.pendingCount > 0) {
    return (
      <span className="text-xs text-muted-foreground">
        {labels.leftToReview(model.pendingCount, model.hunks.length)}
      </span>
    );
  }
  return (
    <span className="text-xs text-muted-foreground">
      {labels.verdictsSummary(model.acceptedCount, model.rejectedCount)}
    </span>
  );
}

interface FooterActionProps {
  model: ComputedDiffModel;
  applied: boolean;
  hasOnApply: boolean;
  hasOnOpenFile: boolean;
  labels: HunkDiffLabels;
  onRejectAll: () => void;
  onAcceptAll: () => void;
  onApply: () => void;
  onOpenFile: () => void;
}

function FooterActionGroup(p: FooterActionProps) {
  if (p.applied) {
    if (!p.hasOnOpenFile) return null;
    return (
      <button type="button" onClick={p.onOpenFile} className={hdFooterPrimaryBtn}>
        <span>{p.labels.openFile(p.model.fileName)}</span>
        <ArrowUpRight className="size-3.5" aria-hidden="true" />
      </button>
    );
  }
  if (p.model.pendingCount === 0 && !p.model.streaming) {
    if (!p.hasOnApply) return null;
    const text =
      p.model.acceptedCount > 0
        ? p.labels.applyChanges(p.model.acceptedCount)
        : p.labels.discardAll;
    return (
      <button type="button" onClick={p.onApply} className={hdFooterPrimaryBtn}>
        <span>{text}</span>
        <CornerDownLeft className="size-3" aria-hidden="true" />
      </button>
    );
  }
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        disabled={p.model.streaming}
        onClick={p.onRejectAll}
        className={hdFooterGhostBtn}
      >
        {p.labels.rejectAll}
      </button>
      <button
        type="button"
        disabled={p.model.streaming}
        onClick={p.onAcceptAll}
        className={hdFooterPrimaryBtn}
      >
        {p.labels.acceptAll}
      </button>
    </div>
  );
}

/** 底部审阅进度药丸与动态操作栏 */
function HunkDiffFooter({
  model,
  focusedIndex,
  applied,
  hasOnApply,
  hasOnOpenFile,
  labels,
  onRejectAll,
  onAcceptAll,
  onApply,
  onOpenFile,
}: {
  model: ComputedDiffModel;
  focusedIndex: number;
  applied: boolean;
  hasOnApply: boolean;
  hasOnOpenFile: boolean;
  labels: HunkDiffLabels;
  onRejectAll: () => void;
  onAcceptAll: () => void;
  onApply: () => void;
  onOpenFile: () => void;
}) {
  return (
    <footer data-slot="hunk-diff-footer" className={hdFooter}>
      <div className="flex min-w-0 items-center gap-3">
        <ProgressPills model={model} focusedIndex={focusedIndex} />
        <FooterStatusText model={model} applied={applied} labels={labels} />
      </div>
      <FooterActionGroup
        model={model}
        applied={applied}
        hasOnApply={hasOnApply}
        hasOnOpenFile={hasOnOpenFile}
        labels={labels}
        onRejectAll={onRejectAll}
        onAcceptAll={onAcceptAll}
        onApply={onApply}
        onOpenFile={onOpenFile}
      />
    </footer>
  );
}
const EXT_COLOR: Record<string, string> = {
  TS: "var(--ui-trail-strong)",
  TSX: "var(--ui-trail-strong)",
  JS: "var(--ui-warning)",
  JSX: "var(--ui-warning)",
  PY: "var(--ui-success)",
  JSON: "var(--ui-info)",
  CSS: "var(--ui-info)",
  MD: "var(--ui-muted-foreground)",
};

function FileGlyph({ ext }: { ext: string }) {
  const color = Object.hasOwn(EXT_COLOR, ext) ? EXT_COLOR[ext]! : "var(--ui-muted-foreground)";
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-8 w-7 shrink-0 flex-col justify-end overflow-hidden rounded-[6px] border border-border bg-card pb-1 shadow-2xs dark:border-white/12"
    >
      <span
        className="absolute top-0 right-0 size-2 border-b border-l border-border/80 bg-muted/80 dark:border-white/12"
        style={{ borderBottomLeftRadius: 2 }}
      />
      <span
        className="mx-0.5 truncate text-center font-mono text-[7.5px] font-bold leading-none"
        style={{ color }}
      >
        {ext.slice(0, 3)}
      </span>
    </span>
  );
}

function ChangeTicksBar({ greenTicks, redTicks }: { greenTicks: number; redTicks: number }) {
  return (
    <span
      aria-hidden="true"
      className="hidden items-center gap-[2px] @min-[28rem]/hdiff:inline-flex"
    >
      {Array.from({ length: TICK_COUNT }, (_, idx) => {
        const tone =
          idx < greenTicks
            ? "bg-success"
            : idx < greenTicks + redTicks
              ? "bg-destructive"
              : "bg-foreground/15 dark:bg-white/15";
        return <span key={idx} className={`h-2.5 w-[2px] rounded-full ${tone}`} />;
      })}
    </span>
  );
}

function ViewModeTabs({
  view,
  labels,
  onViewChange,
}: {
  view: HunkDiffView;
  labels: HunkDiffLabels;
  onViewChange: (next: HunkDiffView) => void;
}) {
  return (
    <div role="tablist" aria-label={labels.viewSwitcher} className={hdViewGroup}>
      <button
        type="button"
        role="tab"
        aria-selected={view === "unified"}
        onClick={() => onViewChange("unified")}
        className={hdViewBtn}
      >
        {labels.unified}
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={view === "split"}
        onClick={() => onViewChange("split")}
        className={hdViewBtn}
      >
        {labels.split}
      </button>
    </div>
  );
}

/** 顶部文件头：文件图标、标题、路径、动态增删计数、22 格比例条与 Unified/Split 切换 */
function HunkDiffHeader({
  title,
  model,
  view,
  labels,
  onViewChange,
}: {
  title: string;
  model: ComputedDiffModel;
  view: HunkDiffView;
  labels: HunkDiffLabels;
  onViewChange: (next: HunkDiffView) => void;
}) {
  return (
    <header className={hdHeader}>
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <FileGlyph ext={model.fileExt} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-foreground">
            {title}
          </h3>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11.5px]">
            <span className="truncate">
              {model.dirPath && <span className="text-muted-foreground">{model.dirPath}</span>}
              <span className="text-foreground">{model.fileName}</span>
            </span>
            <span className="text-success">+{model.totalAdds}</span>
            <span className="text-destructive">−{model.totalDels}</span>
            <ChangeTicksBar greenTicks={model.greenTicks} redTicks={model.redTicks} />
          </div>
        </div>
      </div>
      <ViewModeTabs view={view} labels={labels} onViewChange={onViewChange} />
    </header>
  );
}
function useHunkDiffState(data: HunkDiffData | undefined, props: HunkDiffReviewBaseProps) {
  const [innerView, setInnerView] = useState<HunkDiffView>(props.defaultView ?? "unified");
  const [innerVerdicts, setInnerVerdicts] = useState<Record<string, HunkDiffVerdict>>(
    () => props.defaultVerdicts ?? {},
  );
  const [innerApplied, setInnerApplied] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(0);

  const view = props.view ?? innerView;
  const verdicts = props.verdicts ?? innerVerdicts;
  const applied = props.applied ?? innerApplied;

  const setView = useCallback(
    (next: HunkDiffView) => {
      if (props.view === undefined) setInnerView(next);
      props.onViewChange?.(next);
    },
    [props],
  );

  const updateVerdicts = useCallback(
    (next: Record<string, HunkDiffVerdict>) => {
      if (props.verdicts === undefined) setInnerVerdicts(next);
      props.onVerdictsChange?.(next);
    },
    [props],
  );

  const hunks = data?.hunks ?? [];
  return {
    view,
    setView,
    verdicts,
    updateVerdicts,
    applied,
    setInnerApplied,
    focusedIndex: Math.min(focusedIndex, Math.max(0, hunks.length - 1)),
    setFocusedIndex,
  };
}

type HunkDiffState = ReturnType<typeof useHunkDiffState>;

function collectFinalVerdicts(
  hunks: readonly { id: string }[],
  verdicts: Record<string, HunkDiffVerdict>,
): Record<string, HunkDiffVerdict> | null {
  const result: Record<string, HunkDiffVerdict> = {};
  for (const h of hunks) {
    const v = verdicts[h.id] ?? "pending";
    if (v === "pending") return null;
    result[h.id] = v;
  }
  return result;
}

function fillPendingVerdicts(
  hunks: readonly { id: string }[],
  verdicts: Record<string, HunkDiffVerdict>,
  verdict: "accepted" | "rejected",
): Record<string, HunkDiffVerdict> {
  const next = { ...verdicts };
  for (const h of hunks) {
    if ((next[h.id] ?? "pending") === "pending") next[h.id] = verdict;
  }
  return next;
}

function useHunkDiffActions(
  data: HunkDiffData | undefined,
  props: HunkDiffReviewBaseProps,
  state: HunkDiffState,
  streaming: boolean,
) {
  const hunks = useMemo(() => data?.hunks ?? [], [data]);
  const locked = state.applied || streaming;

  const setSingleVerdict = useCallback(
    (id: string, nextVerdict: HunkDiffVerdict) => {
      if (locked) return;
      const next = { ...state.verdicts, [id]: nextVerdict };
      state.updateVerdicts(next);
      if (nextVerdict === "pending") return;
      const nextPending = hunks.findIndex((h) => (next[h.id] ?? "pending") === "pending");
      if (nextPending >= 0) state.setFocusedIndex(nextPending);
    },
    [locked, state, hunks],
  );

  const setPendingAll = useCallback(
    (verdict: "accepted" | "rejected") => {
      if (!locked) state.updateVerdicts(fillPendingVerdicts(hunks, state.verdicts, verdict));
    },
    [locked, state, hunks],
  );

  const applyAll = useCallback(() => {
    if (locked || hunks.length === 0) return;
    const finalVerdicts = collectFinalVerdicts(hunks, state.verdicts);
    if (!finalVerdicts) return;
    if (props.applied === undefined) state.setInnerApplied(true);
    props.onApply?.(finalVerdicts);
  }, [locked, hunks, state, props]);

  const moveFocus = useCallback(
    (delta: number) =>
      hunks.length > 0 &&
      state.setFocusedIndex((idx) => Math.max(0, Math.min(hunks.length - 1, idx + delta))),
    [hunks.length, state],
  );

  return {
    setSingleVerdict,
    setPendingAll,
    applyAll,
    moveFocus,
    focusedId: hunks[state.focusedIndex]?.id,
  };
}

type HunkDiffActions = ReturnType<typeof useHunkDiffActions>;

function useDiffHandle(
  handleRef: HunkDiffReviewBaseProps["handleRef"],
  state: HunkDiffState,
  actions: HunkDiffActions,
) {
  const toggleView = useCallback(
    () => state.setView(state.view === "unified" ? "split" : "unified"),
    [state],
  );
  useImperativeHandle(
    handleRef,
    () => ({
      next: () => actions.moveFocus(1),
      prev: () => actions.moveFocus(-1),
      accept: () => actions.focusedId && actions.setSingleVerdict(actions.focusedId, "accepted"),
      reject: () => actions.focusedId && actions.setSingleVerdict(actions.focusedId, "rejected"),
      undo: () => actions.focusedId && actions.setSingleVerdict(actions.focusedId, "pending"),
      toggleView,
      apply: actions.applyAll,
    }),
    [actions, toggleView],
  );
  return toggleView;
}

function useDiffKeyboard(
  rootRef: React.RefObject<HTMLElement | null>,
  actions: HunkDiffActions,
  toggleView: () => void,
) {
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const keyMap: Record<string, () => void> = {
      j: () => actions.moveFocus(1),
      k: () => actions.moveFocus(-1),
      a: () => actions.focusedId && actions.setSingleVerdict(actions.focusedId, "accepted"),
      r: () => actions.focusedId && actions.setSingleVerdict(actions.focusedId, "rejected"),
      u: () => actions.focusedId && actions.setSingleVerdict(actions.focusedId, "pending"),
      s: toggleView,
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isField = Boolean(target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if (isField || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Enter" && target?.tagName !== "BUTTON") actions.applyAll();
      else keyMap[e.key.toLowerCase()]?.();
    };
    el.addEventListener("keydown", onKeyDown);
    return () => el.removeEventListener("keydown", onKeyDown);
  }, [rootRef, actions, toggleView]);
}
interface CodeSpan {
  text: string;
  changed: boolean;
  tone: "keyword" | "literal" | "punct" | "plain";
}

const KEYWORDS = new Set([
  "export",
  "import",
  "from",
  "const",
  "let",
  "var",
  "function",
  "return",
  "if",
  "else",
  "for",
  "while",
  "async",
  "await",
  "new",
  "try",
  "catch",
  "throw",
  "type",
  "interface",
  "def",
  "class",
  "true",
  "false",
  "null",
  "undefined",
]);

/** 按词法单元切分代码行（空白、标识符、数字、字符串、标点） */
function tokenizeLine(text: string): string[] {
  const matches = text.match(
    /\s+|'[^']*'|"[^"]*"|`[^`]*`|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$]*|[^\s\w]+/g,
  );
  return matches ?? (text ? [text] : []);
}

function classifyToken(token: string): CodeSpan["tone"] {
  if (KEYWORDS.has(token)) return "keyword";
  if (/^(?:'|"|`|\d)/.test(token)) return "literal";
  if (/^[{}()[\],.;:]+$/.test(token)) return "punct";
  return "plain";
}

/** 计算单行删/增配对中真正发生变更的词法范围（公共前后缀剥离） */
function diffLineTokens(
  oldText: string,
  newText: string,
): { delSpans: CodeSpan[]; addSpans: CodeSpan[] } {
  const a = tokenizeLine(oldText);
  const b = tokenizeLine(newText);

  let prefix = 0;
  while (prefix < a.length && prefix < b.length && a[prefix] === b[prefix]) {
    prefix += 1;
  }

  let suffix = 0;
  while (
    suffix < a.length - prefix &&
    suffix < b.length - prefix &&
    a[a.length - 1 - suffix] === b[b.length - 1 - suffix]
  ) {
    suffix += 1;
  }

  const delSpans = a.map((text, idx) => ({
    text,
    changed: idx >= prefix && idx < a.length - suffix && text.trim().length > 0,
    tone: classifyToken(text),
  }));
  const addSpans = b.map((text, idx) => ({
    text,
    changed: idx >= prefix && idx < b.length - suffix && text.trim().length > 0,
    tone: classifyToken(text),
  }));
  return { delSpans, addSpans };
}

function highlightPlainLine(text: string): CodeSpan[] {
  return tokenizeLine(text).map((token) => ({
    text: token,
    changed: false,
    tone: classifyToken(token),
  }));
}
const TICK_COUNT = 22;

export const DEFAULT_HUNK_DIFF_LABELS: HunkDiffLabels = {
  region: "变更块审阅",
  loading: "正在加载代码差异",
  empty: "当前文件没有可审阅的变更",
  error: "代码差异加载失败",
  retry: "重试",
  viewSwitcher: "切换差异视图",
  unified: "单栏",
  split: "分栏",
  linesRange: (start, end) => `第 ${start}–${end} 行`,
  writing: "写入中",
  writingChanges: "正在写入变更...",
  accept: "接受",
  reject: "拒绝",
  undo: "撤销",
  accepted: "已接受",
  rejected: "已拒绝",
  leftToReview: (remaining, total) => `剩余 ${remaining} / ${total} 项待审`,
  verdictsSummary: (accepted, rejected) => `${accepted} 项已接受 · ${rejected} 项已拒绝`,
  rejectAll: "全部拒绝",
  acceptAll: "全部接受",
  applyChanges: (count) => `应用 ${count} 处变更`,
  discardAll: "放弃全部变更",
  appliedTo: (fileName) => `已应用到 ${fileName}`,
  openFile: (fileName) => `打开 ${fileName}`,
  noOtherChanges: (fileName) => `${fileName} 无其他变更`,
  scrollRegion: "代码差异审阅区",
};

interface NumberedRow {
  key: string;
  kind: HunkDiffLineKind;
  oldNo: number | null;
  newNo: number | null;
  spans: CodeSpan[];
  settled: boolean;
}

interface SplitRowPair {
  key: string;
  left: NumberedRow | null;
  right: NumberedRow | null;
}

interface ComputedHunk {
  hunk: HunkDiffItem;
  verdict: HunkDiffVerdict;
  writing: boolean;
  visible: boolean;
  rangeStart: number;
  rangeEnd: number;
  unifiedRows: NumberedRow[];
  splitRows: SplitRowPair[];
  adds: number;
  dels: number;
}

interface ComputedDiffModel {
  dirPath: string;
  fileName: string;
  fileExt: string;
  hunks: ComputedHunk[];
  totalAdds: number;
  totalDels: number;
  greenTicks: number;
  redTicks: number;
  streaming: boolean;
  pendingCount: number;
  acceptedCount: number;
  rejectedCount: number;
}

function splitFilePath(file: string): {
  dirPath: string;
  fileName: string;
  fileExt: string;
} {
  const slash = file.lastIndexOf("/");
  const dirPath = slash >= 0 ? file.slice(0, slash + 1) : "";
  const fileName = slash >= 0 ? file.slice(slash + 1) : file;
  const dot = fileName.lastIndexOf(".");
  const fileExt = dot > 0 ? fileName.slice(dot + 1, dot + 5).toUpperCase() : "TXT";
  return { dirPath, fileName, fileExt };
}

function pairAdjacentDiffSpans(lines: readonly HunkDiffLine[]): CodeSpan[][] {
  const result: CodeSpan[][] = lines.map(([, text]) => highlightPlainLine(text));
  let i = 0;
  while (i < lines.length) {
    if (lines[i]![0] !== "del") {
      i += 1;
      continue;
    }
    const delStart = i;
    while (i < lines.length && lines[i]![0] === "del") i += 1;
    const addStart = i;
    while (i < lines.length && lines[i]![0] === "add") i += 1;
    const pairs = Math.min(addStart - delStart, i - addStart);
    for (let k = 0; k < pairs; k += 1) {
      const { delSpans, addSpans } = diffLineTokens(
        lines[delStart + k]![1],
        lines[addStart + k]![1],
      );
      result[delStart + k] = delSpans;
      result[addStart + k] = addSpans;
    }
  }
  return result;
}

function isSkippedByVerdict(verdict: HunkDiffVerdict, kind: HunkDiffLineKind): boolean {
  return (verdict === "accepted" && kind === "del") || (verdict === "rejected" && kind === "add");
}

function buildNumberedRows(
  hunk: HunkDiffItem,
  lines: readonly HunkDiffLine[],
  verdict: HunkDiffVerdict,
): NumberedRow[] {
  const spansList = verdict === "pending" ? pairAdjacentDiffSpans(lines) : null;
  let oldNo = hunk.oldStart;
  let newNo = hunk.newStart;
  const rows: NumberedRow[] = [];

  for (let idx = 0; idx < lines.length; idx += 1) {
    const [kind, text] = lines[idx]!;
    const o = kind === "add" ? null : oldNo++;
    const n = kind === "del" ? null : newNo++;
    if (isSkippedByVerdict(verdict, kind)) continue;
    const settled = verdict !== "pending";
    rows.push({
      key: `${hunk.id}-${idx}`,
      kind: settled ? "ctx" : kind,
      oldNo: o,
      newNo: n,
      spans: settled ? highlightPlainLine(text) : spansList![idx]!,
      settled,
    });
  }
  return rows;
}

function buildSplitPairs(rows: NumberedRow[], hunkId: string): SplitRowPair[] {
  const pairs: SplitRowPair[] = [];
  let i = 0;
  while (i < rows.length) {
    const row = rows[i]!;
    if (row.kind === "ctx") {
      pairs.push({ key: `${hunkId}-s-${i}`, left: row, right: row });
      i += 1;
      continue;
    }
    const dels: NumberedRow[] = [];
    const adds: NumberedRow[] = [];
    while (i < rows.length && rows[i]!.kind !== "ctx") {
      if (rows[i]!.kind === "del") dels.push(rows[i]!);
      else adds.push(rows[i]!);
      i += 1;
    }
    const count = Math.max(dels.length, adds.length);
    for (let k = 0; k < count; k += 1) {
      pairs.push({
        key: `${hunkId}-s-${i}-${k}`,
        left: dels[k] ?? null,
        right: adds[k] ?? null,
      });
    }
  }
  return pairs;
}

function computeHunkEntry(
  hunk: HunkDiffItem,
  verdict: HunkDiffVerdict,
  visibleCount: number,
): ComputedHunk {
  const slice = hunk.lines.slice(0, visibleCount);
  const writing = visibleCount > 0 && visibleCount < hunk.lines.length;
  const unifiedRows = buildNumberedRows(hunk, slice, verdict);
  const splitRows = buildSplitPairs(unifiedRows, hunk.id);
  const adds = slice.filter(([k]) => k === "add").length;
  const dels = slice.filter(([k]) => k === "del").length;
  const rangeEnd = hunk.newStart + Math.max(0, slice.filter(([k]) => k !== "del").length - 1);

  return {
    hunk,
    verdict,
    writing,
    visible: visibleCount > 0,
    rangeStart: hunk.newStart,
    rangeEnd: Math.max(hunk.newStart, rangeEnd),
    unifiedRows,
    splitRows,
    adds,
    dels,
  };
}

function computeTickCounts(adds: number, dels: number): { greenTicks: number; redTicks: number } {
  const total = adds + dels;
  if (total === 0) return { greenTicks: 0, redTicks: 0 };
  const occupied = Math.min(TICK_COUNT, Math.max(2, Math.round(total * 1.1)));
  const greenTicks = adds > 0 ? Math.max(1, Math.round((adds / total) * occupied)) : 0;
  const redTicks =
    dels > 0 ? Math.max(1, Math.min(TICK_COUNT - greenTicks, occupied - greenTicks)) : 0;
  return { greenTicks, redTicks };
}

function buildHunkDiffModel(
  data: HunkDiffData,
  verdicts: Record<string, HunkDiffVerdict>,
  shown?: number,
): ComputedDiffModel {
  const totalLines = data.hunks.reduce((acc, h) => acc + h.lines.length, 0);
  const remainingBudget = typeof shown === "number" ? Math.max(0, Math.floor(shown)) : totalLines;
  let budget = remainingBudget;

  const hunks = data.hunks.map((hunk) => {
    const take = Math.min(hunk.lines.length, budget);
    budget = Math.max(0, budget - take);
    return computeHunkEntry(hunk, verdicts[hunk.id] ?? "pending", take);
  });

  let totalAdds = 0;
  let totalDels = 0;
  let pendingCount = 0;
  let acceptedCount = 0;
  let rejectedCount = 0;

  for (const item of hunks) {
    if (item.verdict !== "rejected") {
      totalAdds += item.adds;
      totalDels += item.dels;
    }
    if (item.verdict === "accepted") acceptedCount += 1;
    else if (item.verdict === "rejected") rejectedCount += 1;
    else pendingCount += 1;
  }

  const { greenTicks, redTicks } = computeTickCounts(totalAdds, totalDels);
  return {
    ...splitFilePath(data.file),
    hunks,
    totalAdds,
    totalDels,
    greenTicks,
    redTicks,
    streaming: remainingBudget < totalLines,
    pendingCount,
    acceptedCount,
    rejectedCount,
  };
}
function nativeArticleProps<TSource>(props: HunkDiffReviewProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    handleRef: _handleRef,
    shown: _shown,
    bodyHeight: _bodyHeight,
    view: _view,
    defaultView: _defaultView,
    onViewChange: _onViewChange,
    verdicts: _verdicts,
    defaultVerdicts: _defaultVerdicts,
    onVerdictsChange: _onVerdictsChange,
    applied: _applied,
    onApply: _onApply,
    onOpenFile: _onOpenFile,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface ScrollBodyProps {
  model: ComputedDiffModel;
  state: HunkDiffState;
  actions: HunkDiffActions;
  bodyHeight: number;
  labels: HunkDiffLabels;
}

function HunkDiffScrollArea({ model, state, actions, bodyHeight, labels }: ScrollBodyProps) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动差异区域需要键盘聚焦
      tabIndex={0}
      aria-label={labels.scrollRegion}
      className={hdBodyScroll}
      style={{ height: bodyHeight }}
    >
      {model.hunks.map((item, idx) => (
        <HunkDiffCard
          key={item.hunk.id}
          item={item}
          view={state.view}
          focused={idx === state.focusedIndex && !model.streaming}
          applied={state.applied}
          labels={labels}
          onFocus={() => state.setFocusedIndex(idx)}
          onAccept={() => actions.setSingleVerdict(item.hunk.id, "accepted")}
          onReject={() => actions.setSingleVerdict(item.hunk.id, "rejected")}
          onUndo={() => actions.setSingleVerdict(item.hunk.id, "pending")}
        />
      ))}
      {!model.streaming && (
        <div className="flex items-center gap-3 py-1 text-[11.5px] text-muted-foreground">
          <span className="h-px flex-1 bg-border/80 dark:bg-white/10" aria-hidden="true" />
          <span>{labels.noOtherChanges(model.fileName)}</span>
          <span className="h-px flex-1 bg-border/80 dark:bg-white/10" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}

function HunkDiffBody({
  data,
  model,
  state,
  actions,
  props,
  labels,
}: {
  data: HunkDiffData;
  model: ComputedDiffModel;
  state: HunkDiffState;
  actions: HunkDiffActions;
  props: HunkDiffReviewBaseProps;
  labels: HunkDiffLabels;
}) {
  return (
    <>
      <HunkDiffHeader
        title={data.title}
        model={model}
        view={state.view}
        labels={labels}
        onViewChange={state.setView}
      />
      <HunkDiffScrollArea
        model={model}
        state={state}
        actions={actions}
        bodyHeight={props.bodyHeight ?? 440}
        labels={labels}
      />
      <HunkDiffFooter
        model={model}
        focusedIndex={state.focusedIndex}
        applied={state.applied}
        hasOnApply={Boolean(props.onApply)}
        hasOnOpenFile={Boolean(props.onOpenFile)}
        labels={labels}
        onRejectAll={() => actions.setPendingAll("rejected")}
        onAcceptAll={() => actions.setPendingAll("accepted")}
        onApply={actions.applyAll}
        onOpenFile={() => props.onOpenFile?.(data.file)}
      />
    </>
  );
}

export function HunkDiffReview<TSource = HunkDiffData>(props: HunkDiffReviewProps<TSource>) {
  const rootRef = useRef<HTMLElement>(null);
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.hunks.length === 0);
  const labels = useMemo(() => ({ ...DEFAULT_HUNK_DIFF_LABELS, ...props.labels }), [props.labels]);
  const state = useHunkDiffState(data, props);
  const model = useMemo(
    () => (data ? buildHunkDiffModel(data, state.verdicts, props.shown) : null),
    [data, state.verdicts, props.shown],
  );
  const actions = useHunkDiffActions(data, props, state, Boolean(model?.streaming));
  const toggleView = useDiffHandle(props.handleRef, state, actions);
  useDiffKeyboard(rootRef, actions, toggleView);

  return (
    <article
      ref={rootRef}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 支持容器级键盘审阅快捷键
      tabIndex={0}
      aria-label={labels.region}
      aria-busy={status === "loading" || undefined}
      data-slot="hunk-diff-review"
      data-status={status}
      data-view={state.view}
      data-applied={state.applied || undefined}
      className={cn(hdRoot, props.className)}
      {...nativeArticleProps(props)}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={6}
      >
        {status === "success" && data && model && (
          <HunkDiffBody
            data={data}
            model={model}
            state={state}
            actions={actions}
            props={props}
            labels={labels}
          />
        )}
      </DataState>
    </article>
  );
}
type HunkDiffLineKind = "ctx" | "add" | "del";

/** 单行差异元组：[行类别, 源码文本] */
type HunkDiffLine = readonly [HunkDiffLineKind, string];

interface HunkDiffItem {
  /** 变更块唯一标识 */
  id: string;
  /** 所属符号作用域（如 LIMITS、refund(order)） */
  scope: string;
  /** 原文件起始行号 */
  oldStart: number;
  /** 新文件起始行号 */
  newStart: number;
  /** 变更块内的行列表 */
  lines: readonly HunkDiffLine[];
}

type HunkDiffVerdict = "pending" | "accepted" | "rejected";

type HunkDiffView = "unified" | "split";

/** HunkDiffReview 数据模型：由使用者提供，或经 adapter 从自有补丁接口转换 */
interface HunkDiffData {
  /** 变更标题 */
  title: string;
  /** 目标文件路径（含目录时自动拆分为目录 + 高亮文件名并匹配图标） */
  file: string;
  /** 按变更块组织的差异列表 */
  hunks: readonly HunkDiffItem[];
}

/** 经 handleRef 暴露的命令式审阅句柄 */
interface HunkDiffHandle {
  next: () => void;
  prev: () => void;
  accept: () => void;
  reject: () => void;
  undo: () => void;
  toggleView: () => void;
  apply: () => void;
}

/** HunkDiffReview 内部生成的全部用户可见文案 */
interface HunkDiffLabels extends DataStateLabels {
  /** 根容器无障碍名称 */
  region: string;
  /** 视图切换器无障碍名称 */
  viewSwitcher: string;
  /** 单栏视图标签 */
  unified: string;
  /** 分栏视图标签 */
  split: string;
  /** 行号范围格式 */
  linesRange: (start: number, end: number) => string;
  /** 单 hunk 正在流式写入 */
  writing: string;
  /** 底栏流式写入状态 */
  writingChanges: string;
  /** 接受按钮 */
  accept: string;
  /** 拒绝按钮 */
  reject: string;
  /** 撤销按钮 */
  undo: string;
  /** 已接受徽章 */
  accepted: string;
  /** 已拒绝徽章 */
  rejected: string;
  /** 底栏剩余待审统计 */
  leftToReview: (remaining: number, total: number) => string;
  /** 底栏全部决断统计 */
  verdictsSummary: (accepted: number, rejected: number) => string;
  /** 全部拒绝按钮 */
  rejectAll: string;
  /** 全部接受按钮 */
  acceptAll: string;
  /** 应用变更按钮 */
  applyChanges: (count: number) => string;
  /** 全拒时的放弃按钮 */
  discardAll: string;
  /** 已应用状态提示 */
  appliedTo: (fileName: string) => string;
  /** 打开文件按钮 */
  openFile: (fileName: string) => string;
  /** 末尾无其他变更提示 */
  noOtherChanges: (fileName: string) => string;
  /** 滚动差异区域无障碍名称 */
  scrollRegion: string;
}

interface HunkDiffReviewBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 命令式审阅句柄，支持外部驱动切换焦点、裁决、切换视图与应用 */
  handleRef?: Ref<HunkDiffHandle>;
  /** 跨所有变更块已流式写入的总行数；省略时默认完整展示 */
  shown?: number;
  /** 中部滚动代码区的固定高度（像素），流式写入与审阅期间外框不跳动，默认 440 */
  bodyHeight?: number;
  /** 受控视图模式（unified / split） */
  view?: HunkDiffView;
  /** 非受控初始视图模式，默认 "unified" */
  defaultView?: HunkDiffView;
  /** 视图切换回调 */
  onViewChange?: (view: HunkDiffView) => void;
  /** 受控各 hunk 裁决映射 */
  verdicts?: Record<string, HunkDiffVerdict>;
  /** 非受控初始裁决映射 */
  defaultVerdicts?: Record<string, HunkDiffVerdict>;
  /** 裁决状态变化回调 */
  onVerdictsChange?: (verdicts: Record<string, HunkDiffVerdict>) => void;
  /** 受控已应用态；省略时点击 Apply 后内部切换为已应用态 */
  applied?: boolean;
  /** 点击应用变更（或全部决断后按 Enter）时触发；未提供时不渲染应用按钮 */
  onApply?: (verdicts: Record<string, HunkDiffVerdict>) => void;
  /** 已应用态下点击「打开文件」按钮时触发；未提供时不渲染该按钮 */
  onOpenFile?: (file: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<HunkDiffLabels>;
}

type HunkDiffReviewProps<TSource = HunkDiffData> = HunkDiffReviewBaseProps &
  DataSourceProps<HunkDiffData, TSource>;
const hdRoot = [
  "group/hdiff @container/hdiff box-border flex w-full min-w-0 max-w-[45rem] flex-col overflow-hidden rounded-[14px] bg-card font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.09),0_4px_16px_rgba(0,0,0,0.45)]",
  "focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

const hdHeader =
  "flex min-h-[56px] flex-wrap items-center justify-between gap-2.5 border-b border-border px-3.5 py-2.5 dark:border-white/10";

const hdViewGroup =
  "hidden @min-[35rem]/hdiff:inline-flex shrink-0 items-center rounded-lg border border-border bg-muted/65 p-0.5 dark:border-white/10";

const hdViewBtn = [
  "cursor-pointer rounded-[6px] px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast)",
  "hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-2xs",
].join(" ");

const hdBodyScroll = [
  "flex flex-col gap-3 overflow-y-auto px-3.5 py-3 [scrollbar-width:thin]",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
].join(" ");

const hdHunkCard = [
  "overflow-hidden rounded-[12px] border border-border bg-card transition-colors duration-(--ui-duration-fast) dark:border-white/10",
  "data-[focused=true]:border-trail data-[focused=true]:ring-1 data-[focused=true]:ring-trail/45",
].join(" ");

const hdHunkHeader =
  "flex min-h-[34px] flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-muted/35 px-3 py-1.5 dark:border-white/8 dark:bg-white/[0.025]";

const hdHunkGhostBtn = [
  "inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-transparent px-2 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
].join(" ");

const hdHunkAcceptBtn = [
  "inline-flex h-6 cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2 text-xs font-medium text-foreground shadow-2xs transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:border-white/14",
  "data-[primary=true]:border-transparent data-[primary=true]:bg-foreground data-[primary=true]:text-background data-[primary=true]:hover:opacity-90",
].join(" ");

const hdKbd =
  "hidden @min-[28rem]/hdiff:inline-flex h-4 min-w-4 items-center justify-center rounded-[3px] border border-current/20 px-1 font-mono text-[10px] leading-none opacity-75";

const hdBadgeAccepted =
  "inline-flex h-5 items-center rounded-full border border-success/30 bg-success/12 px-2 text-[11px] font-medium text-success";

const hdBadgeRejected =
  "inline-flex h-5 items-center rounded-full border border-destructive/30 bg-destructive/12 px-2 text-[11px] font-medium text-destructive";

const hdFooter =
  "flex min-h-[56px] flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-3.5 py-2.5 dark:border-white/10";

const hdFooterGhostBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg border border-transparent px-3 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast)",
  "hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  "disabled:cursor-not-allowed disabled:opacity-45",
].join(" ");

const hdFooterPrimaryBtn = [
  "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-foreground px-3.5 text-xs font-medium text-background transition-opacity duration-(--ui-duration-fast)",
  "hover:opacity-90 focus-visible:outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card",
  "disabled:cursor-not-allowed disabled:opacity-45",
].join(" ");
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

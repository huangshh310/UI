// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DiffStat：行内增删统计微件「+12 -3」。
 * 设计灵感来自 monocode（MIT License）与 t3code（MIT License）的 DiffStat，按 matt-ui 约定重写：
 * - 紧凑到可放任何行尾：等宽数字、不换行、基线对齐；
 * - 为零的一侧隐藏而非显示「+0」，两侧都为零则整体不渲染；
 * - 数字对用 sr-only 旁白完整播报（labels.summary 可覆盖），可视数字不重复进入无障碍树。
 */

import { PreviewCard } from "@/components/ui/preview-card";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { type ComponentProps, useMemo } from "react";

/** 默认文案 */
export const DEFAULT_DIFF_STAT_LABELS: DiffStatLabels = {
  summary: (added, removed) => `新增 ${added} 行，删除 ${removed} 行`,
  more: (hidden) => `其余 ${hidden} 行省略，打开完整 diff 查看`,
  empty: "暂无变更内容",
};

/** 悬浮预览的默认打开意图延迟（毫秒） */
export const DIFF_STAT_PREVIEW_DELAY_MS = 300;
/** 指针移出后的默认关闭宽限（毫秒），便于移入浮层查看 */
export const DIFF_STAT_PREVIEW_CLOSE_DELAY_MS = 300;
/** 预览卡正文的默认行数预算 */
export const DIFF_PREVIEW_DEFAULT_MAX_LINES = 14;
/** 预览卡宽度（px），紧凑到可嵌入任意浮层 */
export const DIFF_PREVIEW_WIDTH_PX = 460;

/** 行内统计微件容器：紧凑、等宽数字、不换行（间距对齐 synara 的 gap-1） */
export const diffStatVariants = cva(
  "inline-flex items-baseline gap-1 whitespace-nowrap font-mono font-medium tabular-nums leading-none",
  {
    variants: {
      size: {
        sm: "text-[11px]",
        md: "text-xs",
      },
    },
    defaultVariants: { size: "sm" },
  },
);

export const DIFF_STAT_ADDED_CLASS = "text-emerald-700 dark:text-emerald-400";
export const DIFF_STAT_REMOVED_CLASS = "text-rose-700 dark:text-rose-400";

/** 预览卡外壳：固定紧凑宽度，内容高度自适应但不超过视口友好区间 */
export const DIFF_PREVIEW_CARD_CLASS =
  "w-[460px] max-w-[calc(100vw-2rem)] overflow-hidden font-sans";

/** 预览卡头部：文件名与统计一行排开 */
export const DIFF_PREVIEW_HEADER_CLASS =
  "flex items-center gap-2 border-0 border-b border-solid border-border/70 px-3 py-2 dark:border-white/10";

/** 预览卡正文滚动区：超高时可滚动，可键盘聚焦 */
export const DIFF_PREVIEW_SCROLL_CLASS =
  "max-h-[232px] overflow-auto overscroll-contain outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

/** diff 行基础排版：行号 + 标记 + 代码，整行等宽字体 */
export const DIFF_PREVIEW_ROW_BASE_CLASS = "flex items-stretch font-mono text-[11px] leading-5";

/** 行底色与左侧色条，按行类型着色（与 AiDiffReview 的 adaptive 主题同源） */
export const DIFF_PREVIEW_ROW_STYLE: Record<DiffLineType, string> = {
  add: "border-l-2 border-l-emerald-500/75 bg-emerald-500/[0.08] text-foreground dark:bg-emerald-500/12",
  remove: "border-l-2 border-l-rose-500/75 bg-rose-500/[0.08] text-foreground dark:bg-rose-500/12",
  context: "border-l-2 border-l-transparent bg-transparent text-muted-foreground",
};

/** 类型标记（+/-/空格）的前景色 */
export const DIFF_PREVIEW_MARKER_STYLE: Record<DiffLineType, string> = {
  add: "text-emerald-700 dark:text-emerald-400",
  remove: "text-rose-700 dark:text-rose-400",
  context: "text-muted-foreground/60",
};

/** 行号槽位：右对齐、等宽、不可选中 */
export const DIFF_PREVIEW_LINENO_CLASS =
  "w-8 shrink-0 select-none pr-1.5 text-right text-[10px] leading-5 text-muted-foreground/70 tabular-nums";

/** hunk 分隔行 */
export const DIFF_PREVIEW_HUNK_GAP_CLASS =
  "border-0 border-t border-b border-solid border-border/60 bg-muted/60 px-3 py-0.5 text-center text-[10px] tracking-[0.3em] text-muted-foreground select-none dark:border-white/10";

/** 省略摘要行 */
export const DIFF_PREVIEW_MORE_CLASS =
  "px-3 py-1.5 text-center font-mono text-[10px] text-muted-foreground";
/** diff 单行类型：新增、删除或上下文 */
export type DiffLineType = "add" | "remove" | "context";

/** diff 预览中的一行 */
export interface DiffLine {
  type: DiffLineType;
  /** 行内容（不含 +/-/空格前缀，前缀由渲染层生成） */
  text: string;
}

/** 一段连续变更块；行号由 oldStart/newStart 按行类型推导 */
export interface DiffHunk {
  /** 该 hunk 在旧文件中的起始行号 */
  oldStart: number;
  /** 该 hunk 在新文件中的起始行号 */
  newStart: number;
  lines: DiffLine[];
}

/** 组件内部生成的文案；含变量的文案为函数 */
export interface DiffStatLabels {
  /** 屏幕阅读器播报的增删旁白 */
  summary: (added: number, removed: number) => string;
  /** 预览卡超出行数预算时的省略摘要 */
  more: (hidden: number) => string;
  /** 预览卡没有变更行时的提示 */
  empty: string;
}

/** 三个组件共享的格式化与文案属性 */
export interface DiffStatTextProps {
  /** 覆盖增删数字格式化，默认千分位分组 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DiffStatLabels>;
}

export interface DiffStatProps extends Omit<ComponentProps<"span">, "children">, DiffStatTextProps {
  /** 新增行数；为零时隐藏新增数字 */
  added: number;
  /** 删除行数；为零时隐藏删除数字 */
  removed: number;
  /** 尺寸档位：sm 适配列表行尾、md 适配卡片头部，默认 "sm" */
  size?: "sm" | "md";
}

export interface DiffPreviewCardProps
  extends Omit<ComponentProps<"div">, "children">, DiffStatTextProps {
  /** 变更块列表；为空时渲染无内容提示 */
  hunks: DiffHunk[];
  /** 文件名，不传时头部只显示统计 */
  fileName?: string;
  /** 正文渲染的行数预算，超出部分折叠为一行省略摘要，默认 14 */
  maxLines?: number;
}

export interface DiffStatPreviewProps
  extends Omit<ComponentProps<"span">, "children" | "onOpenChange">, DiffStatTextProps {
  /** 新增行数 */
  added: number;
  /** 删除行数 */
  removed: number;
  /** 变更块列表 */
  hunks: DiffHunk[];
  /** 文件名，展示在预览卡头部 */
  fileName?: string;
  /** 统计数字尺寸档位，默认 "sm" */
  size?: "sm" | "md";
  /** 悬停打开前的意图延迟毫秒数，默认 300 */
  delay?: number;
  /** 指针移出后的关闭宽限毫秒数，默认 300 */
  closeDelay?: number;
  /** 受控打开状态 */
  open?: boolean;
  /** 非受控初始打开状态 */
  defaultOpen?: boolean;
  /** 开合状态变化回调 */
  onOpenChange?: (open: boolean) => void;
  /** 预览卡正文行数预算，默认 14 */
  maxLines?: number;
}
/** 一行的行号对：删除行只有旧行号，新增行只有新行号，上下文行两侧都有 */
interface LineNumbers {
  oldNo: number | null;
  newNo: number | null;
}

/** 从 hunk 起点推导整段行号序列（纯函数，便于精确定义编号规则） */
export const deriveLineNumbers = (hunk: DiffHunk): LineNumbers[] => {
  let oldCursor = hunk.oldStart;
  let newCursor = hunk.newStart;
  return hunk.lines.map((line) => {
    const pair: LineNumbers = {
      oldNo: line.type === "add" ? null : oldCursor,
      newNo: line.type === "remove" ? null : newCursor,
    };
    if (line.type !== "add") oldCursor += 1;
    if (line.type !== "remove") newCursor += 1;
    return pair;
  });
};

const MARKER: Record<DiffLineType, string> = { add: "+", remove: "-", context: " " };

const DiffRow = ({
  type,
  text,
  numbers,
}: {
  type: DiffLineType;
  text: string;
  numbers: LineNumbers;
}) => (
  <div
    data-slot="diff-preview-row"
    className={cn(DIFF_PREVIEW_ROW_BASE_CLASS, DIFF_PREVIEW_ROW_STYLE[type])}
  >
    <span data-slot="diff-preview-lineno" className={DIFF_PREVIEW_LINENO_CLASS}>
      {numbers.oldNo ?? " "}
    </span>
    <span data-slot="diff-preview-lineno" className={DIFF_PREVIEW_LINENO_CLASS}>
      {numbers.newNo ?? " "}
    </span>
    <span
      data-slot="diff-preview-marker"
      aria-hidden="true"
      className={cn("w-3 shrink-0 select-none pl-1 font-semibold", DIFF_PREVIEW_MARKER_STYLE[type])}
    >
      {MARKER[type]}
    </span>
    <code className="min-w-0 flex-1 whitespace-pre pr-3">{text}</code>
  </div>
);

/** 把全部 hunk 展开为扁平行序列，并按预算截断，返回可见行与被折叠行数 */
const buildRows = (hunks: DiffHunk[], maxLines: number) => {
  const rows: { key: string; type: DiffLineType; text: string; numbers: LineNumbers }[] = [];
  let total = 0;
  for (const [hunkIndex, hunk] of hunks.entries()) {
    const numbers = deriveLineNumbers(hunk);
    hunk.lines.forEach((line, lineIndex) => {
      total += 1;
      if (rows.length < maxLines) {
        rows.push({
          key: `${hunkIndex}:${lineIndex}`,
          type: line.type,
          text: line.text,
          numbers: numbers[lineIndex] ?? { oldNo: null, newNo: null },
        });
      }
    });
  }
  return { rows, hiddenCount: Math.max(0, total - rows.length) };
};

/** 计算 hunk 之间的截断分界：第 visible 行落在哪个 hunk 内，决定分隔行画在哪里 */
const gapAfterIndex = (rows: { key: string }[], index: number): boolean => {
  const current = rows[index]?.key.split(":")[0];
  const next = rows[index + 1]?.key.split(":")[0];
  return current !== undefined && next !== undefined && current !== next;
};

const countStats = (hunks: DiffHunk[]) => {
  let added = 0;
  let removed = 0;
  for (const hunk of hunks) {
    for (const line of hunk.lines) {
      if (line.type === "add") added += 1;
      if (line.type === "remove") removed += 1;
    }
  }
  return { added, removed };
};

/** 预览正文：可滚动、可键盘聚焦的 diff 行列表与省略摘要 */
const PreviewBody = ({
  rows,
  hiddenCount,
  more,
}: {
  rows: ReturnType<typeof buildRows>["rows"];
  hiddenCount: number;
  more: DiffStatLabels["more"];
}) => (
  // 滚动容器必须可键盘聚焦，键盘用户才能滚动查看完整 diff
  // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动容器可聚焦是本项目无障碍硬性约定
  <div data-slot="diff-preview-scroll" tabIndex={0} className={DIFF_PREVIEW_SCROLL_CLASS}>
    <div className="min-w-max py-1">
      {rows.map((row, index) => (
        <div key={row.key}>
          {index > 0 && gapAfterIndex(rows, index - 1) && (
            <div
              data-slot="diff-preview-hunk-gap"
              aria-hidden="true"
              className={DIFF_PREVIEW_HUNK_GAP_CLASS}
            >
              ···
            </div>
          )}
          <DiffRow type={row.type} text={row.text} numbers={row.numbers} />
        </div>
      ))}
    </div>
    {hiddenCount > 0 && (
      <div
        data-testid="diff-preview-more"
        data-slot="diff-preview-more"
        className={DIFF_PREVIEW_MORE_CLASS}
      >
        {more(hiddenCount)}
      </div>
    )}
  </div>
);

export const DiffPreviewCard = ({
  hunks,
  fileName,
  maxLines = DIFF_PREVIEW_DEFAULT_MAX_LINES,
  formatValue,
  labels,
  className,
  ...props
}: DiffPreviewCardProps) => {
  const text = useMemo(() => ({ ...DEFAULT_DIFF_STAT_LABELS, ...labels }), [labels]);
  const stats = useMemo(() => countStats(hunks), [hunks]);
  const { rows, hiddenCount } = useMemo(
    () => buildRows(hunks, Math.max(1, maxLines)),
    [hunks, maxLines],
  );

  return (
    <div
      data-testid="diff-preview-card"
      data-slot="diff-preview-card"
      className={cn(DIFF_PREVIEW_CARD_CLASS, className)}
      {...props}
    >
      <div data-slot="diff-preview-header" className={DIFF_PREVIEW_HEADER_CLASS}>
        {fileName !== undefined && fileName !== "" && (
          <span className="min-w-0 flex-1 truncate font-mono text-xs font-medium text-foreground">
            {fileName}
          </span>
        )}
        <DiffStat
          added={stats.added}
          removed={stats.removed}
          formatValue={formatValue}
          labels={text}
          className="ml-auto shrink-0"
        />
      </div>
      {rows.length === 0 ? (
        <p
          data-testid="diff-preview-empty"
          data-slot="diff-preview-empty"
          className="m-0 px-3 py-4 text-center text-xs text-muted-foreground"
        >
          {text.empty}
        </p>
      ) : (
        <PreviewBody rows={rows} hiddenCount={hiddenCount} more={text.more} />
      )}
    </div>
  );
};
const renderDiffStatTrigger = ({
  added,
  removed,
  size,
  formatValue,
  labels,
}: Pick<DiffStatPreviewProps, "added" | "removed" | "size" | "formatValue" | "labels">) => (
  <span
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 触发器必须可聚焦：键盘聚焦是浮层打开的无障碍硬性通道
    tabIndex={0}
    className="inline-flex cursor-default rounded-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
  >
    <DiffStat
      added={added}
      removed={removed}
      size={size}
      formatValue={formatValue}
      labels={labels}
    />
  </span>
);

const nativeSpanProps = (props: DiffStatPreviewProps) => {
  const {
    added: _added,
    removed: _removed,
    hunks: _hunks,
    fileName: _fileName,
    size: _size,
    delay: _delay,
    closeDelay: _closeDelay,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    maxLines: _maxLines,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
};

export const DiffStatPreview = (props: DiffStatPreviewProps) => {
  // 与 DiffStat 一致：没有变更时整体不渲染（预览无从谈起）
  if (props.added <= 0 && props.removed <= 0) return null;

  return (
    <span
      data-slot="diff-stat-preview"
      className={cn("inline-flex", props.className)}
      {...nativeSpanProps(props)}
    >
      <PreviewCard
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={props.onOpenChange}
        delay={props.delay ?? DIFF_STAT_PREVIEW_DELAY_MS}
        closeDelay={props.closeDelay ?? DIFF_STAT_PREVIEW_CLOSE_DELAY_MS}
        side="bottom"
        align="start"
        sideOffset={6}
        className="p-0"
        trigger={renderDiffStatTrigger(props)}
      >
        <DiffPreviewCard
          hunks={props.hunks}
          fileName={props.fileName}
          maxLines={props.maxLines}
          formatValue={props.formatValue}
          labels={props.labels}
        />
      </PreviewCard>
    </span>
  );
};
/** 默认千分位分组格式化：与运行环境区域设置无关，需本地化时经 formatValue 覆盖 */
export const formatDiffCount = (value: number): string =>
  String(Math.max(0, Math.trunc(value))).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export const DiffStat = ({
  added,
  removed,
  size,
  formatValue = formatDiffCount,
  labels,
  className,
  ...props
}: DiffStatProps) => {
  const safeAdded = Math.max(0, Math.trunc(added));
  const safeRemoved = Math.max(0, Math.trunc(removed));
  // 两侧都为零时不占位：增删统计是「有变更才有意义」的微件
  if (safeAdded === 0 && safeRemoved === 0) return null;

  const addedLabel = formatValue(safeAdded);
  const removedLabel = formatValue(safeRemoved);
  const summary = labels?.summary ?? DEFAULT_DIFF_STAT_LABELS.summary;

  return (
    <span data-slot="diff-stat" className={cn(diffStatVariants({ size }), className)} {...props}>
      <span data-slot="diff-stat-summary" className="sr-only">
        {summary(safeAdded, safeRemoved)}
      </span>
      <span data-slot="diff-stat-numbers" aria-hidden="true" className="contents">
        {safeAdded > 0 && (
          <span data-slot="diff-stat-added" className={DIFF_STAT_ADDED_CLASS}>
            +{addedLabel}
          </span>
        )}
        {safeRemoved > 0 && (
          <span data-slot="diff-stat-removed" className={DIFF_STAT_REMOVED_CLASS}>
            -{removedLabel}
          </span>
        )}
      </span>
    </span>
  );
};

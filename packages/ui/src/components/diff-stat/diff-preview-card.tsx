"use client";

/**
 * DiffPreviewCard：悬浮 diff 预览卡。
 * 设计灵感来自 monocode（MIT License）与 t3code（MIT License）的 diff 行渲染，刻意克制：
 * 只做增删底色、左侧色条与双列行号，不做语法高亮——
 * 预览卡的职责是「快速辨认改了哪里」，关键字高亮对扫读没有决定性帮助，还会引入正则复杂度。
 */
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import type {
  DiffHunk,
  DiffLineType,
  DiffPreviewCardProps,
  DiffStatLabels,
} from "./diff-stat.types.js";
import { DiffStat } from "./diff-stat.js";
import {
  DEFAULT_DIFF_STAT_LABELS,
  DIFF_PREVIEW_CARD_CLASS,
  DIFF_PREVIEW_HEADER_CLASS,
  DIFF_PREVIEW_HUNK_GAP_CLASS,
  DIFF_PREVIEW_LINENO_CLASS,
  DIFF_PREVIEW_MARKER_STYLE,
  DIFF_PREVIEW_MORE_CLASS,
  DIFF_PREVIEW_ROW_BASE_CLASS,
  DIFF_PREVIEW_ROW_STYLE,
  DIFF_PREVIEW_SCROLL_CLASS,
  DIFF_PREVIEW_DEFAULT_MAX_LINES,
} from "./diff-stat.variants.js";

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

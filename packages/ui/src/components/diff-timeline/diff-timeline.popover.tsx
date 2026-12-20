/**
 * DiffTimeline 的悬停/键盘差异浮层：始终挂载的 polite 状态区，打开时显示文件、时间、
 * 累计增删与本次差异行，并根据锚点位置自动左右翻转、限制在图表宽度内。
 */
import { cn } from "@matt-ui/utils";
import type { CSSProperties } from "react";
import type { PreparedEdit } from "./diff-timeline.model.js";
import { DiffCount, DiffPath } from "./diff-timeline.parts.js";
import type {
  DiffTimelineLabels,
  DiffTimelineLine,
  DiffTimelineLineType,
} from "./diff-timeline.types.js";
import { formatClock, splitFilePath } from "./diff-timeline.utils.js";
import { DIFF_TIMELINE_CHART } from "./diff-timeline.variants.js";

const LINE_STYLE: Record<DiffTimelineLineType, { bg: string; tint: string; mark: string }> = {
  add: { bg: "bg-success/12", tint: "text-success", mark: "+" },
  remove: { bg: "bg-destructive/10", tint: "text-destructive", mark: "−" },
  context: { bg: "", tint: "text-muted-foreground", mark: " " },
};

const DiffPopoverLine = ({ line }: { line: DiffTimelineLine }) => {
  const style = LINE_STYLE[line.type] ?? LINE_STYLE.context;
  return (
    <code className={cn("flex w-full min-w-0 items-center whitespace-nowrap", style.bg)}>
      <span
        aria-hidden="true"
        className={cn("w-[18px] shrink-0 text-center select-none", style.tint)}
      >
        {style.mark}
      </span>
      <span className="min-w-0 flex-1 truncate">{line.content}</span>
    </code>
  );
};

const PopoverStat = ({
  label,
  total,
  delta,
  sign,
  tone,
  formatValue,
}: {
  label: string;
  total: number;
  delta: number;
  sign: "+" | "−";
  tone: "add" | "remove";
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "flex min-h-9 flex-col justify-center pl-[9px]",
      tone === "add"
        ? "shadow-[inset_2px_0_0_0_var(--dt-add)]"
        : "shadow-[inset_2px_0_0_0_var(--dt-del)]",
    )}
  >
    <dt className="m-0 text-xs leading-[18px] text-muted-foreground">{label}</dt>
    <dd className="m-0 flex items-baseline justify-between gap-2 leading-[18px] tabular-nums">
      <b className="text-[13px] font-medium text-foreground">
        <DiffCount value={total} sign="none" formatValue={formatValue} />
      </b>
      <span
        className={cn("text-xs font-medium", tone === "add" ? "text-success" : "text-destructive")}
      >
        <DiffCount value={delta} sign={sign} formatValue={formatValue} />
      </span>
    </dd>
  </div>
);

interface DiffPopoverBodyProps {
  edit: PreparedEdit;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
  formatDuration?: (seconds: number) => string;
}

const DiffPopoverBody = ({ edit, labels, formatValue, formatDuration }: DiffPopoverBodyProps) => {
  const path = splitFilePath(edit.file);
  return (
    <div
      data-slot="diff-timeline-popover-body"
      className="rounded-xl border border-solid border-border/80 bg-popover p-2.5 text-popover-foreground shadow-lg dark:border-white/10"
    >
      <p className="m-0 flex items-baseline justify-between gap-2 text-xs leading-[18px] font-medium">
        <DiffPath
          file={edit.file}
          folder={path.folder}
          base={path.base}
          className="min-w-0 truncate"
        />
        <span className="shrink-0 font-normal text-muted-foreground tabular-nums">
          {formatDuration ? formatDuration(edit.at) : formatClock(edit.at)}
        </span>
      </p>
      <dl className="m-0 mt-1.5 flex flex-col gap-1 border-t border-solid border-border/70 pt-1.5">
        <PopoverStat
          label={labels.added}
          total={edit.cumulativeAdded}
          delta={edit.added}
          sign="+"
          tone="add"
          formatValue={formatValue}
        />
        <PopoverStat
          label={labels.removed}
          total={edit.cumulativeRemoved}
          delta={edit.removed}
          sign="−"
          tone="remove"
          formatValue={formatValue}
        />
      </dl>
      {edit.diff.length > 0 ? (
        <pre
          aria-label={labels.changedLines}
          className="m-0 mt-2 max-h-[72px] overflow-hidden rounded-[5px] bg-foreground/[0.035] py-0 font-mono text-[10.5px] leading-[18px] text-foreground whitespace-pre ring-1 ring-border/70 ring-inset dark:bg-white/[0.04]"
        >
          {edit.diff.map((line, index) => (
            <DiffPopoverLine key={index} line={line} />
          ))}
        </pre>
      ) : null}
    </div>
  );
};

const resolvePopoverLeft = (percent: number): string => {
  const width = DIFF_TIMELINE_CHART.popoverWidth;
  if (percent > 62) {
    return `max(0px, min(calc(${percent.toFixed(2)}% - ${width + 14}px), calc(100% - ${width}px)))`;
  }
  return `max(0px, min(calc(${percent.toFixed(2)}% + 14px), calc(100% - ${width}px)))`;
};

/** 始终挂载的礼貌播报区：关闭时只保留空状态节点，打开时定位在图表上方 */
export const DiffTimelinePopover = ({
  edit,
  duration,
  labels,
  formatValue,
  formatDuration,
}: {
  edit: PreparedEdit | null;
  duration: number;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
  formatDuration?: (seconds: number) => string;
}) => {
  const open = edit !== null;
  const percent = edit ? Math.max(0, Math.min(100, (edit.at / Math.max(duration, 1)) * 100)) : 0;
  const style = open ? ({ left: resolvePopoverLeft(percent) } as CSSProperties) : undefined;
  return (
    <output
      data-slot="diff-timeline-popover"
      data-open={open ? "true" : "false"}
      aria-live="polite"
      aria-atomic="true"
      style={style}
      className={
        open
          ? "pointer-events-none absolute -top-2.5 z-(--ui-z-popover) w-[236px] max-w-full"
          : "sr-only"
      }
    >
      {edit ? (
        <DiffPopoverBody
          key={edit.index}
          edit={edit}
          labels={labels}
          formatValue={formatValue}
          formatDuration={formatDuration}
        />
      ) : null}
    </output>
  );
};

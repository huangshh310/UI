/**
 * DiffTimeline 的文件列表：每行包含文件图标、路径、按编辑拆分的增删条与计数，
 * 悬停行时高亮并在图表基线标出该文件的编辑；滚动视口固定高度，超出 maxRows 后可键盘聚焦滚动。
 */
import { cn } from "@matt-ui/utils";
import type { FileAggregate, PreparedTimeline } from "./diff-timeline.model.js";
import { DiffCount, DiffFileIcon, DiffPath } from "./diff-timeline.parts.js";
import type { DiffTimelineLabels } from "./diff-timeline.types.js";
import { DIFF_TIMELINE_CHART, DIFF_TIMELINE_SCROLL_FOCUS } from "./diff-timeline.variants.js";

const PIECE_TONE = {
  add: "bg-(--dt-add)",
  remove: "bg-(--dt-del)",
} as const;

interface FileRowProps {
  item: FileAggregate;
  maxTotal: number;
  active: boolean;
  hasActive: boolean;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
  onHoverFile: (file: string | null) => void;
}

const DiffBarPieces = ({ item }: { item: FileAggregate }) => (
  <>
    {item.edits.map((edit) => {
      const editTotal = edit.added + edit.removed;
      if (editTotal <= 0) return null;
      return (
        <span
          key={edit.index}
          className="flex h-1.5 min-w-0"
          style={{ flexGrow: editTotal, flexBasis: 0 }}
        >
          {edit.added > 0 ? (
            <i
              data-slot="diff-timeline-bar-piece"
              data-kind="add"
              className={cn("h-full min-w-px", PIECE_TONE.add)}
              style={{ flexGrow: edit.added, flexBasis: 0 }}
            />
          ) : null}
          {edit.removed > 0 ? (
            <i
              data-slot="diff-timeline-bar-piece"
              data-kind="remove"
              className={cn("h-full min-w-px", PIECE_TONE.remove)}
              style={{ flexGrow: edit.removed, flexBasis: 0 }}
            />
          ) : null}
        </span>
      );
    })}
  </>
);

const FileBar = ({
  item,
  maxTotal,
  active,
}: {
  item: FileAggregate;
  maxTotal: number;
  active: boolean;
}) => {
  if (item.binary) {
    return (
      <span data-slot="diff-timeline-bar" className="flex h-full items-center opacity-70">
        <span
          data-slot="diff-timeline-bar-piece"
          data-kind="binary"
          className="size-1.5 rounded-full bg-muted-foreground/50"
        />
      </span>
    );
  }
  const total = item.added + item.removed;
  const widthPercent = maxTotal > 0 ? Math.min(100, (total / maxTotal) * 100) : 0;
  return (
    <span
      data-slot="diff-timeline-bar"
      className={cn(
        "flex h-full items-center gap-0.5 transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
        active ? "opacity-100" : "opacity-75",
      )}
      style={{ width: `${widthPercent}%` }}
    >
      <DiffBarPieces item={item} />
    </span>
  );
};

const FileRowCounts = ({
  item,
  labels,
  formatValue,
}: {
  item: FileAggregate;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
}) => (
  <span className="flex items-center justify-end gap-1.5 text-xs leading-4 font-medium tabular-nums">
    {item.binary ? (
      <span className="font-normal text-muted-foreground">{labels.binary}</span>
    ) : (
      <>
        <span className="min-w-6 text-right text-[color-mix(in_oklab,var(--ui-success)_80%,var(--ui-card-foreground))]">
          <DiffCount value={item.added} sign="+" formatValue={formatValue} />
        </span>
        <span className="min-w-6 text-right text-[color-mix(in_oklab,var(--ui-destructive)_80%,var(--ui-card-foreground))]">
          <DiffCount value={item.removed} sign="−" formatValue={formatValue} />
        </span>
      </>
    )}
  </span>
);

const FileRow = ({
  item,
  maxTotal,
  active,
  hasActive,
  labels,
  formatValue,
  onHoverFile,
}: FileRowProps) => (
  <li
    data-slot="diff-timeline-file"
    data-file={item.file}
    data-active={active ? "true" : "false"}
    onPointerEnter={() => onHoverFile(item.file)}
    onPointerLeave={() => onHoverFile(null)}
    className={cn(
      "grid h-[30px] grid-cols-[14px_minmax(0,1fr)_46%_auto] items-center gap-2 rounded-lg px-[9px]",
      "transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
      hasActive && !active ? "[&_[data-slot=diff-timeline-bar]]:opacity-40" : "opacity-100",
    )}
  >
    <DiffFileIcon kind={item.kind} />
    <DiffPath
      file={item.file}
      folder={item.folder}
      base={item.base}
      className="truncate text-[12.5px] leading-[18px]"
    />
    <FileBar item={item} maxTotal={maxTotal} active={active} />
    <FileRowCounts item={item} labels={labels} formatValue={formatValue} />
  </li>
);

interface FileListContentProps {
  timeline: PreparedTimeline;
  height: number;
  activeFile: string | undefined;
  maxTotal: number;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
  onHoverFile: (file: string | null) => void;
}

const FileListContent = (props: FileListContentProps) => {
  const { timeline, height, activeFile, maxTotal, labels, formatValue, onHoverFile } = props;
  const activeIndex = activeFile
    ? timeline.files.findIndex((item) => item.file === activeFile)
    : -1;
  return (
    <div className="relative">
      {activeIndex >= 0 ? (
        <span
          aria-hidden="true"
          data-slot="diff-timeline-wash"
          className="pointer-events-none absolute inset-x-0 top-0 h-[30px] rounded-lg bg-foreground/[0.018] transition-transform duration-(--ui-duration-normal) ease-out motion-reduce:transition-none dark:bg-foreground/[0.02]"
          style={{ transform: `translateY(${activeIndex * DIFF_TIMELINE_CHART.rowHeight}px)` }}
        />
      ) : null}
      {timeline.files.length > 0 ? (
        <ul aria-label={labels.filesLabel} className="relative m-0 grid list-none p-0">
          {timeline.files.map((item) => (
            <FileRow
              key={item.file}
              item={item}
              maxTotal={maxTotal}
              active={item.file === activeFile}
              hasActive={Boolean(activeFile)}
              labels={labels}
              formatValue={formatValue}
              onHoverFile={onHoverFile}
            />
          ))}
        </ul>
      ) : (
        <p
          className="m-0 flex items-center justify-center px-4 text-center text-xs text-muted-foreground"
          style={{ minHeight: height }}
        >
          {labels.noFileChanges}
        </p>
      )}
    </div>
  );
};

export const DiffTimelineFiles = ({
  timeline,
  maxRows,
  activeFile,
  labels,
  formatValue,
  onHoverFile,
}: {
  timeline: PreparedTimeline;
  maxRows: number;
  activeFile: string | undefined;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
  onHoverFile: (file: string | null) => void;
}) => {
  const height = maxRows * DIFF_TIMELINE_CHART.rowHeight;
  const scrollable = timeline.files.length > maxRows;
  const maxTotal = timeline.files.reduce(
    (max, item) => Math.max(max, item.added + item.removed),
    0,
  );
  return (
    <div
      data-slot="diff-timeline-file-list"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG scrollable-region-focusable 要求滚动文件列表可键盘聚焦
      tabIndex={scrollable ? 0 : undefined}
      className={cn(
        "relative mx-2 overflow-y-auto overscroll-contain [scrollbar-width:thin]",
        scrollable && DIFF_TIMELINE_SCROLL_FOCUS,
      )}
      style={{ height }}
    >
      <FileListContent
        timeline={timeline}
        height={height}
        activeFile={activeFile}
        maxTotal={maxTotal}
        labels={labels}
        formatValue={formatValue}
        onHoverFile={onHoverFile}
      />
    </div>
  );
};

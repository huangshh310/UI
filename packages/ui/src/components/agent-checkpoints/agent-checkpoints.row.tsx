import { cn } from "@matt-ui/utils";
import { Folder, RotateCcw } from "lucide-react";
import type { KeyboardEvent } from "react";
import type { CheckpointNode } from "./agent-checkpoints.model.js";
import type { AgentCheckpointsLabels, Checkpoint } from "./agent-checkpoints.types.js";
import { checkpointButton, rowHeight } from "./agent-checkpoints.variants.js";

const rowLabel = (node: CheckpointNode, current: boolean, labels: AgentCheckpointsLabels) => {
  const { point, attempt, active } = node;
  const path = current
    ? labels.currentPosition
    : active
      ? labels.currentPath
      : labels.historyBranch;
  const status = point.status ?? "done";
  const state = status === "running" || status === "done" ? labels.statuses[status] : undefined;
  return labels.rowAnnouncement(attempt, state, path);
};

const PointTitle = ({ node, labels }: { node: CheckpointNode; labels: AgentCheckpointsLabels }) => {
  const { point, attempt, fork } = node;
  const failed = point.status === "failed";
  return (
    <>
      {point.icon && (
        <span
          aria-hidden="true"
          className={cn(
            "hidden size-[18px] shrink-0 place-items-center rounded-md border border-solid border-border bg-card shadow-xs @min-[300px]:grid [&_svg]:size-3",
            !node.active && "opacity-60",
          )}
        >
          {point.icon}
        </span>
      )}
      <span
        className="min-w-0 truncate"
        data-running={point.status === "running" || undefined}
        title={point.title}
      >
        {point.title}
      </span>
      {(failed || point.status === "stopped") && (
        <span
          className={cn(
            "shrink-0 rounded-md px-1.5 text-[10px] font-medium leading-4",
            failed ? "bg-destructive-soft text-destructive" : "bg-muted text-muted-foreground",
          )}
        >
          {failed ? labels.statuses.failed : labels.statuses.stopped}
        </span>
      )}
      {fork && (
        <span className="hidden shrink-0 rounded-md bg-muted/70 px-1.5 text-[10px] leading-4 text-muted-foreground @min-[340px]:inline">
          {labels.attemptBadge(attempt)}
        </span>
      )}
    </>
  );
};

const PointMeta = ({
  point,
  showRewind,
  formatDate,
  labels,
}: {
  point: Checkpoint;
  showRewind: boolean;
  formatDate: (ms: number) => string;
  labels: AgentCheckpointsLabels;
}) => (
  <span className="ml-auto grid shrink-0 items-center text-xs text-muted-foreground tabular-nums">
    <span
      className={cn(
        "col-start-1 row-start-1 flex items-center justify-end gap-3",
        showRewind &&
          "group-hover/checkpoint:opacity-0 group-focus-visible/checkpoint:opacity-0 [@media(hover:none)]:pr-7",
      )}
    >
      {point.files !== undefined && (
        <span className="hidden items-center gap-1 text-[11px] @min-[400px]:inline-flex">
          <Folder aria-hidden="true" className="size-2.5 fill-current" />{" "}
          {labels.fileCount(point.files)}
        </span>
      )}
      {point.at !== undefined && <span className="min-w-9 text-right">{formatDate(point.at)}</span>}
    </span>
    {showRewind && (
      <span className="invisible col-start-1 row-start-1 inline-flex h-[22px] items-center justify-self-end gap-1 rounded-md border border-solid border-border bg-card px-2 font-medium text-foreground shadow-xs group-hover/checkpoint:visible group-focus-visible/checkpoint:visible [@media(hover:none)]:visible [@media(hover:none)]:px-1">
        <RotateCcw aria-hidden="true" className="size-3" />
        <span className="[@media(hover:none)]:sr-only">{labels.rewind}</span>
      </span>
    )}
  </span>
);

interface PointRowProps {
  node: CheckpointNode;
  current: boolean;
  tabbable: boolean;
  interactive: boolean;
  showRewind: boolean;
  onSelect: (point: Checkpoint) => void;
  formatDate: (ms: number) => string;
  navigate: (event: KeyboardEvent<HTMLButtonElement>, index: number) => void;
  focus: (id: string) => void;
  labels: AgentCheckpointsLabels;
}

export const PointRow = (props: PointRowProps) => {
  const {
    node,
    current,
    tabbable,
    interactive,
    showRewind,
    onSelect,
    formatDate,
    navigate,
    focus,
    labels,
  } = props;
  const { point, active } = node;
  return (
    <li
      data-slot="checkpoint-row"
      data-active={active}
      className="flex min-w-0 items-center"
      style={{ height: rowHeight }}
    >
      <button
        type="button"
        aria-current={current ? "step" : undefined}
        aria-disabled={!interactive}
        className={cn(
          checkpointButton,
          "h-[26px] @max-[300px]:gap-1 @max-[300px]:px-0.5 @max-[300px]:text-xs",
          !active && "text-muted-foreground",
          interactive
            ? "cursor-pointer hover:bg-muted/60 focus-visible:bg-muted/60"
            : "cursor-default",
        )}
        tabIndex={tabbable ? 0 : -1}
        onFocus={() => focus(point.id)}
        onKeyDown={(event) => navigate(event, node.index)}
        onClick={() => interactive && onSelect(point)}
      >
        <PointTitle node={node} labels={labels} />
        <PointMeta point={point} showRewind={showRewind} formatDate={formatDate} labels={labels} />
        <span className="sr-only">{rowLabel(node, current, labels)}</span>
      </button>
    </li>
  );
};

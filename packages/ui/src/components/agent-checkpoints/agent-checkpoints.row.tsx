import { cn } from "@matt-ui/utils";
import { Folder, RotateCcw } from "lucide-react";
import type { KeyboardEvent } from "react";
import type { CheckpointNode } from "./agent-checkpoints.model.js";
import type { Checkpoint } from "./agent-checkpoints.types.js";
import { checkpointButton, rowHeight } from "./agent-checkpoints.variants.js";

const statusText = { done: "已完成", running: "运行中", failed: "失败", stopped: "已停止" };
const rowLabel = (node: CheckpointNode, current: boolean) => {
  const { point, attempt, active } = node;
  const path = current ? "当前位置" : active ? "当前路径" : "历史分支";
  const status = point.status ?? "done";
  const state = status === "running" || status === "done" ? `${statusText[status]}，` : "";
  return `第 ${attempt} 次尝试，${state}${path}`;
};

const PointTitle = ({ node }: { node: CheckpointNode }) => {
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
            failed ? "bg-destructive/5 text-destructive" : "bg-muted text-muted-foreground",
          )}
        >
          {failed ? "失败" : "已停止"}
        </span>
      )}
      {fork && (
        <span className="hidden shrink-0 rounded-md bg-muted/70 px-1.5 text-[10px] leading-4 text-muted-foreground @min-[340px]:inline">
          尝试 {attempt}
        </span>
      )}
    </>
  );
};

const PointMeta = ({
  point,
  canRewind,
  formatTime,
}: {
  point: Checkpoint;
  canRewind: boolean;
  formatTime: (ms: number) => string;
}) => (
  <span className="ml-auto grid shrink-0 items-center text-xs text-muted-foreground tabular-nums">
    <span
      className={cn(
        "col-start-1 row-start-1 flex items-center justify-end gap-3",
        canRewind &&
          "group-hover/checkpoint:opacity-0 group-focus-visible/checkpoint:opacity-0 [@media(hover:none)]:pr-7",
      )}
    >
      {point.files !== undefined && (
        <span className="hidden items-center gap-1 text-[11px] @min-[400px]:inline-flex">
          <Folder aria-hidden="true" className="size-2.5 fill-current" /> {point.files} 个文件
        </span>
      )}
      {point.at !== undefined && <span className="min-w-9 text-right">{formatTime(point.at)}</span>}
    </span>
    {canRewind && (
      <span className="invisible col-start-1 row-start-1 inline-flex h-[22px] items-center justify-self-end gap-1 rounded-md border border-solid border-border bg-card px-2 font-medium text-foreground shadow-xs group-hover/checkpoint:visible group-focus-visible/checkpoint:visible [@media(hover:none)]:visible [@media(hover:none)]:px-1">
        <RotateCcw aria-hidden="true" className="size-3" />
        <span className="[@media(hover:none)]:sr-only">回退</span>
      </span>
    )}
  </span>
);

interface PointRowProps {
  node: CheckpointNode;
  current: boolean;
  tabbable: boolean;
  onRewind: ((point: Checkpoint) => void) | undefined;
  formatTime: (ms: number) => string;
  navigate: (event: KeyboardEvent<HTMLButtonElement>, index: number) => void;
  focus: (id: string) => void;
}

export const PointRow = ({
  node,
  current,
  tabbable,
  onRewind,
  formatTime,
  navigate,
  focus,
}: PointRowProps) => {
  const { point, active } = node;
  const canRewind = !current && !!onRewind;
  const label = rowLabel(node, current);
  return (
    <li data-active={active} className="flex min-w-0 items-center" style={{ height: rowHeight }}>
      <button
        type="button"
        aria-current={current ? "step" : undefined}
        aria-disabled={!canRewind}
        className={cn(
          checkpointButton,
          "h-[26px] @max-[300px]:gap-1 @max-[300px]:px-0.5 @max-[300px]:text-xs",
          !active && "text-muted-foreground",
          canRewind
            ? "cursor-pointer hover:bg-muted/60 focus-visible:bg-muted/60"
            : "cursor-default",
        )}
        tabIndex={tabbable ? 0 : -1}
        onFocus={() => focus(point.id)}
        onKeyDown={(event) => navigate(event, node.index)}
        onClick={() => {
          if (canRewind) onRewind(point);
        }}
      >
        <PointTitle node={node} />
        <PointMeta point={point} canRewind={canRewind} formatTime={formatTime} />
        <span className="sr-only">{label}</span>
      </button>
    </li>
  );
};

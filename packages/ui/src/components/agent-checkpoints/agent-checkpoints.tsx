"use client";

import { cn } from "@matt-ui/utils";
import { GitMerge } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CheckpointGraph } from "./agent-checkpoints.graph.js";
import { checkpointHistory, type CheckpointHistory } from "./agent-checkpoints.model.js";
import { PointRow } from "./agent-checkpoints.row.js";
import type { AgentCheckpointsProps } from "./agent-checkpoints.types.js";
import {
  agentCheckpointsVariants,
  checkpointMotion,
  rowHeight,
} from "./agent-checkpoints.variants.js";

const elapsed = (ms: number) =>
  `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;
const dollars = (amount: number) => `$${amount.toFixed(2)}`;

const useCheckpointList = ({ nodes, current }: CheckpointHistory) => {
  const scroll = useRef<HTMLDivElement>(null);
  const [focused, focus] = useState<string>();
  const tabStop =
    focused !== undefined && nodes.some((node) => node.point.id === focused)
      ? focused
      : current?.point.id;
  const index = current?.index;
  useEffect(() => {
    const el = scroll.current;
    if (!el || index === undefined) return;
    const top = index * rowHeight;
    if (top < el.scrollTop) el.scrollTop = top;
    else if (top + rowHeight > el.scrollTop + el.clientHeight)
      el.scrollTop = top + rowHeight - el.clientHeight;
  }, [index]);
  const navigate = (event: KeyboardEvent<HTMLButtonElement>, from: number) => {
    let next = from;
    switch (event.key) {
      case "ArrowUp":
        next = Math.max(0, from - 1);
        break;
      case "ArrowDown":
        next = Math.min(nodes.length - 1, from + 1);
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = nodes.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    scroll.current?.querySelectorAll("button")[next]?.focus();
  };
  return { scroll, focus, tabStop, navigate };
};

interface HistoryListProps {
  history: CheckpointHistory;
  title: string;
  onRewind: AgentCheckpointsProps["onRewind"];
  formatTime: (ms: number) => string;
}
const HistoryList = ({ history, title, onRewind, formatTime }: HistoryListProps) => {
  const { scroll, focus, tabStop, navigate } = useCheckpointList(history);
  if (!history.current)
    return <p className="m-0 px-4 py-3 text-xs text-muted-foreground">暂无检查点</p>;
  return (
    <div
      ref={scroll}
      data-slot="checkpoint-scroll"
      className="mx-1.5 overflow-y-auto overscroll-contain"
      style={{ maxHeight: rowHeight * 14 }}
    >
      <div className="flex items-start">
        <CheckpointGraph history={history} />
        <ol aria-label={title} className="m-0 min-w-0 flex-1 list-none p-0">
          {history.nodes.map((node) => (
            <PointRow
              key={node.point.id}
              node={node}
              current={node === history.current}
              tabbable={tabStop === node.point.id}
              focus={focus}
              navigate={navigate}
              onRewind={onRewind}
              formatTime={formatTime}
            />
          ))}
        </ol>
      </div>
    </div>
  );
};

export const AgentCheckpoints = ({
  checkpoints,
  head,
  title = "检查点",
  task,
  onRewind,
  formatTime = elapsed,
  formatCost = dollars,
  className,
  ...props
}: AgentCheckpointsProps) => {
  const history = useMemo(() => checkpointHistory(checkpoints, head), [checkpoints, head]);
  const { attempts, cost } = history;
  return (
    <div
      data-slot="agent-checkpoints"
      className={cn(agentCheckpointsVariants, className)}
      {...props}
    >
      <div className="flex min-h-[38px] items-center gap-1 px-2 pt-1 @min-[300px]:gap-2 @min-[300px]:px-4">
        <GitMerge
          aria-hidden="true"
          className="hidden size-3.5 shrink-0 rotate-180 text-muted-foreground @min-[300px]:block"
        />
        <span className="min-w-0 truncate font-semibold" title={title}>
          {title}
        </span>
        {task && (
          <span
            className="hidden min-w-0 truncate text-muted-foreground @min-[380px]:inline"
            title={task}
          >
            {task}
          </span>
        )}
        <output
          aria-live="polite"
          className="ml-auto text-right text-[11px] leading-4 text-muted-foreground tabular-nums @min-[340px]:shrink-0 @min-[420px]:text-xs"
        >
          {`${checkpoints.length} 个检查点`}
          {attempts > 1 && ` · ${attempts} 次尝试`}
          {cost !== undefined && ` · ${formatCost(cost)}`}
        </output>
      </div>
      <HistoryList history={history} title={title} onRewind={onRewind} formatTime={formatTime} />
      <style>{checkpointMotion}</style>
    </div>
  );
};

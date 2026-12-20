"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { CheckpointGraph } from "./agent-checkpoints.graph.js";
import type { CheckpointHistory } from "./agent-checkpoints.model.js";
import { PointRow } from "./agent-checkpoints.row.js";
import type { AgentCheckpointsLabels, Checkpoint } from "./agent-checkpoints.types.js";
import { rowHeight } from "./agent-checkpoints.variants.js";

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
    else if (top + rowHeight > el.scrollTop + el.clientHeight) {
      el.scrollTop = top + rowHeight - el.clientHeight;
    }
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

export interface HistoryListProps {
  history: CheckpointHistory;
  listLabel: string;
  hasRewind: boolean;
  hasHeadSelect: boolean;
  onSelect: (point: Checkpoint) => void;
  formatDate: (ms: number) => string;
  labels: AgentCheckpointsLabels;
}

export const HistoryList = ({
  history,
  listLabel,
  hasRewind,
  hasHeadSelect,
  onSelect,
  formatDate,
  labels,
}: HistoryListProps) => {
  const { scroll, focus, tabStop, navigate } = useCheckpointList(history);
  return (
    <div
      ref={scroll}
      data-slot="checkpoint-scroll"
      className="mx-1.5 overflow-y-auto overscroll-contain"
      style={{ maxHeight: rowHeight * 14 }}
    >
      <div className="flex items-start">
        <CheckpointGraph history={history} />
        <ol aria-label={listLabel} className="m-0 min-w-0 flex-1 list-none p-0">
          {history.nodes.map((node) => {
            const current = node === history.current;
            const interactive = !current && (hasRewind || hasHeadSelect);
            return (
              <PointRow
                key={node.point.id}
                node={node}
                current={current}
                tabbable={tabStop === node.point.id}
                interactive={interactive}
                showRewind={!current && hasRewind}
                focus={focus}
                navigate={navigate}
                onSelect={onSelect}
                formatDate={formatDate}
                labels={labels}
              />
            );
          })}
        </ol>
      </div>
    </div>
  );
};

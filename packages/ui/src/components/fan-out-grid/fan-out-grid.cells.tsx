/**
 * FanoutGrid 的网格格子与悬浮详情。
 */
import { cn } from "@matt-ui/utils";
import type { Ref } from "react";
import { fanoutTaskMeta, type FanoutTipPlacement } from "./fan-out-grid.model.js";
import type { FanoutGridLabels, FanoutTask, FanoutTaskStatus } from "./fan-out-grid.types.js";
import {
  FANOUT_GRID_STATUS_META,
  fanoutGridCell,
  fanoutGridShine,
  fanoutGridTip,
  fanoutGridTipError,
  fanoutGridTipHead,
  fanoutGridTipLabel,
  fanoutGridTipMeta,
  fanoutGridTipPill,
  fanoutGridTipResult,
} from "./fan-out-grid.variants.js";

interface FanoutGridCellsProps {
  tasks: readonly FanoutTask[];
  activeIndex: number | null;
  pinned: boolean;
  filter: FanoutTaskStatus | null;
  onHover: (index: number) => void;
  onLeave: (index: number) => void;
  onClickCell: (index: number) => void;
}

export function FanoutGridCells(props: FanoutGridCellsProps) {
  const { tasks, activeIndex, pinned, filter, onHover, onLeave, onClickCell } = props;
  return tasks.map((task, index) => {
    const isActive = activeIndex === index;
    const meta = FANOUT_GRID_STATUS_META[task.status];
    return (
      <span
        key={task.id}
        aria-hidden="true"
        data-slot="fan-out-grid-cell"
        data-status={task.status}
        data-index={index}
        data-on={isActive ? "true" : undefined}
        data-pinned={isActive && pinned ? "true" : undefined}
        data-dim={filter !== null && task.status !== filter ? "true" : undefined}
        className={cn(fanoutGridCell, meta.cell)}
        onPointerEnter={() => onHover(index)}
        onPointerLeave={() => onLeave(index)}
        onClick={() => onClickCell(index)}
      >
        {task.status === "running" && (
          <span data-slot="fan-out-grid-shine" aria-hidden="true" className={fanoutGridShine} />
        )}
      </span>
    );
  });
}

interface FanoutGridTooltipProps {
  id: string;
  task: FanoutTask;
  now: number;
  labels: FanoutGridLabels;
  formatCost: (amount: number) => string;
  formatDuration?: (ms: number) => string;
  placement: FanoutTipPlacement | null;
  tooltipRef: Ref<HTMLDivElement>;
}

export function FanoutGridTooltip(props: FanoutGridTooltipProps) {
  const { id, task, now, labels, formatCost, formatDuration, placement, tooltipRef } = props;
  const meta = FANOUT_GRID_STATUS_META[task.status];
  const metaText = fanoutTaskMeta(task, now, formatCost, labels, formatDuration);
  return (
    <div
      ref={tooltipRef}
      id={id}
      role="tooltip"
      data-slot="fan-out-grid-tip"
      data-status={task.status}
      data-side={placement?.side ?? "below"}
      className={fanoutGridTip}
      style={{ left: placement?.left ?? 8, top: placement?.top ?? 8 }}
    >
      <span className={fanoutGridTipHead}>
        <span className={fanoutGridTipLabel} dir="auto">
          {task.label}
        </span>
        <span className={cn(fanoutGridTipPill, meta.pill)}>{labels.statuses[task.status]}</span>
      </span>
      {metaText && (
        <span className={fanoutGridTipMeta} dir="auto">
          {metaText}
        </span>
      )}
      {task.error && (
        <span className={fanoutGridTipError} dir="auto">
          {task.error}
        </span>
      )}
      {task.result && (
        <span className={fanoutGridTipResult} dir="auto">
          {task.result}
        </span>
      )}
    </div>
  );
}

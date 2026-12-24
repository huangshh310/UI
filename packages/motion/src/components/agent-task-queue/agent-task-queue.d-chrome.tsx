"use client";

import { cn } from "@matt-ui/utils";
import { ChevronDown } from "lucide-react";
import { DigitRoller, TaskQueuePixelMark } from "./agent-task-queue.b-parts.js";
import type { TaskQueueAgent, TaskQueueRenderContext } from "./agent-task-queue.types.js";
import { ATQ_CLS } from "./agent-task-queue.variants.js";

export interface TaskQueueHeaderProps {
  agent?: TaskQueueAgent;
  agentName: string;
  waitingCount: number;
  working: boolean;
  isOpen: boolean;
  ctx: TaskQueueRenderContext;
  onToggleOpen: () => void;
}

export function TaskQueueHeader({
  agent,
  agentName,
  waitingCount,
  working,
  isOpen,
  ctx,
  onToggleOpen,
}: TaskQueueHeaderProps) {
  return (
    <div data-slot="atq-header" className={ATQ_CLS.header}>
      <div className={ATQ_CLS.headerLeft}>
        <TaskQueuePixelMark agent={agent} working={working} />
        <h3 className={ATQ_CLS.agentName}>{agentName}</h3>
        <span data-slot="atq-waiting" className={ATQ_CLS.waitingText}>
          <DigitRoller
            value={waitingCount}
            reducedMotion={ctx.reducedMotion}
            slot="atq-waiting-count"
          />
          <span>{ctx.labels.waitingSuffix}</span>
        </span>
      </div>
      {waitingCount > 0 ? (
        <button
          type="button"
          data-slot="atq-toggle-btn"
          aria-expanded={isOpen}
          aria-controls={ctx.stageId}
          onClick={onToggleOpen}
          className={ATQ_CLS.toggleBtn}
        >
          <span>{isOpen ? ctx.labels.collapseStack : ctx.labels.showAll}</span>
          <ChevronDown
            size={13}
            strokeWidth={2}
            aria-hidden="true"
            className={cn(
              "transition-transform duration-(--ui-duration-normal) motion-reduce:transition-none",
              isOpen && "rotate-180",
            )}
          />
        </button>
      ) : null}
    </div>
  );
}

export interface TaskQueueFooterProps {
  completedToday: number;
  held: boolean;
  ctx: TaskQueueRenderContext;
}

export function TaskQueueFooter({ completedToday, held, ctx }: TaskQueueFooterProps) {
  return (
    <div data-slot="atq-footer" className={ATQ_CLS.footer}>
      <span data-slot="atq-done-today" className={ATQ_CLS.doneToday}>
        <DigitRoller
          value={completedToday}
          reducedMotion={ctx.reducedMotion}
          slot="atq-done-count"
        />
        <span>{ctx.labels.doneTodaySuffix}</span>
      </span>
      <output
        data-slot="atq-footer-status"
        data-held={held ? "true" : "false"}
        className={cn(
          ATQ_CLS.footerOutput,
          held ? "font-medium text-foreground" : "text-muted-foreground",
        )}
      >
        {held ? ctx.labels.pausedWhileBrowsing : ctx.labels.serialExecution}
      </output>
    </div>
  );
}

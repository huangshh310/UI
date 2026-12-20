"use client";

import { DataState, type DataStatus, type DataStatusProps } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { ChevronRight, ClipboardList } from "lucide-react";
import { type RefObject, useEffect, useState } from "react";
import { type ResolvedLabels, TaskRow } from "./running-now.ring.js";
import type { RunningTask } from "./running-now.types.js";
import {
  rnFooterBtn,
  rnHeader,
  rnHeading,
  rnListFrame,
  rnPopover,
} from "./running-now.variants.js";

export interface TaskCounts {
  running: number;
  needsYou: number;
  paused: number;
  total: number;
}

export function summarizeTasks(tasks: readonly RunningTask[]): TaskCounts {
  let running = 0;
  let needsYou = 0;
  let paused = 0;
  for (const task of tasks) {
    if (task.state === "running") running += 1;
    else if (task.state === "needs-you") needsYou += 1;
    else if (task.state === "paused") paused += 1;
  }
  return { running, needsYou, paused, total: tasks.length };
}

export function buildAnnouncement(counts: TaskCounts, labels: ResolvedLabels): string {
  const parts: string[] = [];
  if (counts.running > 0) parts.push(`${counts.running} ${labels.running}`);
  if (counts.needsYou > 0) parts.push(`${counts.needsYou} ${labels.needsYou}`);
  if (parts.length > 0) return parts.join("，");
  if (counts.paused > 0) return `${counts.paused} ${labels.paused}`;
  return labels.idle;
}

function ActiveCounts({ counts, labels }: { counts: TaskCounts; labels: ResolvedLabels }) {
  return (
    <>
      {counts.running > 0 && (
        <span className="inline-flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block h-2.5 w-2.5 rounded-full border-[1.75px] border-context-tool"
          />
          <span className="font-semibold tabular-nums">{counts.running}</span>
          <span className="text-muted-foreground max-[24rem]:sr-only">{labels.running}</span>
        </span>
      )}
      {counts.running > 0 && counts.needsYou > 0 && (
        <span aria-hidden="true" className="text-muted-foreground">
          ·
        </span>
      )}
      {counts.needsYou > 0 && (
        <span className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="inline-block h-2 w-2 rounded-full bg-context-tools" />
          <span className="font-semibold tabular-nums">{counts.needsYou}</span>
          <span className="text-muted-foreground max-[24rem]:sr-only">{labels.needsYou}</span>
        </span>
      )}
    </>
  );
}

export function TriggerSummary({ counts, labels }: { counts: TaskCounts; labels: ResolvedLabels }) {
  if (counts.running > 0 || counts.needsYou > 0) {
    return <ActiveCounts counts={counts} labels={labels} />;
  }
  if (counts.paused > 0) {
    return (
      <span className="inline-flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="inline-block h-2 w-2 rounded-full bg-muted-foreground"
        />
        <span className="font-semibold tabular-nums">{counts.paused}</span>
        <span className="text-muted-foreground">{labels.paused}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-muted-foreground">
      <span
        aria-hidden="true"
        className="inline-block h-2 w-2 rounded-full border border-muted-foreground"
      />
      <span>{labels.idle}</span>
    </span>
  );
}

export interface PopoverProps {
  id: string;
  status: DataStatus;
  stateProps: Omit<DataStatusProps, "status">;
  headingId: string;
  align: "start" | "end";
  tasks: readonly RunningTask[];
  labels: ResolvedLabels;
  panelRef: RefObject<HTMLDialogElement | null>;
  onPause?: (id: string) => void;
  onResume?: (id: string) => void;
  onOpen?: (id: string) => void;
  onOpenAll?: () => void;
}

function PopoverTaskList(
  props: Pick<PopoverProps, "tasks" | "labels" | "onPause" | "onResume" | "onOpen">,
) {
  const { tasks, labels, onPause, onResume, onOpen } = props;
  return (
    <ul
      data-slot="running-now-list"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 列表容器支持键盘滚动浏览超长后台任务清单
      tabIndex={0}
      className={rnListFrame}
    >
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          labels={labels}
          onPause={onPause}
          onResume={onResume}
          onOpen={onOpen}
        />
      ))}
    </ul>
  );
}

function useViewportShift(panelRef: RefObject<HTMLDialogElement | null>) {
  const [shiftX, setShiftX] = useState(0);

  useEffect(() => {
    const update = () => {
      const el = panelRef.current;
      if (!el) return;
      el.style.transform = "";
      const rect = el.getBoundingClientRect();
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const gutter = 12;
      if (rect.left < gutter) setShiftX(Math.ceil(gutter - rect.left));
      else if (rect.right > vw - gutter) setShiftX(Math.floor(vw - gutter - rect.right));
      else setShiftX(0);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [panelRef]);

  return shiftX;
}

export function RunningNowPopover(props: PopoverProps) {
  const { id, headingId, align, tasks, labels, panelRef, onOpenAll, status, stateProps } = props;
  const alignCls = align === "start" ? "start-0 end-auto" : "end-0 start-auto";
  const shiftX = useViewportShift(panelRef);

  return (
    <dialog
      id={id}
      ref={panelRef}
      open
      data-slot="running-now-popover"
      aria-labelledby={headingId}
      style={shiftX !== 0 ? { transform: `translateX(${shiftX}px)` } : undefined}
      className={cn(rnPopover, alignCls)}
    >
      <div data-slot="running-now-header" className={rnHeader}>
        <p id={headingId} className={rnHeading}>
          {labels.heading}
          {status === "success" && (
            <span className="ml-1.5 font-normal text-muted-foreground tabular-nums">
              {tasks.length}
            </span>
          )}
        </p>
      </div>
      <DataState status={status} labels={labels} skeletonRows={3} className="p-2" {...stateProps}>
        <PopoverTaskList
          tasks={tasks}
          labels={labels}
          onPause={props.onPause}
          onResume={props.onResume}
          onOpen={props.onOpen}
        />
      </DataState>
      {onOpenAll && (
        <button
          type="button"
          data-slot="running-now-open-all"
          onClick={onOpenAll}
          className={rnFooterBtn}
        >
          <span className="inline-flex items-center gap-2">
            <ClipboardList size={14} aria-hidden="true" className="text-muted-foreground" />
            <span>{labels.openAll}</span>
          </span>
          <ChevronRight size={14} aria-hidden="true" className="text-muted-foreground" />
        </button>
      )}
    </dialog>
  );
}

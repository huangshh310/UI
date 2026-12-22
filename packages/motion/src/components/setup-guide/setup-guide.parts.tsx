"use client";

import { cn } from "@matt-ui/utils";
import { Ban, ChevronDown, Circle, Minimize2, Maximize2, X } from "lucide-react";
import { motion } from "motion/react";
import { isGroupComplete } from "./setup-guide.model.js";
import type { ReactNode } from "react";
import type {
  SetupGroup,
  SetupGuideLabels,
  SetupGuideSurface,
  SetupTask,
} from "./setup-guide.types.js";
import { sgEditBtn } from "./setup-guide.variants.js";

interface SetupHeaderProps {
  titleId: string;
  title: ReactNode;
  minimized: boolean;
  labels: SetupGuideLabels;
  onEdit?: () => void;
  onToggleMinimize: () => void;
  onClose?: () => void;
}

const headerIconBtn =
  "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-muted hover:text-foreground";

const SetupHeaderActions = ({
  minimized,
  labels,
  onEdit,
  onToggleMinimize,
  onClose,
}: Omit<SetupHeaderProps, "titleId" | "title">) => (
  <div className="flex shrink-0 items-center gap-1">
    {onEdit && (
      <button type="button" onClick={onEdit} className={sgEditBtn}>
        {labels.edit}
      </button>
    )}
    <button
      type="button"
      aria-label={minimized ? labels.expand : labels.collapse}
      aria-expanded={!minimized}
      onClick={onToggleMinimize}
      className={headerIconBtn}
    >
      {minimized ? (
        <Maximize2 className="size-3.5" aria-hidden="true" />
      ) : (
        <Minimize2 className="size-3.5" aria-hidden="true" />
      )}
    </button>
    {onClose && (
      <button type="button" aria-label={labels.close} onClick={onClose} className={headerIconBtn}>
        <X className="size-3.5" aria-hidden="true" />
      </button>
    )}
  </div>
);

export const SetupHeader = ({ titleId, title, ...actions }: SetupHeaderProps) => (
  <div data-slot="setup-guide-header" className="flex items-center justify-between gap-2">
    <p id={titleId} className="m-0 truncate text-sm font-semibold text-foreground">
      {title}
    </p>
    <SetupHeaderActions {...actions} />
  </div>
);

const DoneCheckIcon = ({ reducedMotion }: { reducedMotion: boolean }) => (
  <motion.span
    aria-hidden="true"
    initial={reducedMotion ? false : { scale: 0.72 }}
    animate={{ scale: 1 }}
    transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 28 }}
    className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-(--ui-trail) text-white"
  >
    <svg viewBox="0 0 12 12" fill="none" className="size-2.5">
      <motion.path
        d="M2.5 6.2 4.8 8.5 9.5 3.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }}
      />
    </svg>
  </motion.span>
);

const TaskIcon = ({
  done,
  locked,
  surface,
  reducedMotion,
}: {
  done: boolean;
  locked: boolean;
  surface: SetupGuideSurface;
  reducedMotion: boolean;
}) => {
  if (done) return <DoneCheckIcon reducedMotion={reducedMotion} />;
  if (locked) {
    return surface === "classic" ? (
      <Ban className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    ) : (
      <span
        aria-hidden="true"
        className="inline-block size-4 shrink-0 rounded-full border border-dashed border-muted-foreground/70"
      />
    );
  }
  return surface === "classic" ? (
    <span
      aria-hidden="true"
      className="inline-block size-4 shrink-0 rounded-full bg-muted-foreground/25"
    />
  ) : (
    <Circle className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
  );
};

const SetupTaskRow = ({
  task,
  done,
  locked,
  surface,
  reducedMotion,
  onToggle,
}: {
  task: SetupTask;
  done: boolean;
  locked: boolean;
  surface: SetupGuideSurface;
  reducedMotion: boolean;
  onToggle: () => void;
}) => (
  <li data-slot="setup-guide-task">
    <button
      type="button"
      disabled={locked}
      aria-pressed={done}
      onClick={onToggle}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
        locked ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:bg-card/80",
      )}
    >
      <TaskIcon done={done} locked={locked} surface={surface} reducedMotion={reducedMotion} />
      <span
        className={cn(
          "min-w-0 flex-1 truncate transition-colors",
          done ? "text-muted-foreground line-through" : "text-foreground",
        )}
      >
        {task.label}
      </span>
    </button>
  </li>
);

interface GroupAccordionProps {
  group: SetupGroup;
  expanded: boolean;
  doneSet: ReadonlySet<string>;
  surface: SetupGuideSurface;
  reducedMotion: boolean;
  onToggleExpand: () => void;
  onToggleTask: (taskId: string) => void;
}

const SetupGroupTaskList = ({
  p,
  firstPendingIdx,
}: {
  p: GroupAccordionProps;
  firstPendingIdx: number;
}) => (
  <div
    aria-hidden={!p.expanded}
    className={cn(
      "grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
      p.expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
    )}
  >
    <div className="overflow-hidden">
      <ul className="m-0 mt-1 grid list-none gap-0.5 p-0">
        {p.group.tasks.map((task, idx) => {
          const done = p.doneSet.has(task.id);
          const locked = !done && firstPendingIdx >= 0 && idx > firstPendingIdx;
          return (
            <SetupTaskRow
              key={task.id}
              task={task}
              done={done}
              locked={!p.expanded || locked}
              surface={p.surface}
              reducedMotion={p.reducedMotion}
              onToggle={() => p.onToggleTask(task.id)}
            />
          );
        })}
      </ul>
    </div>
  </div>
);

export const SetupGroupAccordion = (p: GroupAccordionProps) => {
  const complete = isGroupComplete(p.group, p.doneSet);
  const firstPendingIdx = p.group.tasks.findIndex((t) => !p.doneSet.has(t.id));

  return (
    <div
      data-slot="setup-guide-group"
      data-expanded={p.expanded ? "true" : "false"}
      data-complete={complete ? "true" : "false"}
      className={cn("rounded-xl transition-colors", p.expanded ? "bg-muted/55 p-2" : "px-2 py-1")}
    >
      <button
        type="button"
        aria-expanded={p.expanded}
        onClick={p.onToggleExpand}
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-1 py-1 text-left font-medium transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <span className={cn("truncate text-foreground", complete && "line-through")}>
          {p.group.title}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
            p.expanded && "rotate-180",
          )}
        />
      </button>
      <SetupGroupTaskList p={p} firstPendingIdx={firstPendingIdx} />
    </div>
  );
};

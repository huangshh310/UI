"use client";

import { cn } from "@matt-ui/utils";
import { CircleDot } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  AVATAR_TONES,
  computeRingSegments,
  getMemberInitial,
  TONE_COLOR_MAP,
} from "./project-card.model.js";
import type {
  ProjectCardSurface,
  ProjectMember,
  ProjectOption,
  ProjectTask,
} from "./project-card.types.js";

export const SegmentedProgressRing = ({
  tasks,
  hoveredTaskId,
  filterMember,
  surface,
}: {
  tasks: readonly ProjectTask[];
  hoveredTaskId: string | null;
  filterMember: string | null;
  surface: ProjectCardSurface;
}) => {
  const doneCount = tasks.filter((t) => t.done).length;
  const segments = computeRingSegments(tasks.length, 15);
  const activeStroke = surface === "classic" ? "var(--ui-foreground)" : "var(--ui-trail)";

  return (
    <div
      aria-label={`已完成 ${doneCount} / ${tasks.length}`}
      className="relative inline-flex size-9 shrink-0 items-center justify-center"
    >
      <svg viewBox="0 0 36 36" className="size-9 -rotate-90" aria-hidden="true">
        {segments.map((seg, idx) => {
          const task = tasks[idx];
          const isHovered = task && task.id === hoveredTaskId;
          const isDimmed = Boolean(filterMember && task?.assignee !== filterMember);
          return (
            <circle
              key={seg.index}
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke={task?.done ? activeStroke : "var(--ui-border)"}
              strokeWidth={isHovered ? 3.5 : 2.6}
              strokeLinecap="round"
              strokeDasharray={seg.dashArray}
              strokeDashoffset={seg.dashOffset}
              opacity={isDimmed ? 0.25 : 1}
              className="transition-all duration-(--ui-duration-fast)"
            />
          );
        })}
      </svg>
      <span className="absolute text-xs font-semibold text-foreground">{doneCount}</span>
    </div>
  );
};

export const MemberAvatarGroup = ({
  members,
  filterMember,
  onToggleMember,
}: {
  members: readonly ProjectMember[];
  filterMember: string | null;
  onToggleMember: (name: string) => void;
}) => (
  <div className="flex shrink-0 items-center -space-x-1.5">
    {members.map((member, idx) => {
      const tone = AVATAR_TONES[idx % AVATAR_TONES.length]!;
      const active = filterMember === member.name;
      return (
        <button
          key={member.name}
          type="button"
          title={member.name}
          aria-label={`筛选 ${member.name}`}
          aria-pressed={active}
          onClick={(e) => {
            e.stopPropagation();
            onToggleMember(member.name);
          }}
          style={{
            backgroundColor: `color-mix(in srgb, ${tone} 20%, var(--ui-card))`,
          }}
          className={cn(
            "relative inline-flex size-6 cursor-pointer items-center justify-center rounded-full border-2 border-card text-[11px] font-semibold text-foreground transition-transform hover:z-10 hover:scale-105 focus-visible:outline-2 focus-visible:outline-ring",
            active && "z-10 ring-2 ring-ring",
          )}
        >
          {getMemberInitial(member.name)}
        </button>
      );
    })}
  </div>
);

export const StatusPickerPanel = ({
  statuses,
  activeStatusId,
  onSelect,
}: {
  statuses: readonly ProjectOption[];
  activeStatusId: string;
  onSelect: (id: string) => void;
}) => (
  <div className="flex flex-wrap gap-1.5 border-t border-border/70 px-3 py-2">
    {statuses.map((opt) => {
      const tone = TONE_COLOR_MAP[opt.tone ?? "gray"];
      const active = opt.id === activeStatusId;
      return (
        <button
          key={opt.id}
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(opt.id)}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-medium transition-colors",
            active
              ? "border-border bg-accent text-foreground"
              : "border-border/60 bg-card text-muted-foreground hover:bg-muted/60 hover:text-foreground",
          )}
        >
          <span style={{ color: tone }} className="inline-flex shrink-0" aria-hidden="true">
            {opt.icon ?? <CircleDot className="size-2.5" />}
          </span>
          <span>{opt.label}</span>
        </button>
      );
    })}
  </div>
);

const AnimatedTaskCheck = ({
  done,
  checkedBg,
  reducedMotion,
}: {
  done: boolean;
  checkedBg: string;
  reducedMotion: boolean;
}) => {
  if (!done) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex size-4 shrink-0 rounded-full border border-muted-foreground/45 transition-colors group-hover/row:border-foreground/60"
      />
    );
  }
  return (
    <motion.span
      aria-hidden="true"
      initial={reducedMotion ? false : { scale: 0.72 }}
      animate={{ scale: 1 }}
      transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 28 }}
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center rounded-full",
        checkedBg,
      )}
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
};

const SubtaskRow = ({
  task,
  dimmed,
  checkedBg,
  reducedMotion,
  onToggleTask,
  onHoverTask,
}: {
  task: ProjectTask;
  dimmed: boolean;
  checkedBg: string;
  reducedMotion: boolean;
  onToggleTask: (id: string) => void;
  onHoverTask: (id: string | null) => void;
}) => (
  <li className={cn(dimmed && "opacity-35")}>
    <button
      type="button"
      aria-pressed={Boolean(task.done)}
      onClick={() => onToggleTask(task.id)}
      onMouseEnter={() => onHoverTask(task.id)}
      onMouseLeave={() => onHoverTask(null)}
      onFocus={() => onHoverTask(task.id)}
      onBlur={() => onHoverTask(null)}
      className="group/row flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 text-left transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span className="flex min-w-0 items-center gap-2">
        <AnimatedTaskCheck
          done={Boolean(task.done)}
          checkedBg={checkedBg}
          reducedMotion={reducedMotion}
        />
        <span
          className={cn(
            "truncate transition-colors",
            task.done ? "text-muted-foreground line-through" : "text-foreground",
          )}
        >
          {task.label}
        </span>
      </span>
    </button>
  </li>
);

export const SubtasksList = ({
  tasks,
  filterMember,
  surface,
  reducedMotion,
  onToggleTask,
  onHoverTask,
}: {
  tasks: readonly ProjectTask[];
  filterMember: string | null;
  surface: ProjectCardSurface;
  reducedMotion: boolean;
  onToggleTask: (id: string) => void;
  onHoverTask: (id: string | null) => void;
}) => {
  const checkedBg =
    surface === "classic" ? "bg-foreground text-background" : "bg-(--ui-trail) text-white";
  return (
    <ul className="m-0 grid list-none gap-0.5 border-t border-border/70 px-2.5 py-2">
      {tasks.map((task) => (
        <SubtaskRow
          key={task.id}
          task={task}
          dimmed={Boolean(filterMember && task.assignee !== filterMember)}
          checkedBg={checkedBg}
          reducedMotion={reducedMotion}
          onToggleTask={onToggleTask}
          onHoverTask={onHoverTask}
        />
      ))}
    </ul>
  );
};

interface ProjectExpandBodyProps {
  open: boolean;
  pickingStatus: boolean;
  statuses: readonly ProjectOption[];
  activeStatusId: string;
  tasks: readonly ProjectTask[];
  filterMember: string | null;
  surface: ProjectCardSurface;
  reducedMotion: boolean;
  onSelectStatus: (id: string) => void;
  onToggleTask: (id: string) => void;
  onHoverTask: (id: string | null) => void;
}

export const ProjectExpandBody = (p: ProjectExpandBodyProps) => (
  <AnimatePresence initial={false}>
    {p.open && (
      <motion.div
        initial={p.reducedMotion ? false : { height: 0, opacity: 0 }}
        animate={{ height: "auto", opacity: 1 }}
        exit={p.reducedMotion ? undefined : { height: 0, opacity: 0 }}
        transition={p.reducedMotion ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }}
        className="overflow-hidden"
      >
        {p.pickingStatus && (
          <StatusPickerPanel
            statuses={p.statuses}
            activeStatusId={p.activeStatusId}
            onSelect={p.onSelectStatus}
          />
        )}
        <SubtasksList
          tasks={p.tasks}
          filterMember={p.filterMember}
          surface={p.surface}
          reducedMotion={p.reducedMotion}
          onToggleTask={p.onToggleTask}
          onHoverTask={p.onHoverTask}
        />
      </motion.div>
    )}
  </AnimatePresence>
);

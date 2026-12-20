// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** ProjectCard：可折叠展开的项目进度卡片，支持分段圆环进度、成员筛选、原位状态切换与子任务勾选。 */

import { cn } from "@/lib/utils";
import { ArrowRight, CircleDot } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useEffect, useState } from "react";

export const pcRoot = [
  "group/pc @container/pc box-border grid grid-cols-1 min-w-0 w-full max-w-[21rem] overflow-hidden font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "rounded-[14px] bg-card shadow-[0_0_0_1px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.06)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_10px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[20px] data-[surface=classic]:bg-muted/85 data-[surface=classic]:p-1 data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_4px_14px_rgba(0,0,0,0.07)]",
].join(" ");

export const pcInner = [
  "grid grid-cols-1 min-w-0 bg-card",
  "group-data-[surface=classic]/pc:rounded-2xl group-data-[surface=classic]/pc:border group-data-[surface=classic]/pc:border-border/75 group-data-[surface=classic]/pc:shadow-2xs",
].join(" ");

export const pcFooter = [
  "flex items-center justify-between gap-2 border-t border-border/70 px-3.5 py-2.5 text-xs text-muted-foreground",
  "group-data-[surface=classic]/pc:border-t-0 group-data-[surface=classic]/pc:px-3 group-data-[surface=classic]/pc:py-2",
].join(" ");

export const pcActionBtn = [
  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-border/80 bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/pc:rounded-full group-data-[surface=classic]/pc:border-transparent group-data-[surface=classic]/pc:bg-foreground group-data-[surface=classic]/pc:px-3 group-data-[surface=classic]/pc:text-background group-data-[surface=classic]/pc:hover:opacity-90",
].join(" ");
export type ProjectCardSurface = "clean" | "classic";

export type ProjectStatusTone = "red" | "amber" | "green" | "blue" | "violet" | "gray";

export interface ProjectTask {
  id: string;
  label: string;
  done?: boolean;
  assignee?: string;
}

export interface ProjectOption {
  id: string;
  label: string;
  tone?: ProjectStatusTone;
  icon?: ReactNode;
}

export interface ProjectMember {
  name: string;
  avatar?: string;
}

export interface ProjectCardProps extends Omit<ComponentProps<"article">, "title"> {
  title: string;
  tasks: ProjectTask[];
  onTasksChange?: (tasks: ProjectTask[]) => void;
  status?: string;
  statuses?: ProjectOption[];
  onStatusChange?: (id: string) => void;
  due?: string;
  members?: ProjectMember[];
  action?: { label: string; onClick: () => void };
  hint?: ReactNode;
  trigger?: "hover" | "click";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  surface?: ProjectCardSurface;
}
const ProjectFooter = ({
  hint,
  action,
  surface,
}: {
  hint: ReactNode;
  action?: { label: string; onClick: () => void };
  surface: ProjectCardSurface;
}) => (
  <div className={pcFooter}>
    <span className="min-w-0 truncate">{hint}</span>
    {action && (
      <button type="button" onClick={action.onClick} className={pcActionBtn}>
        <span>{action.label}</span>
        {surface === "classic" && <ArrowRight className="size-3" aria-hidden="true" />}
      </button>
    )}
  </div>
);
export const DEFAULT_PROJECT_STATUSES: ProjectOption[] = [
  { id: "todo", label: "待开始", tone: "gray" },
  { id: "in-progress", label: "进行中", tone: "amber" },
  { id: "in-review", label: "评审中", tone: "violet" },
  { id: "done", label: "已完成", tone: "green" },
];

const TONE_COLOR_MAP: Record<ProjectStatusTone, string> = {
  red: "var(--ui-destructive)",
  amber: "var(--ui-context-tools)",
  green: "var(--ui-context-summary)",
  blue: "var(--ui-trail)",
  violet: "var(--ui-context-file)",
  gray: "var(--ui-muted-foreground)",
};

const AVATAR_TONES = [
  "var(--ui-context-summary)",
  "var(--ui-context-file)",
  "var(--ui-trail)",
  "var(--ui-context-tools)",
  "var(--ui-context-user)",
] as const;

export function getMemberInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.slice(0, 1).toUpperCase() : "?";
}

export function computeRingSegments(count: number, radius = 15) {
  const safeCount = Math.max(1, count);
  const circumference = 2 * Math.PI * radius;
  const gap = safeCount > 1 ? 3 : 0;
  const segmentLen = Math.max(2, circumference / safeCount - gap);
  return Array.from({ length: safeCount }, (_, idx) => ({
    index: idx,
    dashArray: `${segmentLen} ${circumference - segmentLen}`,
    dashOffset: -(idx * (segmentLen + gap)),
  }));
}

export function computeCardHint(
  tasks: readonly ProjectTask[],
  filterMember: string | null,
): string {
  if (filterMember) {
    const owned = tasks.filter((t) => t.assignee === filterMember);
    const done = owned.filter((t) => t.done).length;
    return `${filterMember} · 已完成 ${done}/${owned.length}`;
  }
  const left = tasks.filter((t) => !t.done).length;
  return left === 0 ? "全部完成" : `剩余 ${left} 项`;
}
const SegmentedProgressRing = ({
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

const MemberAvatarGroup = ({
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

const StatusPickerPanel = ({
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

const SubtasksList = ({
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

const ProjectExpandBody = (p: ProjectExpandBodyProps) => (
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
function stripProjectCardProps(props: ProjectCardProps) {
  const {
    title: _t,
    tasks: _tk,
    onTasksChange: _ot,
    status: _s,
    statuses: _ss,
    onStatusChange: _os,
    due: _d,
    members: _m,
    action: _a,
    hint: _h,
    trigger: _tr,
    open: _o,
    defaultOpen: _do,
    onOpenChange: _oo,
    surface: _sf,
    className: _c,
    ...rest
  } = props;
  return rest;
}

interface CardHeadProps {
  title: string;
  due?: string;
  tasks: readonly ProjectTask[];
  statusOption: ProjectOption;
  members?: ProjectCardProps["members"];
  filterMember: string | null;
  hoveredTaskId: string | null;
  surface: "clean" | "classic";
  onToggleOpen: () => void;
  onToggleStatusPicker: () => void;
  onToggleMember: (name: string) => void;
}

const ProjectStatusTrigger = ({
  option,
  onClick,
}: {
  option: ProjectOption;
  onClick: () => void;
}) => {
  const toneColor = TONE_COLOR_MAP[option.tone ?? "gray"];
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ backgroundColor: `color-mix(in srgb, ${toneColor} 14%, transparent)` }}
      className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-foreground transition-opacity hover:opacity-85"
    >
      <span aria-hidden="true" style={{ color: toneColor }} className="inline-flex items-center">
        {option.icon ?? <CircleDot className="size-3" />}
      </span>
      <span>{option.label}</span>
    </button>
  );
};

const ProjectCardHead = (p: CardHeadProps) => (
  <div className="flex items-center justify-between gap-2.5 px-3.5 py-3">
    <div className="flex min-w-0 items-center gap-2.5">
      <SegmentedProgressRing
        tasks={p.tasks}
        hoveredTaskId={p.hoveredTaskId}
        filterMember={p.filterMember}
        surface={p.surface}
      />
      <div className="min-w-0">
        <button
          type="button"
          onClick={p.onToggleOpen}
          className="block max-w-full cursor-pointer truncate border-0 bg-transparent p-0 text-left font-semibold text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          {p.title}
        </button>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <ProjectStatusTrigger option={p.statusOption} onClick={p.onToggleStatusPicker} />
          {p.due && <span className="text-[11px] text-muted-foreground">截止 {p.due}</span>}
        </div>
      </div>
    </div>
    {p.members && p.members.length > 0 && (
      <MemberAvatarGroup
        members={p.members}
        filterMember={p.filterMember}
        onToggleMember={p.onToggleMember}
      />
    )}
  </div>
);

function useEscapeClose(
  isOpen: boolean,
  pickingStatus: boolean,
  onClosePicker: () => void,
  onCloseCard: () => void,
) {
  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (pickingStatus) onClosePicker();
      else onCloseCard();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  });
}

function useProjectCardState(props: ProjectCardProps, statuses: readonly ProjectOption[]) {
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const [innerTasks, setInnerTasks] = useState(props.tasks);
  const [innerStatus, setInnerStatus] = useState(props.status ?? statuses[0]?.id ?? "in-progress");
  const [pickingStatus, setPickingStatus] = useState(false);
  const [filterMember, setFilterMember] = useState<string | null>(null);
  const [hoveredTaskId, setHoveredTaskId] = useState<string | null>(null);

  const isOpen = props.open ?? innerOpen;
  const currentTasks = props.onTasksChange ? props.tasks : innerTasks;
  const currentStatusId = props.status ?? innerStatus;

  const setOpen = (next: boolean) => {
    if (props.open === undefined) setInnerOpen(next);
    if (!next) setPickingStatus(false);
    props.onOpenChange?.(next);
  };
  const closePicker = () => setPickingStatus(false);
  const toggleTask = (id: string) => {
    const updated = currentTasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    if (!props.onTasksChange) setInnerTasks(updated);
    props.onTasksChange?.(updated);
  };
  const selectStatus = (id: string) => {
    if (props.status === undefined) setInnerStatus(id);
    props.onStatusChange?.(id);
    setPickingStatus(false);
  };
  const toggleStatusPicker = () => {
    if (!isOpen) setOpen(true);
    setPickingStatus((prev) => !prev);
  };
  const toggleMember = (name: string) => setFilterMember((prev) => (prev === name ? null : name));

  return {
    isOpen,
    setOpen,
    closePicker,
    currentTasks,
    toggleTask,
    currentStatusId,
    selectStatus,
    pickingStatus,
    toggleStatusPicker,
    filterMember,
    toggleMember,
    hoveredTaskId,
    setHoveredTaskId,
  };
}

function ProjectCardInner({
  props,
  statuses,
  surface,
  reducedMotion,
  s,
}: {
  props: ProjectCardProps;
  statuses: readonly ProjectOption[];
  surface: ProjectCardSurface;
  reducedMotion: boolean;
  s: ReturnType<typeof useProjectCardState>;
}) {
  const statusOption = statuses.find((opt) => opt.id === s.currentStatusId) ?? statuses[0]!;
  return (
    <div className={pcInner}>
      <ProjectCardHead
        title={props.title}
        due={props.due}
        tasks={s.currentTasks}
        statusOption={statusOption}
        members={props.members}
        filterMember={s.filterMember}
        hoveredTaskId={s.hoveredTaskId}
        surface={surface}
        onToggleOpen={() => s.setOpen(!s.isOpen)}
        onToggleStatusPicker={s.toggleStatusPicker}
        onToggleMember={s.toggleMember}
      />
      <ProjectExpandBody
        open={s.isOpen}
        pickingStatus={s.pickingStatus}
        statuses={statuses}
        activeStatusId={s.currentStatusId}
        tasks={s.currentTasks}
        filterMember={s.filterMember}
        surface={surface}
        reducedMotion={reducedMotion}
        onSelectStatus={s.selectStatus}
        onToggleTask={s.toggleTask}
        onHoverTask={s.setHoveredTaskId}
      />
    </div>
  );
}

function resolveCardHint(
  props: ProjectCardProps,
  tasks: readonly ProjectTask[],
  hoveredTaskId: string | null,
  filterMember: string | null,
) {
  const hovered = hoveredTaskId ? tasks.find((t) => t.id === hoveredTaskId) : undefined;
  if (hovered?.assignee) return `负责人：${hovered.assignee}`;
  if (filterMember) return computeCardHint(tasks, filterMember);
  return props.hint ?? computeCardHint(tasks, null);
}

export function ProjectCard(props: ProjectCardProps) {
  const statuses = props.statuses ?? DEFAULT_PROJECT_STATUSES;
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const s = useProjectCardState(props, statuses);
  useEscapeClose(s.isOpen, s.pickingStatus, s.closePicker, () => s.setOpen(false));
  const hintText = resolveCardHint(props, s.currentTasks, s.hoveredTaskId, s.filterMember);
  const hoverProps =
    (props.trigger ?? "hover") === "hover"
      ? { onMouseEnter: () => s.setOpen(true), onMouseLeave: () => s.setOpen(false) }
      : {};

  return (
    <article
      aria-label={props.title}
      data-slot="project-card"
      data-surface={surface}
      data-open={String(s.isOpen)}
      className={cn(pcRoot, props.className)}
      {...hoverProps}
      {...stripProjectCardProps(props)}
    >
      <ProjectCardInner
        props={props}
        statuses={statuses}
        surface={surface}
        reducedMotion={reducedMotion}
        s={s}
      />
      {s.isOpen && <ProjectFooter hint={hintText} action={props.action} surface={surface} />}
    </article>
  );
}

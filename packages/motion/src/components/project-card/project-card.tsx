"use client";

/** ProjectCard：可折叠展开的项目进度卡片，支持分段圆环进度、成员筛选、原位状态切换与子任务勾选。 */
import { cn } from "@matt-ui/utils";
import { CircleDot } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { ProjectFooter } from "./project-card.extras.js";
import { computeCardHint, DEFAULT_PROJECT_STATUSES, TONE_COLOR_MAP } from "./project-card.model.js";
import {
  MemberAvatarGroup,
  ProjectExpandBody,
  SegmentedProgressRing,
} from "./project-card.parts.js";
import type {
  ProjectCardProps,
  ProjectCardSurface,
  ProjectOption,
  ProjectTask,
} from "./project-card.types.js";
import { pcInner, pcRoot } from "./project-card.variants.js";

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

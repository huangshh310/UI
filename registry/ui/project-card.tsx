// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ProjectCard：可折叠展开的项目进度卡片，支持分段圆环进度、成员筛选、原位状态切换与子任务勾选。
 * 数据由使用者通过 data / adapter 提供，支持加载 / 空 / 错误状态与打开项目回调。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { ArrowRight, CircleDot } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useEffect, useId, useMemo, useState } from "react";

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
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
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

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface ProjectCardData {
  title: string;
  tasks: ProjectTask[];
  /** 当前项目状态 ID（匹配 statuses 中的 id） */
  status?: string;
  /** 截止日期（Date / 时间戳 / ISO 字符串或已格式化文案） */
  due?: Date | string | number;
  members?: ProjectMember[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ProjectCardLabels extends DataStateLabels {
  defaultTitle: string;
  duePrefix: (due: string) => string;
  ringProgress: (done: number, total: number) => string;
  filterMember: (name: string) => string;
  memberProgress: (name: string, done: number, total: number) => string;
  allDone: string;
  remainingTasks: (count: number) => string;
  assigneePrefix: (name: string) => string;
  openAction: string;
}

export interface ProjectCardBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 非成功态下的卡片标题（成功态默认使用 data.title，也可由 title 覆盖） */
  title?: ReactNode;
  statuses?: ProjectOption[];
  /** 受控的当前项目业务状态 */
  projectStatus?: string;
  /** 非受控的初始项目业务状态 */
  defaultProjectStatus?: string;
  onProjectStatusChange?: (id: string) => void;
  /** 子任务勾选变更回调 */
  onTasksChange?: (tasks: ProjectTask[]) => void;
  /** 底部快捷操作回调；未提供时不渲染入口 */
  onOpenProject?: (project: ProjectCardData) => void;
  /** 覆盖底部提示区文案 */
  hint?: ReactNode;
  trigger?: "hover" | "click";
  /** 受控展开状态 */
  open?: boolean;
  /** 非受控初始展开状态 */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 受控的当前筛选成员名 */
  selectedMember?: string | null;
  /** 非受控的初始筛选成员名 */
  defaultSelectedMember?: string | null;
  onSelectedMemberChange?: (member: string | null) => void;
  /** 覆盖日期格式化（仅当 due 为可解析日期时调用） */
  formatDate?: (date: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ProjectCardLabels>;
  surface?: ProjectCardSurface;
}

export type ProjectCardProps<TSource = ProjectCardData> = ProjectCardBaseProps &
  DataSourceProps<ProjectCardData, TSource>;
const ProjectCardEmptyShell = ({
  props,
  status,
  titleId,
  view,
}: {
  props: ProjectCardBaseProps;
  status: DataStatus;
  titleId: string;
  view: ProjectCardView;
}) => (
  <div className="px-3.5 py-3">
    <p id={titleId} className="m-0 mb-2 truncate font-semibold text-foreground">
      {props.title ?? view.labels.defaultTitle}
    </p>
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={view.labels}
      skeletonRows={3}
    />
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
  <div
    data-slot="project-card-status-picker"
    className="flex flex-wrap gap-1.5 border-t border-border/70 px-3 py-2"
  >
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

const ProjectStatusTrigger = ({
  option,
  expanded,
  onClick,
}: {
  option: ProjectOption;
  expanded: boolean;
  onClick: () => void;
}) => {
  const toneColor = TONE_COLOR_MAP[option.tone ?? "gray"];
  return (
    <button
      type="button"
      aria-expanded={expanded}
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

interface CardHeadProps {
  titleId: string;
  title: ReactNode;
  dueText: string | null;
  tasks: readonly ProjectTask[];
  statusOption: ProjectOption;
  members?: readonly ProjectMember[];
  filterMember: string | null;
  hoveredTaskId: string | null;
  isOpen: boolean;
  pickingStatus: boolean;
  surface: ProjectCardSurface;
  view: ProjectCardView;
  onToggleOpen: () => void;
  onToggleStatusPicker: () => void;
  onToggleMember: (name: string) => void;
}

const ProjectCardHead = (p: CardHeadProps) => (
  <div
    data-slot="project-card-header"
    className="flex items-center justify-between gap-2.5 px-3.5 py-3"
  >
    <div className="flex min-w-0 items-center gap-2.5">
      <SegmentedProgressRing
        tasks={p.tasks}
        hoveredTaskId={p.hoveredTaskId}
        filterMember={p.filterMember}
        surface={p.surface}
        view={p.view}
      />
      <div className="min-w-0">
        <button
          id={p.titleId}
          type="button"
          aria-expanded={p.isOpen}
          onClick={p.onToggleOpen}
          className="block max-w-full cursor-pointer truncate border-0 bg-transparent p-0 text-left font-semibold text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          {p.title}
        </button>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <ProjectStatusTrigger
            option={p.statusOption}
            expanded={p.pickingStatus}
            onClick={p.onToggleStatusPicker}
          />
          {p.dueText && (
            <span className="text-[11px] text-muted-foreground">
              {p.view.labels.duePrefix(p.dueText)}
            </span>
          )}
        </div>
      </div>
    </div>
    {p.members && p.members.length > 0 && (
      <MemberAvatarGroup
        members={p.members}
        filterMember={p.filterMember}
        onToggleMember={p.onToggleMember}
        view={p.view}
      />
    )}
  </div>
);

const ProjectFooter = ({
  hint,
  actionLabel,
  onAction,
  surface,
}: {
  hint: ReactNode;
  actionLabel: string;
  onAction?: () => void;
  surface: ProjectCardSurface;
}) => (
  <div data-slot="project-card-footer" className={pcFooter}>
    <span className="min-w-0 truncate">{hint}</span>
    {onAction && (
      <button type="button" onClick={onAction} className={pcActionBtn}>
        <span>{actionLabel}</span>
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

export const DEFAULT_PROJECT_CARD_LABELS: ProjectCardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无项目数据",
  defaultTitle: "项目卡片",
  duePrefix: (due) => `截止 ${due}`,
  ringProgress: (done, total) => `已完成 ${done} / ${total}`,
  filterMember: (name) => `筛选 ${name}`,
  memberProgress: (name, done, total) => `${name} · 已完成 ${done}/${total}`,
  allDone: "全部完成",
  remainingTasks: (count) => `剩余 ${count} 项`,
  assigneePrefix: (name) => `负责人：${name}`,
  openAction: "打开项目",
};

interface ProjectCardView {
  labels: ProjectCardLabels;
  formatDate: (date: Date) => string;
  reducedMotion: boolean;
}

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

export function defaultFormatDueDate(date: Date): string {
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
}

export function formatProjectDue(
  due: Date | string | number | undefined,
  formatDate: (date: Date) => string = defaultFormatDueDate,
): string | null {
  if (due === undefined) return null;
  if (due instanceof Date) return Number.isNaN(due.getTime()) ? null : formatDate(due);
  if (typeof due === "number") {
    const parsed = new Date(due);
    return Number.isNaN(parsed.getTime()) ? null : formatDate(parsed);
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(due)) {
    const parsed = new Date(due);
    if (!Number.isNaN(parsed.getTime())) return formatDate(parsed);
  }
  return due;
}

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
  labels: ProjectCardLabels = DEFAULT_PROJECT_CARD_LABELS,
): string {
  if (filterMember) {
    const owned = tasks.filter((t) => t.assignee === filterMember);
    const done = owned.filter((t) => t.done).length;
    return labels.memberProgress(filterMember, done, owned.length);
  }
  const left = tasks.filter((t) => !t.done).length;
  return left === 0 ? labels.allDone : labels.remainingTasks(left);
}

function resolveCardHint(
  hint: ReactNode,
  tasks: readonly ProjectTask[],
  hoveredTaskId: string | null,
  filterMember: string | null,
  view: ProjectCardView,
): ReactNode {
  const hovered = hoveredTaskId ? tasks.find((t) => t.id === hoveredTaskId) : undefined;
  if (hovered?.assignee) return view.labels.assigneePrefix(hovered.assignee);
  if (filterMember) return computeCardHint(tasks, filterMember, view.labels);
  return hint ?? computeCardHint(tasks, null, view.labels);
}
const SegmentedProgressRing = ({
  tasks,
  hoveredTaskId,
  filterMember,
  surface,
  view,
}: {
  tasks: readonly ProjectTask[];
  hoveredTaskId: string | null;
  filterMember: string | null;
  surface: ProjectCardSurface;
  view: ProjectCardView;
}) => {
  const doneCount = tasks.filter((t) => t.done).length;
  const segments = computeRingSegments(tasks.length, 15);
  const activeStroke = surface === "classic" ? "var(--ui-foreground)" : "var(--ui-trail)";

  return (
    <div
      data-slot="project-card-ring"
      aria-label={view.labels.ringProgress(doneCount, tasks.length)}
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
  view,
}: {
  members: readonly ProjectMember[];
  filterMember: string | null;
  onToggleMember: (name: string) => void;
  view: ProjectCardView;
}) => (
  <div data-slot="project-card-members" className="flex shrink-0 items-center -space-x-1.5">
    {members.map((member, idx) => {
      const tone = AVATAR_TONES[idx % AVATAR_TONES.length]!;
      const active = filterMember === member.name;
      return (
        <button
          key={member.name}
          type="button"
          title={member.name}
          aria-label={view.labels.filterMember(member.name)}
          aria-pressed={active}
          onClick={(e) => {
            e.stopPropagation();
            onToggleMember(member.name);
          }}
          style={{
            backgroundColor: `color-mix(in srgb, ${tone} 20%, var(--ui-card))`,
          }}
          className={cn(
            "relative inline-flex size-6 cursor-pointer items-center justify-center rounded-full border-2 border-card text-[11px] font-semibold text-foreground transition-transform hover:z-10 hover:scale-105 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
            active && "z-10 ring-2 ring-ring",
          )}
        >
          {getMemberInitial(member.name)}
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
  <li data-slot="project-card-task" className={cn(dimmed && "opacity-35")}>
    <button
      type="button"
      aria-pressed={Boolean(task.done)}
      onClick={() => onToggleTask(task.id)}
      onMouseEnter={() => onHoverTask(task.id)}
      onMouseLeave={() => onHoverTask(null)}
      onFocus={() => onHoverTask(task.id)}
      onBlur={() => onHoverTask(null)}
      className="group/row flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 text-left transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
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
    <ul
      data-slot="project-card-tasks"
      className="m-0 grid list-none gap-0.5 border-t border-border/70 px-2.5 py-2"
    >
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
  picker?: ReactNode;
  tasks: readonly ProjectTask[];
  filterMember: string | null;
  surface: ProjectCardSurface;
  reducedMotion: boolean;
  onToggleTask: (id: string) => void;
  onHoverTask: (id: string | null) => void;
}

const ProjectExpandBody = (p: ProjectExpandBodyProps) => (
  <AnimatePresence initial={false}>
    {p.open && (
      <motion.div
        data-slot="project-card-body"
        initial={p.reducedMotion ? false : { height: 0, opacity: 0 }}
        animate={{ height: "auto", opacity: 1 }}
        exit={p.reducedMotion ? undefined : { height: 0, opacity: 0 }}
        transition={p.reducedMotion ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }}
        className="overflow-hidden"
      >
        {p.picker}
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
function stripProjectCardProps<TSource>(props: ProjectCardProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _t,
    statuses: _ss,
    projectStatus: _ps,
    defaultProjectStatus: _dps,
    onProjectStatusChange: _ops,
    onTasksChange: _ot,
    onOpenProject: _op,
    hint: _h,
    trigger: _tr,
    open: _o,
    defaultOpen: _do,
    onOpenChange: _oo,
    selectedMember: _sm,
    defaultSelectedMember: _dsm,
    onSelectedMemberChange: _osm,
    formatDate: _fd,
    labels: _l,
    surface: _sf,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function useProjectCardView(props: ProjectCardBaseProps): ProjectCardView {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({ ...DEFAULT_PROJECT_CARD_LABELS, ...props.labels }),
    [props.labels],
  );
  return { labels, formatDate: props.formatDate ?? defaultFormatDueDate, reducedMotion };
}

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
  }, [isOpen, pickingStatus, onClosePicker, onCloseCard]);
}

function useProjectTasks(
  sourceTasks: readonly ProjectTask[] | undefined,
  onTasksChange?: (tasks: ProjectTask[]) => void,
) {
  const [innerTasks, setInnerTasks] = useState<ProjectTask[] | null>(null);
  const currentTasks = onTasksChange ? (sourceTasks ?? []) : (innerTasks ?? sourceTasks ?? []);
  const toggleTask = (id: string) => {
    const updated = currentTasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
    if (!onTasksChange) setInnerTasks(updated);
    onTasksChange?.(updated);
  };
  return { currentTasks, toggleTask };
}

function useProjectStatus(
  props: ProjectCardBaseProps,
  dataStatus: string | undefined,
  statuses: readonly ProjectOption[],
) {
  const fallback = props.defaultProjectStatus ?? dataStatus ?? statuses[0]?.id ?? "in-progress";
  const [innerStatus, setInnerStatus] = useState(fallback);
  const currentStatusId = props.projectStatus ?? innerStatus;
  const selectStatus = (id: string) => {
    if (props.projectStatus === undefined) setInnerStatus(id);
    props.onProjectStatusChange?.(id);
  };
  return { currentStatusId, selectStatus };
}

function useMemberFilter(props: ProjectCardBaseProps) {
  const [innerMember, setInnerMember] = useState<string | null>(
    props.defaultSelectedMember ?? null,
  );
  const filterMember = props.selectedMember !== undefined ? props.selectedMember : innerMember;
  const toggleMember = (name: string) => {
    const next = filterMember === name ? null : name;
    if (props.selectedMember === undefined) setInnerMember(next);
    props.onSelectedMemberChange?.(next);
  };
  return { filterMember, toggleMember };
}

function useProjectCardState(
  props: ProjectCardBaseProps,
  data: ProjectCardData | undefined,
  statuses: readonly ProjectOption[],
) {
  const [innerOpen, setInnerOpen] = useState(props.defaultOpen ?? false);
  const [pickingStatus, setPickingStatus] = useState(false);
  const [hoveredTaskId, setHoveredTaskId] = useState<string | null>(null);
  const tasks = useProjectTasks(data?.tasks, props.onTasksChange);
  const stage = useProjectStatus(props, data?.status, statuses);
  const member = useMemberFilter(props);
  const isOpen = props.open ?? innerOpen;

  const setOpen = (next: boolean) => {
    if (props.open === undefined) setInnerOpen(next);
    if (!next) setPickingStatus(false);
    props.onOpenChange?.(next);
  };
  const selectStatus = (id: string) => {
    stage.selectStatus(id);
    setPickingStatus(false);
  };
  const toggleStatusPicker = () => {
    if (!isOpen) setOpen(true);
    setPickingStatus((prev) => !prev);
  };

  return {
    ...tasks,
    ...member,
    currentStatusId: stage.currentStatusId,
    selectStatus,
    isOpen,
    setOpen,
    pickingStatus,
    closePicker: () => setPickingStatus(false),
    toggleStatusPicker,
    hoveredTaskId,
    setHoveredTaskId,
  };
}

interface SettledSectionProps {
  settled: ProjectCardData;
  props: ProjectCardBaseProps;
  statuses: readonly ProjectOption[];
  surface: ProjectCardSurface;
  titleId: string;
  view: ProjectCardView;
  s: ReturnType<typeof useProjectCardState>;
}

const ProjectCardSettledInner = ({
  settled,
  props,
  statuses,
  surface,
  titleId,
  view,
  s,
}: SettledSectionProps) => {
  const statusOption = statuses.find((opt) => opt.id === s.currentStatusId) ?? statuses[0]!;
  const picker = s.pickingStatus ? (
    <StatusPickerPanel
      statuses={statuses}
      activeStatusId={s.currentStatusId}
      onSelect={s.selectStatus}
    />
  ) : undefined;
  return (
    <>
      <ProjectCardHead
        titleId={titleId}
        title={props.title ?? settled.title}
        dueText={formatProjectDue(settled.due, view.formatDate)}
        tasks={s.currentTasks}
        statusOption={statusOption}
        members={settled.members}
        filterMember={s.filterMember}
        hoveredTaskId={s.hoveredTaskId}
        isOpen={s.isOpen}
        pickingStatus={s.pickingStatus}
        surface={surface}
        view={view}
        onToggleOpen={() => s.setOpen(!s.isOpen)}
        onToggleStatusPicker={s.toggleStatusPicker}
        onToggleMember={s.toggleMember}
      />
      <ProjectExpandBody
        open={s.isOpen}
        picker={picker}
        tasks={s.currentTasks}
        filterMember={s.filterMember}
        surface={surface}
        reducedMotion={view.reducedMotion}
        onToggleTask={s.toggleTask}
        onHoverTask={s.setHoveredTaskId}
      />
    </>
  );
};

const ProjectCardFooterSlot = ({
  settled,
  props,
  s,
  surface,
  view,
}: Omit<SettledSectionProps, "statuses" | "titleId">) => {
  if (!s.isOpen) return null;
  return (
    <ProjectFooter
      hint={resolveCardHint(props.hint, s.currentTasks, s.hoveredTaskId, s.filterMember, view)}
      actionLabel={view.labels.openAction}
      onAction={props.onOpenProject ? () => props.onOpenProject?.(settled) : undefined}
      surface={surface}
    />
  );
};

function buildHoverHandlers(
  settled: ProjectCardData | undefined,
  trigger: ProjectCardBaseProps["trigger"],
  setOpen: (next: boolean) => void,
) {
  if (!settled || (trigger ?? "hover") !== "hover") return {};
  return { onMouseEnter: () => setOpen(true), onMouseLeave: () => setOpen(false) };
}

export function ProjectCard<TSource = ProjectCardData>(props: ProjectCardProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const statuses = props.statuses ?? DEFAULT_PROJECT_STATUSES;
  const surface = props.surface ?? "clean";
  const view = useProjectCardView(props);
  const titleId = useId();
  const settled = status === "success" ? data : undefined;
  const s = useProjectCardState(props, settled, statuses);
  useEscapeClose(s.isOpen, s.pickingStatus, s.closePicker, () => s.setOpen(false));

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="project-card"
      data-surface={surface}
      data-status={status}
      data-open={String(Boolean(settled && s.isOpen))}
      className={cn(pcRoot, props.className)}
      {...buildHoverHandlers(settled, props.trigger, s.setOpen)}
      {...stripProjectCardProps(props)}
    >
      <div className={pcInner}>
        {settled ? (
          <ProjectCardSettledInner
            settled={settled}
            props={props}
            statuses={statuses}
            surface={surface}
            titleId={titleId}
            view={view}
            s={s}
          />
        ) : (
          <ProjectCardEmptyShell props={props} status={status} titleId={titleId} view={view} />
        )}
      </div>
      {settled && (
        <ProjectCardFooterSlot
          settled={settled}
          props={props}
          s={s}
          surface={surface}
          view={view}
        />
      )}
    </article>
  );
}

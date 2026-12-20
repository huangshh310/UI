"use client";

/**
 * ProjectCard：可折叠展开的项目进度卡片，支持分段圆环进度、成员筛选、原位状态切换与子任务勾选。
 * 数据由使用者通过 data / adapter 提供，支持加载 / 空 / 错误状态与打开项目回调。
 */
import { resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useEffect, useId, useMemo, useState } from "react";
import {
  ProjectCardEmptyShell,
  ProjectCardHead,
  ProjectFooter,
  StatusPickerPanel,
} from "./project-card.extras.js";
import {
  DEFAULT_PROJECT_CARD_LABELS,
  DEFAULT_PROJECT_STATUSES,
  defaultFormatDueDate,
  formatProjectDue,
  resolveCardHint,
  type ProjectCardView,
} from "./project-card.model.js";
import { ProjectExpandBody } from "./project-card.parts.js";
import type {
  ProjectCardBaseProps,
  ProjectCardData,
  ProjectCardProps,
  ProjectCardSurface,
  ProjectOption,
  ProjectTask,
} from "./project-card.types.js";
import { pcInner, pcRoot } from "./project-card.variants.js";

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

// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * SetupGuide：带总进度条与按序解锁折叠分组的初始化引导面板。
 * 任务分组由使用者提供（data，可经 adapter 转换）；完成状态、展开分组与整体折叠均支持受控与非受控，
 * 组内全完成后自动划除并展开下一未完成组；编辑、关闭只触发回调。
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
import { Ban, ChevronDown, Circle, Maximize2, Minimize2, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useId, useMemo, useState } from "react";

export const sgRoot = [
  "group/sg @container/sg box-border grid grid-cols-1 min-w-0 w-full max-w-[20rem] gap-3 overflow-hidden rounded-[12px] bg-card p-4 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_2px_6px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_4px_14px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:rounded-[16px] data-[surface=classic]:p-[18px] data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_8px_24px_-8px_rgba(0,0,0,0.12)] dark:data-[surface=classic]:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_12px_30px_-8px_rgba(0,0,0,0.65)]",
].join(" ");

export const sgEditBtn = [
  "cursor-pointer border-0 bg-transparent px-1 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground",
  "group-data-[surface=classic]/sg:text-foreground group-data-[surface=classic]/sg:hover:opacity-75",
].join(" ");
export type SetupGuideSurface = "clean" | "classic";

export interface SetupTask {
  id: string;
  label: string;
  /** 非受控模式下的初始完成状态；受控时以 done 属性为准 */
  done?: boolean;
}

export interface SetupGroup {
  id: string;
  title: string;
  tasks: SetupTask[];
}

/** 组件数据模型：按顺序推进的任务分组 */
export type SetupGuideData = readonly SetupGroup[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface SetupGuideLabels extends DataStateLabels {
  /** 默认标题 */
  title: string;
  edit: string;
  expand: string;
  collapse: string;
  close: string;
  /** 进度条的无障碍名称 */
  progress: string;
  /** 完成计数 */
  count: (completed: number, total: number) => string;
}

export interface SetupGuideBaseProps
  extends Omit<ComponentProps<"article">, "onChange" | "title" | "children">, DataStatusProps {
  /** 标题，默认 labels.title；同时作为卡片的可访问名称 */
  title?: ReactNode;
  /** 受控的已完成任务 id */
  done?: readonly string[];
  /** 非受控的初始已完成任务 id；省略时取任务的 done 字段 */
  defaultDone?: readonly string[];
  /** 勾选或取消任务时回调全部已完成任务 id */
  onDoneChange?: (done: string[]) => void;
  /** 受控的展开分组 id，null 表示全部折叠 */
  openGroup?: string | null;
  /** 非受控的初始展开分组；省略时展开首个未完成分组 */
  defaultOpenGroup?: string | null;
  /** 展开分组变化时回调；组内全部完成后自动展开下一未完成组也会触发 */
  onOpenGroupChange?: (groupId: string | null) => void;
  /** 受控的整体折叠状态 */
  minimized?: boolean;
  /** 非受控的初始折叠状态 */
  defaultMinimized?: boolean;
  onMinimizedChange?: (minimized: boolean) => void;
  /** 提供时标题栏渲染编辑按钮 */
  onEdit?: () => void;
  /** 提供时标题栏渲染关闭按钮 */
  onClose?: () => void;
  surface?: SetupGuideSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<SetupGuideLabels>;
}

export type SetupGuideProps<TSource = SetupGuideData> = SetupGuideBaseProps &
  DataSourceProps<SetupGuideData, TSource>;
export const DEFAULT_SETUP_GUIDE_LABELS: SetupGuideLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无初始化任务",
  title: "初始化指南",
  edit: "编辑",
  expand: "展开引导",
  collapse: "折叠引导",
  close: "关闭引导",
  progress: "初始化完成进度",
  count: (completed, total) => `${completed}/${total}`,
};

/** 受控与非受控通用状态：value 不为 undefined 时以其为准（允许 null），变更始终回调 onChange */
const useControllable = <T,>(
  value: T | undefined,
  defaultValue: () => T,
  onChange: ((next: T) => void) | undefined,
) => {
  const [inner, setInner] = useState(defaultValue);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value === undefined ? inner : value, set] as const;
};

export function collectInitialDone(groups: readonly SetupGroup[]): string[] {
  const done: string[] = [];
  for (const g of groups) {
    for (const t of g.tasks) {
      if (t.done) done.push(t.id);
    }
  }
  return done;
}

export function isGroupComplete(group: SetupGroup, doneSet: ReadonlySet<string>): boolean {
  return group.tasks.length > 0 && group.tasks.every((t) => doneSet.has(t.id));
}

export function findFirstOpenGroup(
  groups: readonly SetupGroup[],
  doneSet: ReadonlySet<string>,
): string | null {
  const firstUnfinished = groups.find((g) => !isGroupComplete(g, doneSet));
  return firstUnfinished?.id ?? groups[0]?.id ?? null;
}

export function computeSetupProgress(groups: readonly SetupGroup[], doneSet: ReadonlySet<string>) {
  let total = 0;
  let completed = 0;
  for (const g of groups) {
    for (const t of g.tasks) {
      total += 1;
      if (doneSet.has(t.id)) completed += 1;
    }
  }
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { total, completed, pct };
}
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

const SetupHeader = ({ titleId, title, ...actions }: SetupHeaderProps) => (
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

const SetupGroupAccordion = (p: GroupAccordionProps) => {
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
/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: SetupGuideProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    done: _done,
    defaultDone: _defaultDone,
    onDoneChange: _onDoneChange,
    openGroup: _openGroup,
    defaultOpenGroup: _defaultOpenGroup,
    onOpenGroupChange: _onOpenGroupChange,
    minimized: _minimized,
    defaultMinimized: _defaultMinimized,
    onMinimizedChange: _onMinimizedChange,
    onEdit: _onEdit,
    onClose: _onClose,
    surface: _surface,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const EMPTY_GROUPS: SetupGuideData = [];

function useSetupGuideState(props: SetupGuideBaseProps, groups: SetupGuideData) {
  const [doneIds, setDoneIds] = useControllable<readonly string[]>(
    props.done,
    () => props.defaultDone ?? collectInitialDone(groups),
    props.onDoneChange ? (next) => props.onDoneChange?.([...next]) : undefined,
  );
  const doneSet = useMemo(() => new Set(doneIds), [doneIds]);
  const [openGroupId, setOpenGroupId] = useControllable<string | null>(
    props.openGroup,
    () => props.defaultOpenGroup ?? findFirstOpenGroup(groups, doneSet),
    props.onOpenGroupChange,
  );
  const [minimized, setMinimized] = useControllable(
    props.minimized,
    () => props.defaultMinimized ?? false,
    props.onMinimizedChange,
  );
  const progress = useMemo(() => computeSetupProgress(groups, doneSet), [groups, doneSet]);

  const toggleTask = (groupId: string, taskId: string) => {
    const nextSet = new Set(doneSet);
    if (nextSet.has(taskId)) nextSet.delete(taskId);
    else nextSet.add(taskId);
    setDoneIds(Array.from(nextSet));
    const group = groups.find((g) => g.id === groupId);
    if (group && isGroupComplete(group, nextSet)) {
      const nextOpen = groups.find((g) => g.id !== groupId && !isGroupComplete(g, nextSet));
      setOpenGroupId(nextOpen?.id ?? null);
    }
  };
  const toggleGroup = (groupId: string) => setOpenGroupId(openGroupId === groupId ? null : groupId);

  return { doneSet, minimized, setMinimized, openGroupId, toggleGroup, progress, toggleTask };
}

type GuideState = ReturnType<typeof useSetupGuideState>;

const SetupProgressBar = ({
  pct,
  completed,
  total,
  labels,
  reducedMotion,
}: {
  pct: number;
  completed: number;
  total: number;
  labels: SetupGuideLabels;
  reducedMotion: boolean;
}) => (
  <div data-slot="setup-guide-progress" className="flex items-center gap-2.5">
    <progress value={pct} max={100} aria-label={labels.progress} className="sr-only" />
    <div aria-hidden="true" className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
      <motion.span
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-y-0 left-0 rounded-full bg-(--ui-trail)"
      />
    </div>
    <span className="shrink-0 text-xs text-muted-foreground group-data-[surface=classic]/sg:hidden">
      {labels.count(completed, total)}
    </span>
  </div>
);

interface GuideContentProps {
  groups: SetupGuideData;
  state: GuideState;
  labels: SetupGuideLabels;
  surface: NonNullable<SetupGuideBaseProps["surface"]>;
  reducedMotion: boolean;
}

const SetupGuideContent = ({
  groups,
  state,
  labels,
  surface,
  reducedMotion,
}: GuideContentProps) => (
  <>
    <SetupProgressBar
      pct={state.progress.pct}
      completed={state.progress.completed}
      total={state.progress.total}
      labels={labels}
      reducedMotion={reducedMotion}
    />
    {!state.minimized && (
      <div data-slot="setup-guide-groups" className="grid min-w-0 grid-cols-1 gap-1">
        {groups.map((group) => (
          <SetupGroupAccordion
            key={group.id}
            group={group}
            expanded={state.openGroupId === group.id}
            doneSet={state.doneSet}
            surface={surface}
            reducedMotion={reducedMotion}
            onToggleExpand={() => state.toggleGroup(group.id)}
            onToggleTask={(taskId) => state.toggleTask(group.id, taskId)}
          />
        ))}
      </div>
    )}
  </>
);

const GuideDataRegion = ({
  props,
  status,
  ...content
}: GuideContentProps & { props: SetupGuideBaseProps; status: DataStatus }) => (
  <DataState
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={content.labels}
  >
    <SetupGuideContent {...content} />
  </DataState>
);

export function SetupGuide<TSource = SetupGuideData>(props: SetupGuideProps<TSource>) {
  const groups = useAdaptedData(props) ?? EMPTY_GROUPS;
  const status = resolveDataStatus(props.status, groups.length === 0);
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const titleId = useId();
  const labels = useMemo(
    () => ({ ...DEFAULT_SETUP_GUIDE_LABELS, ...props.labels }),
    [props.labels],
  );
  const state = useSetupGuideState(props, groups);

  return (
    <article
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="setup-guide"
      data-surface={surface}
      data-status={status}
      className={cn(sgRoot, props.className)}
      {...nativeArticleProps(props)}
    >
      <SetupHeader
        titleId={titleId}
        title={props.title ?? labels.title}
        minimized={state.minimized}
        labels={labels}
        onEdit={props.onEdit}
        onToggleMinimize={() => state.setMinimized(!state.minimized)}
        onClose={props.onClose}
      />
      <GuideDataRegion
        props={props}
        status={status}
        groups={groups}
        state={state}
        labels={labels}
        surface={surface}
        reducedMotion={reducedMotion}
      />
    </article>
  );
}

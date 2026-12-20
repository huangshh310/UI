"use client";

/**
 * SetupGuide：带总进度条与按序解锁折叠分组的初始化引导面板。
 * 任务分组由使用者提供（data，可经 adapter 转换）；完成状态、展开分组与整体折叠均支持受控与非受控，
 * 组内全完成后自动划除并展开下一未完成组；编辑、关闭只触发回调。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion } from "motion/react";
import { useId, useMemo } from "react";
import {
  collectInitialDone,
  computeSetupProgress,
  DEFAULT_SETUP_GUIDE_LABELS,
  findFirstOpenGroup,
  isGroupComplete,
  useControllable,
} from "./setup-guide.model.js";
import { SetupGroupAccordion, SetupHeader } from "./setup-guide.parts.js";
import type {
  SetupGuideBaseProps,
  SetupGuideData,
  SetupGuideLabels,
  SetupGuideProps,
} from "./setup-guide.types.js";
import { sgRoot } from "./setup-guide.variants.js";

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

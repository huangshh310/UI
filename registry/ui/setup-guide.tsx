// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** SetupGuide：带总进度条与按序解锁折叠分组的新手初始化引导面板，组内全完成后自动划除并展开下一未完成组。 */

import { cn } from "@/lib/utils";
import { Ban, ChevronDown, Circle, Maximize2, Minimize2, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, useMemo, useState } from "react";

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
  done?: boolean;
}

export interface SetupGroup {
  id: string;
  title: string;
  tasks: SetupTask[];
}

export interface SetupGuideProps extends Omit<ComponentProps<"article">, "onChange" | "title"> {
  groups: SetupGroup[];
  title?: string;
  onEdit?: () => void;
  onClose?: () => void;
  onChange?: (done: string[]) => void;
  surface?: SetupGuideSurface;
}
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
const SetupHeader = ({
  title,
  minimized,
  onEdit,
  onToggleMinimize,
  onClose,
}: {
  title: string;
  minimized: boolean;
  onEdit?: () => void;
  onToggleMinimize: () => void;
  onClose?: () => void;
}) => (
  <div className="flex items-center justify-between gap-2">
    <p className="truncate text-sm font-semibold text-foreground">{title}</p>
    <div className="flex shrink-0 items-center gap-1">
      {onEdit && (
        <button type="button" onClick={onEdit} className={sgEditBtn}>
          编辑
        </button>
      )}
      <button
        type="button"
        aria-label={minimized ? "展开引导" : "折叠引导"}
        aria-expanded={!minimized}
        onClick={onToggleMinimize}
        className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        {minimized ? (
          <Maximize2 className="size-3.5" aria-hidden="true" />
        ) : (
          <Minimize2 className="size-3.5" aria-hidden="true" />
        )}
      </button>
      {onClose && (
        <button
          type="button"
          aria-label="关闭引导"
          onClick={onClose}
          className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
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
  <li>
    <button
      type="button"
      disabled={locked}
      aria-pressed={done}
      onClick={onToggle}
      className={cn(
        "flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-ring",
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
        className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-1 py-1 text-left font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring"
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
function stripSetupGuideProps(props: SetupGuideProps) {
  const {
    groups: _g,
    title: _t,
    onEdit: _oe,
    onClose: _oc,
    onChange: _ch,
    surface: _sf,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function useSetupGuideState(props: SetupGuideProps) {
  const [doneIds, setDoneIds] = useState<string[]>(() => collectInitialDone(props.groups));
  const [minimized, setMinimized] = useState(false);
  const doneSet = useMemo(() => new Set(doneIds), [doneIds]);
  const [openGroupId, setOpenGroupId] = useState<string | null>(() =>
    findFirstOpenGroup(props.groups, new Set(collectInitialDone(props.groups))),
  );
  const progress = useMemo(
    () => computeSetupProgress(props.groups, doneSet),
    [props.groups, doneSet],
  );

  const handleToggleTask = (groupId: string, taskId: string) => {
    const nextSet = new Set(doneSet);
    if (nextSet.has(taskId)) nextSet.delete(taskId);
    else nextSet.add(taskId);
    const nextArr = Array.from(nextSet);
    setDoneIds(nextArr);
    props.onChange?.(nextArr);

    const group = props.groups.find((g) => g.id === groupId);
    if (group && isGroupComplete(group, nextSet)) {
      const nextOpen = props.groups.find((g) => g.id !== groupId && !isGroupComplete(g, nextSet));
      setOpenGroupId(nextOpen?.id ?? null);
    }
  };

  return {
    doneSet,
    minimized,
    setMinimized,
    openGroupId,
    setOpenGroupId,
    progress,
    handleToggleTask,
  };
}

const SetupProgressBar = ({
  pct,
  completed,
  total,
  reducedMotion,
}: {
  pct: number;
  completed: number;
  total: number;
  reducedMotion: boolean;
}) => (
  <div className="flex items-center gap-2.5">
    <progress value={pct} max={100} aria-label="初始化完成进度" className="sr-only" />
    <div aria-hidden="true" className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
      <motion.span
        initial={false}
        animate={{ width: `${pct}%` }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-y-0 left-0 rounded-full bg-(--ui-trail)"
      />
    </div>
    <span className="shrink-0 text-xs text-muted-foreground group-data-[surface=classic]/sg:hidden">
      {completed}/{total}
    </span>
  </div>
);

export function SetupGuide(props: SetupGuideProps) {
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const s = useSetupGuideState(props);

  return (
    <article
      aria-label={props.title ?? "初始化指南"}
      data-slot="setup-guide"
      data-surface={surface}
      className={cn(sgRoot, props.className)}
      {...stripSetupGuideProps(props)}
    >
      <SetupHeader
        title={props.title ?? "初始化指南"}
        minimized={s.minimized}
        onEdit={props.onEdit}
        onToggleMinimize={() => s.setMinimized((m) => !m)}
        onClose={props.onClose}
      />
      <SetupProgressBar
        pct={s.progress.pct}
        completed={s.progress.completed}
        total={s.progress.total}
        reducedMotion={reducedMotion}
      />
      {!s.minimized && (
        <div className="grid grid-cols-1 min-w-0 gap-1">
          {props.groups.map((group) => (
            <SetupGroupAccordion
              key={group.id}
              group={group}
              expanded={s.openGroupId === group.id}
              doneSet={s.doneSet}
              surface={surface}
              reducedMotion={reducedMotion}
              onToggleExpand={() =>
                s.setOpenGroupId((prev) => (prev === group.id ? null : group.id))
              }
              onToggleTask={(taskId) => s.handleToggleTask(group.id, taskId)}
            />
          ))}
        </div>
      )}
    </article>
  );
}

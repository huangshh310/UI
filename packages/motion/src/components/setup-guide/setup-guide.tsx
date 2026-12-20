"use client";

/** SetupGuide：带总进度条与按序解锁折叠分组的新手初始化引导面板，组内全完成后自动划除并展开下一未完成组。 */
import { cn } from "@matt-ui/utils";
import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import {
  collectInitialDone,
  computeSetupProgress,
  findFirstOpenGroup,
  isGroupComplete,
} from "./setup-guide.model.js";
import { SetupGroupAccordion, SetupHeader } from "./setup-guide.parts.js";
import type { SetupGuideProps } from "./setup-guide.types.js";
import { sgRoot } from "./setup-guide.variants.js";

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

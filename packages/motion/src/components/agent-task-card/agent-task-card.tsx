"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import {
  type KeyboardEvent,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  computeTaskCardModel,
  DEFAULT_TASK_CARD_LABELS,
  resolveTaskCardData,
} from "./agent-task-card.a-model.js";
import { TaskSubtasksStage } from "./agent-task-card.b-rail.js";
import {
  TaskAgentPills,
  TaskExpandedHeader,
  TaskFoldedView,
  TaskMetaList,
} from "./agent-task-card.c-views.js";
import type {
  AgentTaskCardData,
  AgentTaskCardLabels,
  AgentTaskCardProps,
  TaskCardViewCtx,
} from "./agent-task-card.types.js";
import {
  AGENT_TASK_CARD_CSS,
  ATC_SPRING,
  atcCardClass,
  atcRootClass,
  atcStateWrapClass,
  omitTaskCardProps,
} from "./agent-task-card.variants.js";

function useTaskCardOpenState(
  controlledOpen: boolean | undefined,
  defaultOpen: boolean | undefined,
  onOpenChange: ((open: boolean) => void) | undefined,
) {
  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;
  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );
  return { isOpen, setOpen };
}

interface RestoreFoldedFocusOpts {
  isOpen: boolean;
  foldedBtnRef: RefObject<HTMLButtonElement | null>;
}

function useRestoreFoldedFocus({ isOpen, foldedBtnRef }: RestoreFoldedFocusOpts) {
  const wasOpenRef = useRef(isOpen);
  useEffect(() => {
    if (wasOpenRef.current && !isOpen) foldedBtnRef.current?.focus();
    wasOpenRef.current = isOpen;
  }, [isOpen, foldedBtnRef]);
}

interface TaskExpandedCardProps {
  ctx: TaskCardViewCtx;
  onCollapse: () => void;
}

function TaskExpandedCard({ ctx, onCollapse }: TaskExpandedCardProps) {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onCollapse();
    },
    [onCollapse],
  );
  return (
    <motion.section
      aria-label={ctx.data.title}
      data-slot="atc-expanded"
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-shell`}
      transition={ctx.reducedMotion ? { duration: 0 } : ATC_SPRING}
      onKeyDown={handleKeyDown}
      className={atcCardClass(ctx.surface)}
    >
      <TaskExpandedHeader ctx={ctx} onCollapse={onCollapse} />
      <TaskSubtasksStage
        model={ctx.model}
        labels={ctx.labels}
        idPrefix={ctx.idPrefix}
        reducedMotion={ctx.reducedMotion}
      />
      <TaskMetaList ctx={ctx} />
      <TaskAgentPills ctx={ctx} />
    </motion.section>
  );
}

function useResolvedTaskData<TSource>(props: AgentTaskCardProps<TSource>) {
  const adapted = useAdaptedData<AgentTaskCardData, TSource>(props);
  const direct = {
    title: props.title,
    icon: props.icon,
    color: props.color,
    priority: props.priority,
    runtime: props.runtime,
    status: props.taskStatus,
    progress: props.progress,
    agents: props.agents,
    subtasks: props.subtasks,
    menuItems: props.menuItems,
  };
  const resolved = resolveTaskCardData(direct, adapted);
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<AgentTaskCardLabels>(
    () => ({ ...DEFAULT_TASK_CARD_LABELS, ...props.labels }),
    [props.labels],
  );
  return { resolved, status, labels };
}

function useTaskCardCtx<TSource>(props: AgentTaskCardProps<TSource>) {
  const surface = props.surface ?? "clean";
  const idPrefix = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const { resolved, status, labels } = useResolvedTaskData(props);
  const model = useMemo(
    () => (resolved ? computeTaskCardModel(resolved, labels) : undefined),
    [resolved, labels],
  );
  const ctx: TaskCardViewCtx | undefined =
    resolved && model
      ? { data: resolved, model, labels, surface, idPrefix, reducedMotion }
      : undefined;
  return { ctx, status, labels, surface };
}

export function AgentTaskCard<TSource = AgentTaskCardData>(props: AgentTaskCardProps<TSource>) {
  const { ctx, status, labels, surface } = useTaskCardCtx(props);
  const { isOpen, setOpen } = useTaskCardOpenState(
    props.open,
    props.defaultOpen,
    props.onOpenChange,
  );
  const foldedBtnRef = useRef<HTMLButtonElement | null>(null);
  useRestoreFoldedFocus({ isOpen, foldedBtnRef });
  const onExpand = useCallback(() => setOpen(true), [setOpen]);
  const onCollapse = useCallback(() => setOpen(false), [setOpen]);

  return (
    <div
      data-slot="agent-task-card"
      data-surface={surface}
      data-status={status}
      data-open={isOpen ? "true" : "false"}
      aria-busy={status === "loading" || undefined}
      className={atcRootClass(props.className)}
      {...omitTaskCardProps(props as AgentTaskCardProps<unknown>)}
    >
      <style>{AGENT_TASK_CARD_CSS}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={3}
        className={atcStateWrapClass(surface)}
      >
        {ctx ? (
          <LayoutGroup id={ctx.idPrefix}>
            {isOpen ? (
              <TaskExpandedCard ctx={ctx} onCollapse={onCollapse} />
            ) : (
              <TaskFoldedView ctx={ctx} foldedBtnRef={foldedBtnRef} onExpand={onExpand} />
            )}
          </LayoutGroup>
        ) : null}
      </DataState>
    </div>
  );
}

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
  computeSwimlaneModel,
  DEFAULT_SWIMLANE_LABELS,
  resolveSwimlaneData,
  resolveSwimlaneDuration,
} from "./agent-swimlane-card.a-model.js";
import { SwimlaneStage } from "./agent-swimlane-card.b-lanes.js";
import {
  SwimlaneFactsGrid,
  SwimlaneFoldedView,
  SwimlaneHeader,
} from "./agent-swimlane-card.c-chrome.js";
import type {
  AgentSwimlaneCardData,
  AgentSwimlaneCardLabels,
  AgentSwimlaneCardProps,
  SwimlaneClockOptions,
  SwimlaneViewCtx,
} from "./agent-swimlane-card.types.js";
import {
  AGENT_SWIMLANE_CARD_CSS,
  omitSwimlaneCardProps,
  SWL_LAYOUT,
  SWL_SPRING,
  swlCardClass,
  swlRootClass,
  swlStateWrapClass,
} from "./agent-swimlane-card.variants.js";

function useSwimlaneOpenState(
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

function advanceClock(current: number, dt: number, total: number, loop: boolean, now: number) {
  const candidate = current + dt;
  if (candidate < total) return { next: candidate, holdUntil: 0 };
  if (!loop) return { next: total, holdUntil: 0 };
  return current < total ? { next: total, holdUntil: now + 1100 } : { next: 0, holdUntil: 0 };
}

function useSwimlaneClock(opts: SwimlaneClockOptions): number {
  const {
    controlledTime,
    defaultTime,
    running,
    loop,
    speed,
    totalDuration,
    reducedMotion,
    active,
  } = opts;
  const [internalTime, setInternalTime] = useState(defaultTime ?? 0);
  const currentRef = useRef(defaultTime ?? 0);
  const onChangeRef = useRef(opts.onTimeChange);

  useEffect(() => {
    onChangeRef.current = opts.onTimeChange;
  }, [opts.onTimeChange]);

  useEffect(() => {
    if (controlledTime !== undefined || !running || reducedMotion || !active) return;
    let rafId = 0;
    let lastTs = performance.now();
    let holdUntil = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000) * Math.max(0.1, speed);
      lastTs = now;
      if (holdUntil <= now) {
        const step = advanceClock(currentRef.current, dt, totalDuration, loop, now);
        holdUntil = step.holdUntil;
        currentRef.current = step.next;
        setInternalTime(step.next);
        onChangeRef.current?.(step.next);
      }
      if (loop || currentRef.current < totalDuration) rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [controlledTime, running, loop, speed, totalDuration, reducedMotion, active]);

  return controlledTime !== undefined ? controlledTime : internalTime;
}

function useRestoreFoldedFocus(isOpen: boolean, foldedBtnRef: RefObject<HTMLButtonElement | null>) {
  const wasOpenRef = useRef(isOpen);
  useEffect(() => {
    if (wasOpenRef.current && !isOpen) foldedBtnRef.current?.focus();
    wasOpenRef.current = isOpen;
  }, [isOpen, foldedBtnRef]);
}

interface SwimlaneExpandedCardProps {
  ctx: SwimlaneViewCtx;
  onCollapse: () => void;
}

function SwimlaneExpandedCard({ ctx, onCollapse }: SwimlaneExpandedCardProps) {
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
      data-slot="swl-expanded"
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-shell`}
      transition={ctx.reducedMotion ? { duration: 0 } : SWL_SPRING}
      onKeyDown={handleKeyDown}
      className={swlCardClass(ctx.surface)}
    >
      <SwimlaneHeader ctx={ctx} onCollapse={onCollapse} />
      <SwimlaneStage model={ctx.model} idPrefix={ctx.idPrefix} />
      <SwimlaneFactsGrid ctx={ctx} />
    </motion.section>
  );
}

function useResolvedSwimlane<TSource>(props: AgentSwimlaneCardProps<TSource>) {
  const adapted = useAdaptedData<AgentSwimlaneCardData, TSource>(props);
  const resolved = useMemo(
    () =>
      resolveSwimlaneData(
        {
          title: props.title,
          priority: props.priority,
          agents: props.agents,
          steps: props.steps,
          menuItems: props.menuItems,
        },
        adapted,
      ),
    [props.title, props.priority, props.agents, props.steps, props.menuItems, adapted],
  );
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<AgentSwimlaneCardLabels>(
    () => ({ ...DEFAULT_SWIMLANE_LABELS, ...props.labels }),
    [props.labels],
  );
  return { resolved, status, labels };
}

function useSwimlaneCardCtx<TSource>(props: AgentSwimlaneCardProps<TSource>) {
  const surface = props.surface ?? "clean";
  const idPrefix = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const { resolved, status, labels } = useResolvedSwimlane(props);
  const time = useSwimlaneClock({
    controlledTime: props.time,
    defaultTime: props.defaultTime,
    running: Boolean(props.running),
    loop: props.loop ?? true,
    speed: props.speed ?? 1,
    totalDuration: resolveSwimlaneDuration(resolved),
    reducedMotion,
    active: status === "success",
    onTimeChange: props.onTimeChange,
  });
  const model = useMemo(
    () =>
      resolved
        ? computeSwimlaneModel(resolved, time, props.windowSpan ?? SWL_LAYOUT.defaultWindow)
        : undefined,
    [resolved, time, props.windowSpan],
  );
  const ctx: SwimlaneViewCtx | undefined =
    resolved && model
      ? { data: resolved, model, labels, surface, idPrefix, reducedMotion }
      : undefined;
  return { ctx, status, labels, surface };
}

export function AgentSwimlaneCard<TSource = AgentSwimlaneCardData>(
  props: AgentSwimlaneCardProps<TSource>,
) {
  const { ctx, status, labels, surface } = useSwimlaneCardCtx(props);
  const { isOpen, setOpen } = useSwimlaneOpenState(
    props.open,
    props.defaultOpen,
    props.onOpenChange,
  );
  const foldedBtnRef = useRef<HTMLButtonElement | null>(null);
  useRestoreFoldedFocus(isOpen, foldedBtnRef);
  const onExpand = useCallback(() => setOpen(true), [setOpen]);
  const onCollapse = useCallback(() => setOpen(false), [setOpen]);

  return (
    <div
      data-slot="agent-swimlane-card"
      data-surface={surface}
      data-status={status}
      data-open={isOpen ? "true" : "false"}
      aria-busy={status === "loading" || undefined}
      className={swlRootClass(props.className)}
      {...omitSwimlaneCardProps(props as AgentSwimlaneCardProps<unknown>)}
    >
      <style>{AGENT_SWIMLANE_CARD_CSS}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={3}
        className={swlStateWrapClass(surface)}
      >
        {ctx ? (
          <LayoutGroup id={ctx.idPrefix}>
            {isOpen ? (
              <SwimlaneExpandedCard ctx={ctx} onCollapse={onCollapse} />
            ) : (
              <SwimlaneFoldedView ctx={ctx} foldedBtnRef={foldedBtnRef} onExpand={onExpand} />
            )}
          </LayoutGroup>
        ) : null}
      </DataState>
    </div>
  );
}

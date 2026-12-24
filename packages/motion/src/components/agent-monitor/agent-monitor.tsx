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
  buildTimeSegments,
  computeMonitorProgress,
  DEFAULT_AGENT_MONITOR_LABELS,
  handleMonitorKeyEvent,
  omitAgentMonitorProps,
} from "./agent-monitor.a-model.js";
import { MonitorFooter, MonitorHeader, MonitorWell } from "./agent-monitor.b-well.js";
import { MonitorStepsSection } from "./agent-monitor.c-steps.js";
import { MonitorFoldedBar } from "./agent-monitor.d-folded.js";
import type {
  AgentMonitorData,
  AgentMonitorLabels,
  AgentMonitorProps,
  AgentMonitorSurface,
  MonitorActionCallbacks,
} from "./agent-monitor.types.js";
import {
  AGENT_MONITOR_CSS,
  AM_SPRING,
  amCardClass,
  amRootClass,
  amStateWrapClass,
} from "./agent-monitor.variants.js";

function useControlledValue<T>(
  controlled: T | undefined,
  defaultVal: T,
  onChange: ((next: T) => void) | undefined,
) {
  const [internal, setInternal] = useState<T>(defaultVal);
  const isControlled = controlled !== undefined;
  const setValue = useCallback(
    (next: T) => {
      if (!isControlled) setInternal(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );
  return { value: isControlled ? controlled : internal, setValue };
}

function useLiveClock(active: boolean, resetKey: string): number {
  const [tick, setTick] = useState({ key: resetKey, count: 0 });
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(() => {
      setTick((p) =>
        p.key === resetKey ? { key: resetKey, count: p.count + 1 } : { key: resetKey, count: 1 },
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [active, resetKey]);
  return tick.key === resetKey ? tick.count : 0;
}

function useFoldFocusSync(
  folded: boolean,
  collapseBtnRef: RefObject<HTMLButtonElement | null>,
  expandBtnRef: RefObject<HTMLButtonElement | null>,
) {
  const prevFoldedRef = useRef(folded);
  useEffect(() => {
    if (prevFoldedRef.current && !folded) collapseBtnRef.current?.focus();
    if (!prevFoldedRef.current && folded) expandBtnRef.current?.focus();
    prevFoldedRef.current = folded;
  }, [folded, collapseBtnRef, expandBtnRef]);
}

function useMonitorController<TSource>(props: AgentMonitorProps<TSource>) {
  const idPrefix = useId();
  const reducedMotion = Boolean(useReducedMotion());
  const resolved = useAdaptedData<AgentMonitorData, TSource>(props);
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<AgentMonitorLabels>(
    () => ({ ...DEFAULT_AGENT_MONITOR_LABELS, ...props.labels }),
    [props.labels],
  );
  const fold = useControlledValue(props.folded, Boolean(props.defaultFolded), props.onFoldedChange);
  const sel = useControlledValue(
    props.selectedStepId,
    props.defaultSelectedStepId ?? null,
    props.onSelectStep,
  );
  const resetKey = resolved
    ? `${resolved.agent.name}:${resolved.state}:${resolved.elapsed ?? 0}`
    : "none";
  const liveTick = useLiveClock(
    Boolean(resolved && resolved.state === "running" && resolved.live !== false),
    resetKey,
  );
  const collapseBtnRef = useRef<HTMLButtonElement | null>(null);
  const expandBtnRef = useRef<HTMLButtonElement | null>(null);
  useFoldFocusSync(fold.value, collapseBtnRef, expandBtnRef);

  return {
    idPrefix,
    reducedMotion,
    resolved,
    status,
    labels,
    liveTick,
    collapseBtnRef,
    expandBtnRef,
    folded: fold.value,
    setFolded: fold.setValue,
    selectedStepId: sel.value,
    setSelectedStepId: sel.setValue,
  };
}

interface MonitorExpandedCardProps {
  data: AgentMonitorData;
  surface: AgentMonitorSurface;
  ctrl: ReturnType<typeof useMonitorController>;
  actions: MonitorActionCallbacks;
}

interface MonitorExpandedBodyProps {
  data: AgentMonitorData;
  ctrl: ReturnType<typeof useMonitorController>;
  actions: MonitorActionCallbacks;
}

function MonitorExpandedBody({ data, ctrl, actions }: MonitorExpandedBodyProps) {
  const progress = useMemo(
    () => computeMonitorProgress(data, ctrl.liveTick),
    [data, ctrl.liveTick],
  );
  const strip = useMemo(
    () => buildTimeSegments(data.steps, data.state, ctrl.liveTick, ctrl.labels),
    [data.steps, data.state, ctrl.liveTick, ctrl.labels],
  );
  return (
    <>
      <MonitorHeader
        agent={data.agent}
        state={data.state}
        cost={progress.liveCost}
        labels={ctrl.labels}
        collapseBtnRef={ctrl.collapseBtnRef}
        onFold={() => ctrl.setFolded(true)}
      />
      <MonitorWell
        data={data}
        activeStep={progress.activeStep}
        elapsedSec={progress.elapsedSec}
        labels={ctrl.labels}
      />
      <MonitorStepsSection
        data={data}
        strip={strip}
        liveTick={ctrl.liveTick}
        labels={ctrl.labels}
        selectedStepId={ctrl.selectedStepId}
        onSelectStep={ctrl.setSelectedStepId}
      />
      <MonitorFooter
        data={data}
        done={progress.done}
        total={progress.total}
        labels={ctrl.labels}
        actions={actions}
      />
    </>
  );
}

function MonitorContent({ data, surface, ctrl, actions }: MonitorExpandedCardProps) {
  const progress = useMemo(
    () => computeMonitorProgress(data, ctrl.liveTick),
    [data, ctrl.liveTick],
  );
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) =>
    handleMonitorKeyEvent(e, {
      hasSelectedStep: data.steps.some((step) => step.id === ctrl.selectedStepId),
      isWaiting: data.state === "waiting",
      onCloseStep: () => ctrl.setSelectedStepId(null),
      onAllow: actions.onAllow,
      onDecline: actions.onDecline,
    });
  return (
    <LayoutGroup id={ctrl.idPrefix}>
      {ctrl.folded ? (
        <MonitorFoldedBar
          data={data}
          executedSteps={progress.executedSteps}
          elapsedSec={progress.elapsedSec}
          liveTick={ctrl.liveTick}
          surface={surface}
          labels={ctrl.labels}
          idPrefix={ctrl.idPrefix}
          reducedMotion={ctrl.reducedMotion}
          expandBtnRef={ctrl.expandBtnRef}
          onExpand={() => ctrl.setFolded(false)}
        />
      ) : (
        <motion.section
          data-slot="am-card"
          aria-label={data.agent.name}
          // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 等待审批态允许聚焦卡片并以 Enter/Esc 响应确认
          tabIndex={data.state === "waiting" ? 0 : undefined}
          layoutId={ctrl.reducedMotion ? undefined : `${ctrl.idPrefix}-shell`}
          transition={ctrl.reducedMotion ? { duration: 0 } : AM_SPRING}
          onKeyDown={onKeyDown}
          className={amCardClass(surface)}
        >
          <MonitorExpandedBody data={data} ctrl={ctrl} actions={actions} />
        </motion.section>
      )}
    </LayoutGroup>
  );
}

export function AgentMonitor<TSource = AgentMonitorData>(props: AgentMonitorProps<TSource>) {
  const surface = props.surface ?? "clean";
  const ctrl = useMonitorController(props);
  const actions: MonitorActionCallbacks = {
    onPause: props.onPause,
    onResume: props.onResume,
    onCancel: props.onCancel,
    onAllow: props.onAllow,
    onDecline: props.onDecline,
    onRestart: props.onRestart ?? props.onRetry,
    onOpenLogs: props.onOpenLogs,
  };
  return (
    <div
      data-slot="agent-monitor"
      data-surface={surface}
      data-status={ctrl.status}
      data-folded={ctrl.folded ? "true" : "false"}
      aria-busy={ctrl.status === "loading" || undefined}
      className={amRootClass(props.className)}
      {...omitAgentMonitorProps(props as AgentMonitorProps<unknown>)}
    >
      <style>{AGENT_MONITOR_CSS}</style>
      <DataState
        status={ctrl.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={ctrl.labels}
        skeletonRows={3}
        className={amStateWrapClass(surface)}
      >
        {ctrl.resolved ? (
          <MonitorContent data={ctrl.resolved} surface={surface} ctrl={ctrl} actions={actions} />
        ) : null}
      </DataState>
    </div>
  );
}

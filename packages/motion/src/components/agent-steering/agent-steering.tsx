"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { LayoutGroup, MotionConfig } from "motion/react";
import { useCallback, useEffect, useId, useMemo, useRef } from "react";
import { SteerCompose, SteerQueue } from "./agent-steering.compose.js";
import { DEFAULT_AGENT_STEERING_LABELS, formatSteerDuration } from "./agent-steering.model.js";
import { SteerHeader, SteerPlan } from "./agent-steering.plan.js";
import type {
  AgentSteeringBaseProps,
  AgentSteeringData,
  AgentSteeringLabels,
  AgentSteeringProps,
  AgentSteeringRunState,
  SteerNote,
  SteerStep,
} from "./agent-steering.types.js";
import { agentSteeringVariants, steerMotion } from "./agent-steering.variants.js";

function nativeDivProps<TSource>(props: AgentSteeringProps<TSource>) {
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
    agent: _agent,
    runState: _runState,
    startedAt: _startedAt,
    onQueue: _onQueue,
    onInterrupt: _onInterrupt,
    onRemove: _onRemove,
    onPause: _onPause,
    onResume: _onResume,
    draft: _draft,
    defaultDraft: _defaultDraft,
    onDraftChange: _onDraftChange,
    placeholder: _placeholder,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useSteerAnnouncements(
  liveRef: React.RefObject<HTMLOutputElement | null>,
  steps: readonly SteerStep[],
  agent: string | undefined,
  labels: AgentSteeringLabels,
) {
  const announce = useCallback(
    (message: string) => {
      if (liveRef.current) liveRef.current.textContent = message;
    },
    [liveRef],
  );
  const previous = useRef<Set<string>>(null);
  useEffect(() => {
    const picked = new Set<string>();
    const added: string[] = [];
    for (const step of steps) {
      if (!step.notes) continue;
      for (const note of step.notes) {
        picked.add(note.id);
        if (previous.current && !previous.current.has(note.id))
          added.push(`${step.title}：${note.text}`);
      }
    }
    previous.current = picked;
    if (added.length) {
      announce(labels.announcePicked(agent ?? labels.defaultAgent, added.join("；")));
    }
  }, [steps, agent, labels, announce]);
  return announce;
}

function buildSteerCallbacks(
  props: AgentSteeringBaseProps,
  labels: AgentSteeringLabels,
  announce: (message: string) => void,
) {
  const interrupt =
    props.onInterrupt &&
    ((text: string, id?: string) => {
      announce(labels.announceInterrupt(text));
      if (id === undefined) props.onInterrupt?.(text);
      else props.onInterrupt?.(text, id);
    });
  const enqueue =
    props.onQueue &&
    ((text: string) => {
      announce(labels.announceQueue(text));
      props.onQueue?.(text);
    });
  return { interrupt, enqueue };
}

function resolveSteerMeta(props: AgentSteeringBaseProps, data: AgentSteeringData | undefined) {
  const source: AgentSteeringData = data ?? { steps: [] };
  return {
    steps: source.steps,
    queue: source.queue,
    agent: props.agent ?? source.agent,
    runState: props.runState ?? source.runState ?? "running",
    startedAt: props.startedAt ?? source.startedAt,
    formatValue: props.formatValue ?? formatSteerDuration,
  };
}

function useSteerModel<TSource>(
  props: AgentSteeringProps<TSource>,
  liveRef: React.RefObject<HTMLOutputElement | null>,
) {
  const data = useAdaptedData(props);
  const meta = resolveSteerMeta(props, data);
  const dataStatus = resolveDataStatus(props.status, meta.steps.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_STEERING_LABELS, ...props.labels }),
    [props.labels],
  );
  const announce = useSteerAnnouncements(liveRef, meta.steps, meta.agent, labels);
  const callbacks = buildSteerCallbacks(props, labels, announce);
  return { ...meta, ...callbacks, dataStatus, labels };
}

interface SteerBodyModel {
  steps: readonly SteerStep[];
  queue?: readonly SteerNote[];
  dataStatus: ReturnType<typeof resolveDataStatus>;
  runState: AgentSteeringRunState;
  labels: AgentSteeringLabels;
  formatValue: (ms: number, detail: boolean) => string;
  enqueue?: (text: string) => void;
  interrupt?: (text: string, queuedId?: string) => void;
}

interface SteerBodyProps {
  group: string;
  model: SteerBodyModel;
  props: AgentSteeringBaseProps;
}

function SteerBody({ group, model, props }: SteerBodyProps) {
  const showCompose = model.runState !== "done" && Boolean(model.enqueue || model.interrupt);
  return (
    <DataState
      status={model.dataStatus}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={model.labels}
      skeletonRows={3}
    >
      <MotionConfig reducedMotion="user">
        <LayoutGroup id={group}>
          <SteerPlan
            steps={model.steps}
            runState={model.runState}
            labels={model.labels}
            formatValue={model.formatValue}
          />
          <SteerQueue
            queue={model.queue}
            runState={model.runState}
            labels={model.labels}
            onInterrupt={model.interrupt}
            onRemove={props.onRemove}
          />
          {showCompose && (
            <SteerCompose
              draft={props.draft}
              defaultDraft={props.defaultDraft}
              onDraftChange={props.onDraftChange}
              onQueue={model.enqueue}
              onInterrupt={model.interrupt}
              placeholder={props.placeholder}
              labels={model.labels}
            />
          )}
        </LayoutGroup>
      </MotionConfig>
    </DataState>
  );
}

export function AgentSteering<TSource = AgentSteeringData>(props: AgentSteeringProps<TSource>) {
  const group = useId();
  const liveRef = useRef<HTMLOutputElement>(null);
  const model = useSteerModel(props, liveRef);

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={model.dataStatus === "loading" || undefined}
      data-slot="agent-steering"
      data-status={model.dataStatus}
      className={cn(agentSteeringVariants, props.className)}
    >
      <style>{steerMotion}</style>
      <div className="@max-[380px]:[--steer-pad:10px]">
        <SteerHeader
          title={props.title ?? model.labels.defaultTitle}
          agent={model.agent}
          steps={model.steps}
          runState={model.runState}
          startedAt={model.startedAt}
          showRunMeta={model.dataStatus === "success"}
          labels={model.labels}
          formatValue={model.formatValue}
          onPause={props.onPause}
          onResume={props.onResume}
        />
        <SteerBody group={group} model={model} props={props} />
      </div>
      <output ref={liveRef} aria-live="polite" className="sr-only" />
    </div>
  );
}

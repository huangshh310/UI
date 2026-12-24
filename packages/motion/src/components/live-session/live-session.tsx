"use client";

import { CollaborationStream } from "@matt-ui/ui/collaboration-stream";
import { ContextWindow } from "@matt-ui/ui/context-window";
import { DataState } from "@matt-ui/ui/data-state";
import { type ComponentProps, useId, useMemo } from "react";
import { AgentSteering } from "../agent-steering/index.js";
import { useLiveSessionController } from "./live-session.b-hooks.js";
import type {
  LiveSessionBaseProps,
  LiveSessionData,
  LiveSessionProps,
  LiveSessionSurface,
} from "./live-session.types.js";
import {
  liveSessionContextClass,
  liveSessionGridClass,
  liveSessionRootClass,
  liveSessionSteeringClass,
  liveSessionStreamClass,
} from "./live-session.variants.js";

function pickSectionAttrs(
  props: LiveSessionProps<unknown>,
): Omit<ComponentProps<"section">, "children" | "title" | "onPause"> {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _sf,
    task: _t,
    live: _lv,
    liveSimulation: _lsim,
    liveIntervalMs: _li,
    streamMaxHeight: _smh,
    focusAgent: _fa,
    defaultFocusAgent: _dfa,
    onFocusAgentChange: _ofac,
    selectedMessage: _sm,
    defaultSelectedMessage: _dsm,
    onSelectedMessageChange: _osmc,
    runState: _rs,
    onPause: _op,
    onResume: _or,
    onSend: _os,
    disableAutoReply: _dar,
    replyDelayMs: _rdm,
    onCompactContext: _occ,
    onRemoveContextItem: _orci,
    contextModel: _cm,
    placeholder: _ph,
    logos: _lg,
    formatDate: _fd,
    formatDuration: _fdur,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

type SessionController = ReturnType<typeof useLiveSessionController<unknown>>;

interface LiveSessionAsideProps {
  controller: SessionController;
  props: LiveSessionBaseProps;
  surface: LiveSessionSurface;
}

function LiveSessionAside({ controller, props, surface }: LiveSessionAsideProps) {
  const { adapted, runtime, labels, runState, steerSteps } = controller;
  const leadAgent = adapted?.leadAgent ?? runtime?.agents[0]?.name;
  const startedAt = adapted?.startedAt;
  const context = runtime?.context;
  const contextModel = props.contextModel;

  const steeringData = useMemo(
    () => ({ steps: steerSteps, runState, agent: leadAgent, startedAt }),
    [leadAgent, runState, startedAt, steerSteps],
  );

  const contextData = useMemo(() => {
    if (!context) return undefined;
    return {
      parts: [...context.parts],
      limit: context.limit,
      model: contextModel ?? context.model,
    };
  }, [context, contextModel]);

  return (
    <div data-slot="live-session-aside" className="flex min-w-0 flex-col gap-4">
      <AgentSteering
        title={labels.planTitle}
        data={steeringData}
        runState={runState}
        onPause={props.onPause}
        onResume={props.onResume}
        formatValue={props.formatDuration}
        className={liveSessionSteeringClass(surface)}
      />
      {contextData ? (
        <ContextWindow
          title={labels.contextTitle}
          data={contextData}
          warnAt={context?.warnAt}
          cells={120}
          columns={30}
          onCompact={props.onCompactContext}
          onRemoveItem={props.onRemoveContextItem}
          className={liveSessionContextClass(surface)}
        />
      ) : null}
    </div>
  );
}

interface LiveSessionBodyProps {
  controller: SessionController;
  props: LiveSessionBaseProps;
  surface: LiveSessionSurface;
  resolvedTask?: string;
}

function LiveSessionBody({ controller, props, surface, resolvedTask }: LiveSessionBodyProps) {
  const { runtime, labels, activeFocus, selectedMessage } = controller;
  const streamData = useMemo(
    () => (runtime ? { agents: runtime.agents, messages: runtime.messages } : undefined),
    [runtime],
  );

  if (!runtime || !streamData) return null;

  return (
    <div data-slot="live-session-grid" className={liveSessionGridClass()}>
      <CollaborationStream
        title={labels.streamTitle}
        task={resolvedTask}
        data={streamData}
        live={props.live}
        focusAgent={activeFocus}
        onFocusAgentChange={controller.handleFocusChange}
        selected={selectedMessage}
        onSelectedChange={controller.handleSelectedChange}
        onSend={controller.handleSend}
        placeholder={props.placeholder ?? labels.composerPlaceholder}
        logos={props.logos}
        maxHeight={props.streamMaxHeight ?? 540}
        formatDate={props.formatDate}
        className={liveSessionStreamClass(surface)}
      />
      <LiveSessionAside controller={controller} props={props} surface={surface} />
    </div>
  );
}

export function LiveSession<TSource = LiveSessionData>(props: LiveSessionProps<TSource>) {
  const regionId = useId();
  const surface: LiveSessionSurface = props.surface ?? "clean";
  const controller = useLiveSessionController(props);
  const resolvedTask = props.task ?? controller.adapted?.task;

  return (
    <section
      aria-label={resolvedTask || `${controller.labels.regionLabel} ${regionId}`}
      data-slot="live-session"
      data-surface={surface}
      data-status={controller.status}
      aria-busy={controller.status === "loading" || undefined}
      className={liveSessionRootClass(surface, props.className)}
      {...pickSectionAttrs(props as LiveSessionProps<unknown>)}
    >
      <DataState
        status={controller.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={controller.labels}
        skeletonRows={5}
      >
        <LiveSessionBody
          controller={controller as SessionController}
          props={props}
          surface={surface}
          resolvedTask={resolvedTask}
        />
      </DataState>
    </section>
  );
}

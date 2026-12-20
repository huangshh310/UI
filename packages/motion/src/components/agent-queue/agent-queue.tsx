"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { LayoutGroup } from "motion/react";
import { useId, useMemo, useRef, type RefObject } from "react";
import { QueueDepthChart } from "./agent-queue.chart.js";
import { QueueJobDialog } from "./agent-queue.detail.js";
import { QueueFlow } from "./agent-queue.flow.js";
import { QueueHeader, QueueMetrics } from "./agent-queue.header.js";
import { DEFAULT_AGENT_QUEUE_LABELS, type QueueSnapshot } from "./agent-queue.model.js";
import {
  usePausedState,
  useQueueAnnouncements,
  useQueueComputed,
  useQueueNavigation,
} from "./agent-queue.state.js";
import type {
  AgentQueueBaseProps,
  AgentQueueData,
  AgentQueueLabels,
  AgentQueueProps,
} from "./agent-queue.types.js";
import { queueStyles } from "./agent-queue.variants.js";

function nativeSectionProps<TSource>(props: AgentQueueProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    paused: _paused,
    defaultPaused: _defaultPaused,
    onPausedChange: _onPausedChange,
    onConcurrencyChange: _onConcurrencyChange,
    minConcurrency: _minConcurrency,
    maxConcurrency: _maxConcurrency,
    backpressure: _backpressure,
    window: _window,
    openId: _openId,
    defaultOpenId: _defaultOpenId,
    onOpenChange: _onOpenChange,
    onPromote: _onPromote,
    onCancel: _onCancel,
    title: _title,
    name: _name,
    formatValue: _fv,
    formatDuration: _fd,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

interface QueueBodyProps {
  props: AgentQueueBaseProps;
  data: AgentQueueData;
  snap: QueueSnapshot;
  clock: number;
  windowMs: number;
  instanceId: string;
  labels: AgentQueueLabels;
  rootRef: RefObject<HTMLElement | null>;
}

interface QueueStageProps extends Omit<QueueBodyProps, "rootRef"> {
  nav: ReturnType<typeof useQueueNavigation>;
}

function QueueStage({
  props,
  data,
  snap,
  clock,
  windowMs,
  instanceId,
  labels,
  nav,
}: QueueStageProps) {
  const cb = {
    activeId: nav.activeId,
    openId: nav.openId,
    now: clock,
    rateLimited: snap.activeRateLimit !== null,
    labels,
    formatValue: props.formatValue,
    formatDuration: props.formatDuration,
    registerBtn: nav.registerBtn,
    onJobKeyDown: nav.onJobKeyDown,
    onSelect: nav.onSelect,
  };
  return (
    <>
      <QueueMetrics
        snap={snap}
        workerCount={data.workers.length}
        labels={labels}
        formatValue={props.formatValue}
        formatDuration={props.formatDuration}
      />
      <LayoutGroup id={instanceId}>
        <QueueFlow snap={snap} workers={data.workers} cb={cb} />
      </LayoutGroup>
      <QueueDepthChart
        series={snap.depthSeries}
        peak={snap.depthPeak}
        avg={snap.depthAvg}
        waiting={snap.queued.length}
        now={clock}
        windowMs={windowMs}
        backpressure={props.backpressure}
        rateLimits={data.rateLimits}
        labels={labels}
      />
    </>
  );
}

function QueueBody(p: QueueBodyProps) {
  const nav = useQueueNavigation(p.props, p.snap.navOrder, p.rootRef);
  const announcement = useQueueAnnouncements(p.snap, p.data.jobs, p.labels);
  const openJob = nav.openId ? (p.data.jobs.find((j) => j.id === nav.openId) ?? null) : null;

  return (
    <>
      <QueueStage
        props={p.props}
        data={p.data}
        snap={p.snap}
        clock={p.clock}
        windowMs={p.windowMs}
        instanceId={p.instanceId}
        labels={p.labels}
        nav={nav}
      />
      <QueueJobDialog
        job={openJob}
        workers={p.data.workers}
        now={p.clock}
        labels={p.labels}
        formatDuration={p.props.formatDuration}
        anchor={nav.anchor}
        triggerRef={nav.triggerRef}
        onClose={() => nav.setOpen(null)}
        onPromote={p.props.onPromote}
        onCancel={p.props.onCancel}
      />
      <output aria-live="polite" className="sr-only">
        {announcement}
      </output>
    </>
  );
}

function QueueDataRegion(
  p: Omit<QueueBodyProps, "data"> & {
    data: AgentQueueData | undefined;
    status: ReturnType<typeof resolveDataStatus>;
  },
) {
  return (
    <DataState
      status={p.status}
      error={p.props.error}
      onRetry={p.props.onRetry}
      loadingState={p.props.loadingState}
      emptyState={p.props.emptyState}
      errorState={p.props.errorState}
      labels={p.labels}
      skeletonRows={4}
    >
      {p.data ? (
        <QueueBody
          props={p.props}
          data={p.data}
          snap={p.snap}
          clock={p.clock}
          windowMs={p.windowMs}
          instanceId={p.instanceId}
          labels={p.labels}
          rootRef={p.rootRef}
        />
      ) : null}
    </DataState>
  );
}

function QueueHeaderSection({
  props,
  titleId,
  showControls,
  paused,
  toggle,
  computed,
  labels,
}: {
  props: AgentQueueBaseProps;
  titleId: string;
  showControls: boolean;
  paused: boolean;
  toggle?: () => void;
  computed: ReturnType<typeof useQueueComputed>;
  labels: AgentQueueLabels;
}) {
  return (
    <QueueHeader
      titleId={titleId}
      title={props.title ?? labels.defaultTitle}
      name={props.name}
      showControls={showControls}
      paused={paused}
      rateLimit={computed.snap.activeRateLimit}
      now={computed.clock}
      workerCount={computed.workers.length}
      minConcurrency={props.minConcurrency ?? 1}
      maxConcurrency={props.maxConcurrency ?? 8}
      labels={labels}
      formatValue={props.formatValue}
      onTogglePaused={toggle}
      onConcurrencyChange={props.onConcurrencyChange}
    />
  );
}

export function AgentQueue<TSource = AgentQueueData>(props: AgentQueueProps<TSource>) {
  const data = useAdaptedData(props);
  const isEmpty = !data || (!data.jobs.length && !data.workers.length);
  const status = resolveDataStatus(props.status, isEmpty);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_QUEUE_LABELS, ...props.labels }),
    [props.labels],
  );
  const { paused, toggle } = usePausedState(props);
  const computed = useQueueComputed(data, props, paused);
  const rootRef = useRef<HTMLElement>(null);
  const instanceId = useId();
  const titleId = useId();

  return (
    <article
      ref={rootRef}
      data-slot="agent-queue"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(queueStyles.shell, props.className)}
      {...nativeSectionProps(props)}
    >
      <QueueHeaderSection
        props={props}
        titleId={titleId}
        showControls={status === "success"}
        paused={paused}
        toggle={toggle}
        computed={computed}
        labels={labels}
      />
      <QueueDataRegion
        props={props}
        data={data}
        status={status}
        snap={computed.snap}
        clock={computed.clock}
        windowMs={computed.windowMs}
        instanceId={instanceId}
        labels={labels}
        rootRef={rootRef}
      />
    </article>
  );
}

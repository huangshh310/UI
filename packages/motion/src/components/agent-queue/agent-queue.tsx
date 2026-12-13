"use client";

import { cn } from "@matt-ui/utils";
import { LayoutGroup } from "motion/react";
import { useId, useMemo, useRef } from "react";
import { QueueDepthChart } from "./agent-queue.chart.js";
import { QueueJobDialog } from "./agent-queue.detail.js";
import { QueueFlow } from "./agent-queue.flow.js";
import { QueueHeader, QueueMetrics } from "./agent-queue.header.js";
import { buildQueueSnapshot, type QueueSnapshot } from "./agent-queue.model.js";
import { useQueueAnnouncements, useQueueClock, useQueueNavigation } from "./agent-queue.state.js";
import type { AgentQueueProps } from "./agent-queue.types.js";
import { queueStyles } from "./agent-queue.variants.js";

function splitQueueProps(props: AgentQueueProps) {
  const {
    jobs,
    workers,
    now,
    rateLimits,
    paused = false,
    onPausedChange,
    onConcurrencyChange,
    minConcurrency = 1,
    maxConcurrency = 8,
    backpressure,
    window: windowMs = 120000,
    totals,
    openId: _oi,
    defaultOpenId: _doi,
    onOpenChange: _ooc,
    onPromote,
    onCancel,
    title = "任务队列",
    name,
    className,
    ...rest
  } = props;
  return {
    jobs,
    workers,
    now,
    rateLimits,
    paused,
    onPausedChange,
    onConcurrencyChange,
    minConcurrency,
    maxConcurrency,
    backpressure,
    windowMs,
    totals,
    onPromote,
    onCancel,
    title,
    name,
    className,
    rest,
  };
}

interface QueueBodyProps {
  p: ReturnType<typeof splitQueueProps>;
  snap: QueueSnapshot;
  clock: number;
  instanceId: string;
  nav: ReturnType<typeof useQueueNavigation>;
}

function QueueBody({ p, snap, clock, instanceId, nav }: QueueBodyProps) {
  return (
    <>
      <QueueHeader
        title={p.title}
        name={p.name}
        paused={p.paused}
        rateLimit={snap.activeRateLimit}
        now={clock}
        workerCount={p.workers.length}
        minConcurrency={p.minConcurrency}
        maxConcurrency={p.maxConcurrency}
        onPausedChange={p.onPausedChange}
        onConcurrencyChange={p.onConcurrencyChange}
      />
      <QueueMetrics snap={snap} workerCount={p.workers.length} />
      <LayoutGroup id={instanceId}>
        <QueueFlow
          snap={snap}
          workers={p.workers}
          cb={{
            activeId: nav.activeId,
            openId: nav.openId,
            now: clock,
            rateLimited: snap.activeRateLimit !== null,
            registerBtn: nav.registerBtn,
            onJobKeyDown: nav.onJobKeyDown,
            onSelect: nav.onSelect,
          }}
        />
      </LayoutGroup>
      <QueueDepthChart
        series={snap.depthSeries}
        peak={snap.depthPeak}
        avg={snap.depthAvg}
        waiting={snap.queued.length}
        now={clock}
        windowMs={p.windowMs}
        backpressure={p.backpressure}
        rateLimits={p.rateLimits}
      />
    </>
  );
}

export function AgentQueue(props: AgentQueueProps) {
  const p = splitQueueProps(props);
  const rootRef = useRef<HTMLElement>(null);
  const instanceId = useId();
  const hasWork = p.jobs.some((j) => j.status === "queued" || j.status === "running");
  const clock = useQueueClock(p.now, hasWork && !p.paused);
  const snap = useMemo(
    () =>
      buildQueueSnapshot(
        p.jobs,
        p.workers,
        clock,
        p.windowMs,
        p.rateLimits,
        p.totals,
        p.backpressure,
      ),
    [p.jobs, p.workers, clock, p.windowMs, p.rateLimits, p.totals, p.backpressure],
  );
  const nav = useQueueNavigation(props, snap.navOrder, rootRef);
  const announcement = useQueueAnnouncements(snap, p.jobs);
  const openJob = nav.openId ? (p.jobs.find((j) => j.id === nav.openId) ?? null) : null;

  return (
    <section
      ref={rootRef}
      data-slot="agent-queue"
      aria-label={`${p.title} ${instanceId}`}
      className={cn(queueStyles.shell, p.className)}
      {...p.rest}
    >
      <QueueBody p={p} snap={snap} clock={clock} instanceId={instanceId} nav={nav} />
      <QueueJobDialog
        job={openJob}
        workers={p.workers}
        now={clock}
        anchor={nav.anchor}
        triggerRef={nav.triggerRef}
        onClose={() => nav.setOpen(null)}
        onPromote={p.onPromote}
        onCancel={p.onCancel}
      />
      <output aria-live="polite" className="sr-only">
        {announcement}
      </output>
    </section>
  );
}

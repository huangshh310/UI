"use client";

import { Coins, FileText, Globe, List, Star, Table2 } from "lucide-react";
import { motion } from "motion/react";
import { formatRelayTokens } from "./context-relay.a-model.js";
import { RelaySpinRing } from "./context-relay.b-instance.js";
import type {
  RelayHandoff,
  RelayLaneModel,
  RelaySourceKind,
  RelayTask,
  RelayTaskTag,
  RelayViewContext,
} from "./context-relay.types.js";
import {
  CTXR_CLS,
  CTXR_HANDOFF_SPRING,
  CTXR_TASK_SPRING,
  ctxrQueueTrayClass,
  ctxrTaskCardClass,
  ctxrTaskStatusClass,
} from "./context-relay.variants.js";

interface RelaySourceIconProps {
  kind?: RelaySourceKind;
}

function RelaySourceIcon({ kind }: RelaySourceIconProps) {
  const cls = "shrink-0 text-muted-foreground";
  if (kind === "file") return <FileText aria-hidden="true" size={11} className={cls} />;
  if (kind === "reviews") return <Star aria-hidden="true" size={11} className={cls} />;
  if (kind === "table") return <Table2 aria-hidden="true" size={11} className={cls} />;
  return <Globe aria-hidden="true" size={11} className={cls} />;
}

interface RelayHandoffCardProps {
  handoff: RelayHandoff;
  fromName: string;
  ctx: RelayViewContext;
}

function RelayHandoffCard({ handoff, fromName, ctx }: RelayHandoffCardProps) {
  return (
    <motion.article
      data-slot="ctxr-handoff-card"
      data-handoff-id={handoff.id}
      initial={ctx.reducedMotion ? false : { opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={ctx.reducedMotion ? { duration: 0 } : CTXR_HANDOFF_SPRING}
      className={CTXR_CLS.handoffCard}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 text-[11px] leading-3.5 font-semibold text-info">
          <FileText aria-hidden="true" size={11} className="shrink-0" />
          <span>{ctx.labels.handoffSummaryTitle}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] leading-3.5 font-medium text-info tabular-nums">
          <Coins aria-hidden="true" size={11} className="shrink-0" />
          <span>{formatRelayTokens(handoff.tokens)}</span>
        </span>
      </div>
      <p className="m-0 text-[12px] leading-4 text-foreground">{handoff.summary}</p>
      <div className="mt-0.5 text-[11px] leading-3.5 text-info">
        {ctx.labels.handoffFrom(fromName)}
      </div>
    </motion.article>
  );
}

interface RelayTagBadgeProps {
  tag: RelayTaskTag;
}

function RelayTagBadge({ tag }: RelayTagBadgeProps) {
  const customStyle =
    tag.color || tag.bg ? { color: tag.color, backgroundColor: tag.bg } : undefined;
  return (
    <span data-slot="ctxr-task-tag" className={CTXR_CLS.tagPill} style={customStyle}>
      {tag.label}
    </span>
  );
}

interface RelayTaskFooterProps {
  task: RelayTask;
  ctx: RelayViewContext;
}

function RelayTaskFooter({ task, ctx }: RelayTaskFooterProps) {
  const visibleTags = task.tags?.slice(0, 2) ?? [];
  const showStatus = task.status === "working" || task.status === "done";

  return (
    <div className="flex items-center gap-1.5">
      {showStatus ? (
        <span
          data-slot="ctxr-task-status"
          data-status={task.status}
          className={ctxrTaskStatusClass(task.status)}
        >
          {task.status === "working" ? <RelaySpinRing reducedMotion={ctx.reducedMotion} /> : null}
          <span>{task.status === "working" ? ctx.labels.taskWorking : ctx.labels.taskDone}</span>
        </span>
      ) : null}
      {visibleTags.map((tag, idx) => (
        <RelayTagBadge key={`${tag.label}-${idx}`} tag={tag} />
      ))}
      {task.tokens !== undefined ? (
        <span
          data-slot="ctxr-task-tokens"
          className="ml-auto inline-flex shrink-0 items-center gap-1 text-[11px] leading-3.5 text-muted-foreground tabular-nums"
        >
          <Coins aria-hidden="true" size={11} className="shrink-0" />
          <span>{formatRelayTokens(task.tokens)}</span>
        </span>
      ) : null}
    </div>
  );
}

interface RelayTaskCardProps {
  task: RelayTask;
  ctx: RelayViewContext;
}

function RelayTaskCard({ task, ctx }: RelayTaskCardProps) {
  return (
    <motion.li
      layout={ctx.reducedMotion ? false : "position"}
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-task-${task.id}`}
      transition={ctx.reducedMotion ? { duration: 0 } : CTXR_TASK_SPRING}
      data-slot="ctxr-task-card"
      data-task-id={task.id}
      data-status={task.status}
      className={ctxrTaskCardClass(ctx.surface, task.status)}
    >
      <div className="flex flex-col gap-1">
        <div className="truncate text-[12.5px] leading-4 font-medium text-foreground">
          {task.title}
        </div>
        {task.source ? (
          <div className="flex items-center gap-1.5 text-[11px] leading-3.5 text-muted-foreground">
            <RelaySourceIcon kind={task.sourceKind} />
            <span className="truncate">{task.source}</span>
          </div>
        ) : null}
      </div>
      <RelayTaskFooter task={task} ctx={ctx} />
    </motion.li>
  );
}

export interface RelayQueueTrayProps {
  lane: RelayLaneModel;
  ctx: RelayViewContext;
}

export function RelayQueueTray({ lane, ctx }: RelayQueueTrayProps) {
  const queueAria = lane.instance
    ? `${lane.instance.name}${ctx.labels.queueTitle}`
    : ctx.labels.queueTitle;

  return (
    <section
      aria-label={queueAria}
      data-slot="ctxr-queue-tray"
      data-lane-index={lane.index}
      data-instance-id={lane.instance?.id}
      className={ctxrQueueTrayClass(ctx.surface)}
    >
      <div className={CTXR_CLS.queueHeader}>
        <List aria-hidden="true" size={13} className="shrink-0" />
        <span>{ctx.labels.queueTitle}</span>
        <output data-slot="ctxr-queue-count" className={CTXR_CLS.queueCount}>
          {lane.tasks.length}
        </output>
      </div>
      {lane.handoff ? (
        <RelayHandoffCard
          handoff={lane.handoff}
          fromName={lane.handoffFromName ?? lane.handoff.from}
          ctx={ctx}
        />
      ) : null}
      {lane.tasks.length > 0 ? (
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {lane.tasks.map((task) => (
            <RelayTaskCard key={task.id} task={task} ctx={ctx} />
          ))}
        </ul>
      ) : (
        <p className="m-0 flex flex-1 items-center justify-center px-3 py-6 text-center text-[11px] text-muted-foreground">
          {lane.instance ? ctx.labels.emptyQueue : null}
        </p>
      )}
    </section>
  );
}

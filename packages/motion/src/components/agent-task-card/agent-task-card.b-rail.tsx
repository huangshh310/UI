"use client";

import { RotateCw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { sanitizeSvgId } from "./agent-task-card.a-model.js";
import { TaskAgentMark } from "./agent-task-card.b-marks.js";
import type {
  AgentTaskCardLabels,
  ComputedTaskNode,
  ComputedTaskStub,
  TaskCardComputedModel,
} from "./agent-task-card.types.js";
import { ATC_CLS, ATC_RAIL, ATC_TEXT_FADE_MASK } from "./agent-task-card.variants.js";

function LiveNodeDot({ cx, cy }: { cx: number; cy: number }) {
  return (
    <g data-slot="atc-node-dot" data-state="live">
      <circle cx={cx} cy={cy} r={6} fill="color-mix(in srgb, #0190fe 16%, var(--ui-card))" />
      <g data-slot="atc-live-arc" style={{ transformOrigin: `${cx}px ${cy}px` }}>
        <circle
          cx={cx}
          cy={cy}
          r={5}
          fill="none"
          stroke={ATC_RAIL.liveColor}
          strokeWidth={1.6}
          strokeDasharray="11 22"
          strokeLinecap="round"
        />
      </g>
      <circle cx={cx} cy={cy} r={2.4} fill={ATC_RAIL.liveColor} />
    </g>
  );
}

function RailNodeDot({ node }: { node: ComputedTaskNode }) {
  if (node.state === "live") return <LiveNodeDot cx={node.cx} cy={node.cy} />;
  const done = node.state === "done";
  return (
    <circle
      data-slot="atc-node-dot"
      data-state={node.state}
      cx={node.cx}
      cy={node.cy}
      r={done ? 4.2 : 3.5}
      fill={done ? ATC_RAIL.liveColor : "var(--ui-card)"}
      stroke={done ? "var(--ui-card)" : ATC_RAIL.wireColor}
      strokeWidth={done ? 1.5 : 1.6}
    />
  );
}

function RetryStubDefs({ stubs, safeId }: { stubs: readonly ComputedTaskStub[]; safeId: string }) {
  return (
    <defs>
      {stubs.map((stub, index) => (
        <linearGradient
          key={stub.id}
          id={`${safeId}-stub-${index}`}
          gradientUnits="userSpaceOnUse"
          x1={stub.x}
          y1={stub.y1}
          x2={stub.x}
          y2={stub.y2}
        >
          <stop offset="0%" stopColor={ATC_RAIL.wireColor} stopOpacity={0.9} />
          <stop offset="100%" stopColor={ATC_RAIL.wireColor} stopOpacity={0} />
        </linearGradient>
      ))}
    </defs>
  );
}

interface TaskRailSvgProps {
  model: TaskCardComputedModel;
  idPrefix: string;
  reducedMotion: boolean;
}

function TaskRailSvg({ model, idPrefix, reducedMotion }: TaskRailSvgProps) {
  const safeId = sanitizeSvgId(idPrefix);
  const segTransition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.35, ease: "easeOut" as const };
  return (
    <svg
      data-slot="atc-rail-svg"
      width={model.railWidth}
      height={model.railHeight}
      aria-hidden="true"
      className={ATC_CLS.railSvg}
    >
      <RetryStubDefs stubs={model.stubs} safeId={safeId} />
      {model.stubs.map((stub, index) => (
        <path
          key={stub.id}
          data-slot="atc-retry-stub"
          d={`M${stub.x} ${stub.y1}V${stub.y2}`}
          fill="none"
          stroke={`url(#${safeId}-stub-${index})`}
          strokeWidth={1.6}
          strokeLinecap="round"
        />
      ))}
      {model.segments.map((seg) => (
        <motion.path
          key={seg.id}
          data-slot="atc-rail-segment"
          d={seg.path}
          fill="none"
          stroke={ATC_RAIL.wireColor}
          strokeWidth={1.6}
          strokeLinecap="round"
          initial={reducedMotion ? false : { pathLength: 0.2, opacity: 0.6 }}
          animate={{ pathLength: 1, opacity: seg.active ? 1 : 0.6 }}
          transition={segTransition}
        />
      ))}
      {model.nodes.map((node) => (
        <RailNodeDot key={node.id} node={node} />
      ))}
    </svg>
  );
}

interface LiveActivityTextProps {
  activities: readonly string[];
  fallback: string;
  reducedMotion: boolean;
}

function LiveActivityText({ activities, fallback, reducedMotion }: LiveActivityTextProps) {
  const [tick, setTick] = useState(0);
  const count = activities.length;

  useEffect(() => {
    if (count <= 1 || reducedMotion) return;
    const timer = window.setInterval(() => setTick((prev) => prev + 1), 2200);
    return () => window.clearInterval(timer);
  }, [count, reducedMotion]);

  const current = count > 0 ? activities[tick % count]! : fallback;
  const maskStyle = { WebkitMaskImage: ATC_TEXT_FADE_MASK, maskImage: ATC_TEXT_FADE_MASK };
  const animated = !reducedMotion && count > 1;
  return (
    <span className="block min-w-0 flex-1 overflow-hidden whitespace-nowrap" style={maskStyle}>
      {animated ? (
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={current}
            data-slot="atc-live-shimmer"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2 }}
            className="inline-block font-medium text-foreground"
          >
            {current}
          </motion.span>
        </AnimatePresence>
      ) : (
        <span data-slot="atc-live-shimmer" className="font-medium text-foreground">
          {current}
        </span>
      )}
    </span>
  );
}

function RetryTag({ node, labels }: { node: ComputedTaskNode; labels: AgentTaskCardLabels }) {
  if (!node.hasRetry) return null;
  const aria = labels.retryBadgeAria(node.retryCount, node.retryReason);
  return (
    <>
      <span
        data-slot="atc-retry-badge"
        title={node.retryReason}
        aria-label={aria}
        className={ATC_CLS.retryBadge}
      >
        <RotateCw
          size={10}
          strokeWidth={2.2}
          aria-hidden="true"
          data-slot={node.state === "live" ? "atc-retry-spin" : undefined}
        />
        <span>×{node.retryCount}</span>
      </span>
      {node.retryReason ? (
        <span data-slot="atc-retry-reason" className={ATC_CLS.retryReason}>
          {node.retryReason}
        </span>
      ) : null}
    </>
  );
}

interface SubtaskRowProps {
  node: ComputedTaskNode;
  labels: AgentTaskCardLabels;
  reducedMotion: boolean;
}

function SubtaskRow({ node, labels, reducedMotion }: SubtaskRowProps) {
  const textCls =
    node.state === "done"
      ? "truncate font-normal text-foreground"
      : "truncate font-normal text-muted-foreground";
  const agentCls =
    node.state === "todo" ? "inline-flex shrink-0 opacity-40" : "inline-flex shrink-0";
  return (
    <li
      data-slot="atc-subtask-row"
      data-state={node.state}
      data-retry={node.hasRetry ? "true" : undefined}
      className={ATC_CLS.subtaskRow}
      style={{ paddingLeft: node.cx + 14 }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        {node.state === "live" ? (
          <LiveActivityText
            activities={node.activities}
            fallback={node.label}
            reducedMotion={reducedMotion}
          />
        ) : (
          <span className={textCls}>{node.label}</span>
        )}
        <RetryTag node={node} labels={labels} />
      </div>
      {node.agent ? (
        <span data-slot="atc-row-agent" aria-hidden="true" className={agentCls}>
          <TaskAgentMark agent={node.agent} size={15} live={node.state === "live"} />
        </span>
      ) : null}
    </li>
  );
}

export interface TaskSubtasksStageProps {
  model: TaskCardComputedModel;
  labels: AgentTaskCardLabels;
  idPrefix: string;
  reducedMotion: boolean;
}

export function TaskSubtasksStage({
  model,
  labels,
  idPrefix,
  reducedMotion,
}: TaskSubtasksStageProps) {
  return (
    <div data-slot="atc-subtasks-stage" className={ATC_CLS.subtasksWrap}>
      <TaskRailSvg model={model} idPrefix={idPrefix} reducedMotion={reducedMotion} />
      <ul data-slot="atc-subtask-list" className={ATC_CLS.subtaskList}>
        {model.nodes.map((node) => (
          <SubtaskRow key={node.id} node={node} labels={labels} reducedMotion={reducedMotion} />
        ))}
      </ul>
    </div>
  );
}

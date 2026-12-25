"use client";

import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { countGroupSubagents, resolveSubagentState } from "./multi-agent-run.a-model.js";
import { AgentBadgeAvatar, RunSpinnerIcon, SubagentStatusIcon } from "./multi-agent-run.b-icons.js";
import type {
  MultiAgentRunContext,
  MultiAgentRunGroup,
  MultiAgentSubagent,
} from "./multi-agent-run.types.js";
import {
  MAR_CLS,
  MAR_COLLAPSE_DURATION,
  MAR_EASE,
  MAR_SWAP_DURATION,
} from "./multi-agent-run.variants.js";

function MultiAgentSubRow({
  subagent,
  isFirst,
  isLast,
  ctx,
}: {
  subagent: MultiAgentSubagent;
  isFirst: boolean;
  isLast: boolean;
  ctx: MultiAgentRunContext;
}) {
  const state = resolveSubagentState(subagent.state, ctx.runState);
  const working = state === "working";

  return (
    <li data-slot="mar-sub-row" data-state={state} className={MAR_CLS.subRow}>
      <span aria-hidden="true" className={isFirst ? MAR_CLS.treeFirstCorner : MAR_CLS.treeCorner} />
      {!isLast ? <span aria-hidden="true" className={MAR_CLS.treeStem} /> : null}
      <AgentBadgeAvatar agent={subagent.agent} size="sub" muted={state === "queued"} />
      <span className={MAR_CLS.subName}>{subagent.agent.name}</span>
      <span data-slot={working ? "mar-shimmer" : "mar-sub-task"} className={MAR_CLS.subTask}>
        {subagent.task}
      </span>
      <SubagentStatusIcon state={state} />
    </li>
  );
}

function GroupResultSubtitle({
  result,
  reducedMotion,
}: {
  result: string;
  reducedMotion: boolean;
}) {
  const transition = { duration: reducedMotion ? 0 : MAR_SWAP_DURATION, ease: MAR_EASE };
  return (
    <motion.span
      key="result"
      data-slot="mar-group-result"
      initial={reducedMotion ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reducedMotion ? undefined : { opacity: 0, y: -3 }}
      transition={transition}
      className={MAR_CLS.groupSubText}
    >
      {result}
    </motion.span>
  );
}

function GroupProgressSubtitle({
  group,
  workingCount,
  ctx,
}: {
  group: MultiAgentRunGroup;
  workingCount: number;
  ctx: MultiAgentRunContext;
}) {
  const transition = { duration: ctx.reducedMotion ? 0 : MAR_SWAP_DURATION, ease: MAR_EASE };
  return (
    <motion.span
      key="progress"
      data-slot="mar-group-lead"
      initial={ctx.reducedMotion ? false : { opacity: 0, y: 3 }}
      animate={{ opacity: 1, y: 0 }}
      exit={ctx.reducedMotion ? undefined : { opacity: 0, y: -3 }}
      transition={transition}
      className="flex min-w-0 items-center gap-1.5"
    >
      <span className={MAR_CLS.groupSubText}>
        {ctx.labels.leadSubagents(group.lead.name, group.subagents.length)}
      </span>
      {workingCount > 0 ? (
        <span data-slot="mar-group-active-pill" className={MAR_CLS.groupInlinePill}>
          {ctx.labels.runningCount(workingCount)}
        </span>
      ) : null}
    </motion.span>
  );
}

function GroupSubagentPanel({
  panelId,
  subagents,
  ctx,
}: {
  panelId: string;
  subagents: readonly MultiAgentSubagent[];
  ctx: MultiAgentRunContext;
}) {
  const transition = { duration: ctx.reducedMotion ? 0 : MAR_COLLAPSE_DURATION, ease: MAR_EASE };
  return (
    <motion.div
      id={panelId}
      key="sublist"
      initial={ctx.reducedMotion ? false : { height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={ctx.reducedMotion ? undefined : { height: 0, opacity: 0 }}
      transition={transition}
      className="overflow-hidden"
    >
      <ul className={MAR_CLS.subList}>
        {subagents.map((sub, idx) => (
          <MultiAgentSubRow
            key={sub.id}
            subagent={sub}
            isFirst={idx === 0}
            isLast={idx === subagents.length - 1}
            ctx={ctx}
          />
        ))}
      </ul>
    </motion.div>
  );
}

export interface MultiAgentGroupSectionProps {
  group: MultiAgentRunGroup;
  panelId: string;
  expanded: boolean;
  ctx: MultiAgentRunContext;
  onToggle: (groupId: string) => void;
}

function GroupHeaderButton({
  group,
  panelId,
  expanded,
  workingCount,
  showResult,
  ctx,
  onToggle,
}: {
  group: MultiAgentRunGroup;
  panelId: string;
  expanded: boolean;
  workingCount: number;
  showResult: boolean;
  ctx: MultiAgentRunContext;
  onToggle: (groupId: string) => void;
}) {
  return (
    <button
      type="button"
      data-slot="mar-group-trigger"
      aria-expanded={expanded}
      aria-controls={panelId}
      aria-label={ctx.labels.toggleGroup(group.title, expanded)}
      onClick={() => onToggle(group.id)}
      className={MAR_CLS.groupTrigger}
    >
      <AgentBadgeAvatar agent={group.lead} size="lead" />
      <span className={MAR_CLS.groupMeta}>
        <span className={MAR_CLS.groupTitle}>{group.title}</span>
        <span className={MAR_CLS.groupSubRow}>
          <AnimatePresence mode="wait" initial={false}>
            {showResult && group.result ? (
              <GroupResultSubtitle result={group.result} reducedMotion={ctx.reducedMotion} />
            ) : (
              <GroupProgressSubtitle group={group} workingCount={workingCount} ctx={ctx} />
            )}
          </AnimatePresence>
        </span>
      </span>
      <ChevronDown
        size={14}
        strokeWidth={2}
        aria-hidden="true"
        className={expanded ? MAR_CLS.chevron : `${MAR_CLS.chevron} -rotate-90`}
      />
    </button>
  );
}

export function MultiAgentGroupSection({
  group,
  panelId,
  expanded,
  ctx,
  onToggle,
}: MultiAgentGroupSectionProps) {
  const { workingCount, allDone } = countGroupSubagents(group, ctx.runState);
  const showResult = allDone && Boolean(group.result);

  return (
    <li
      data-slot="mar-group"
      data-expanded={expanded ? "true" : "false"}
      className={MAR_CLS.groupItem}
    >
      <GroupHeaderButton
        group={group}
        panelId={panelId}
        expanded={expanded}
        workingCount={workingCount}
        showResult={showResult}
        ctx={ctx}
        onToggle={onToggle}
      />
      <AnimatePresence initial={false}>
        {expanded ? (
          <GroupSubagentPanel panelId={panelId} subagents={group.subagents} ctx={ctx} />
        ) : null}
      </AnimatePresence>
    </li>
  );
}

const PLANNER_IDENTITY = {
  id: "planner-lead",
  name: "总控规划",
  mark: "compass" as const,
  color: "var(--ui-muted-foreground)",
};

export function MultiAgentPlanningRow({ ctx }: { ctx: MultiAgentRunContext }) {
  const stopped = ctx.runState === "stopped";
  return (
    <div data-slot="mar-planning-row" className={MAR_CLS.planningRow}>
      <AgentBadgeAvatar agent={PLANNER_IDENTITY} size="lead" muted={stopped} />
      <div className={MAR_CLS.groupMeta}>
        <span
          data-slot={stopped ? "mar-planning-stopped" : "mar-shimmer"}
          className={MAR_CLS.groupTitle}
        >
          {stopped ? ctx.labels.stopped : ctx.labels.planning}
        </span>
        <span className={MAR_CLS.groupSubText}>
          {stopped ? ctx.labels.emptyAgentsSummary : ctx.labels.planningDetail}
        </span>
      </div>
      {stopped ? <SubagentStatusIcon state="stopped" /> : <RunSpinnerIcon size={15} tone="muted" />}
    </div>
  );
}

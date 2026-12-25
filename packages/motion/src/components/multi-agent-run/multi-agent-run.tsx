"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useReducedMotion } from "motion/react";
import { useCallback, useId, useMemo, useState } from "react";
import {
  buildFooterStats,
  clampRunHeight,
  computeRunMetrics,
  DEFAULT_MULTI_AGENT_RUN_LABELS,
  omitMultiAgentRunProps,
  resolveMultiAgentRunData,
} from "./multi-agent-run.a-model.js";
import { MultiAgentGroupSection, MultiAgentPlanningRow } from "./multi-agent-run.c-group.js";
import {
  RunFooter,
  RunHeader,
  RunScrollOverlays,
  useAutoFollowScroll,
} from "./multi-agent-run.d-chrome.js";
import type {
  MultiAgentRunContext,
  MultiAgentRunData,
  MultiAgentRunLabels,
  MultiAgentRunMetrics,
  MultiAgentRunProps,
} from "./multi-agent-run.types.js";
import {
  MAR_CLS,
  marCardClass,
  marRootClass,
  marStateWrapClass,
  MULTI_AGENT_RUN_CSS,
} from "./multi-agent-run.variants.js";

function useCollapsedGroups() {
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(() => new Set());
  const toggleGroup = useCallback((groupId: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }, []);
  return { collapsed, toggleGroup };
}

function useMultiAgentRunModel<TSource>(props: MultiAgentRunProps<TSource>) {
  const reducedMotion = Boolean(useReducedMotion());
  const surface = props.surface ?? "clean";
  const height = clampRunHeight(props.height);
  const adapted = useAdaptedData<MultiAgentRunData, TSource>(props);
  const { goal, runs, state, elapsed, stats } = props;
  const resolved = resolveMultiAgentRunData({ goal, runs, state, elapsed, stats }, adapted);
  const status = resolveDataStatus(props.status, !resolved);
  const labels = useMemo<MultiAgentRunLabels>(
    () => ({ ...DEFAULT_MULTI_AGENT_RUN_LABELS, ...props.labels }),
    [props.labels],
  );
  const metrics = useMemo(
    () => (resolved ? computeRunMetrics(resolved, labels) : undefined),
    [resolved, labels],
  );
  const ctx = useMemo<MultiAgentRunContext>(
    () => ({ surface, labels, reducedMotion, runState: metrics?.runState ?? "running" }),
    [surface, labels, reducedMotion, metrics?.runState],
  );
  return { surface, height, resolved, status, labels, metrics, ctx };
}

interface MultiAgentRunBodyProps {
  data: MultiAgentRunData;
  metrics: MultiAgentRunMetrics;
  height: number;
  ctx: MultiAgentRunContext;
  onStop?: () => void;
  onRestart?: () => void;
}

function RunGroupList({
  runs,
  baseId,
  collapsed,
  ctx,
  onToggle,
}: {
  runs: MultiAgentRunData["runs"];
  baseId: string;
  collapsed: ReadonlySet<string>;
  ctx: MultiAgentRunContext;
  onToggle: (groupId: string) => void;
}) {
  if (runs.length === 0) return <MultiAgentPlanningRow ctx={ctx} />;
  return (
    <ul className={MAR_CLS.groupList}>
      {runs.map((group) => (
        <MultiAgentGroupSection
          key={group.id}
          group={group}
          panelId={`${baseId}-${group.id}`}
          expanded={!collapsed.has(group.id)}
          ctx={ctx}
          onToggle={onToggle}
        />
      ))}
    </ul>
  );
}

function RunScrollRegion(p: {
  runs: MultiAgentRunData["runs"];
  contentKey: string;
  height: number;
  baseId: string;
  collapsed: ReadonlySet<string>;
  ctx: MultiAgentRunContext;
  onToggle: (groupId: string) => void;
}) {
  const { scrollRef, chrome, handleScroll, jumpToLatest } = useAutoFollowScroll(
    p.contentKey,
    p.ctx.reducedMotion,
  );
  return (
    <div data-slot="mar-scroll-wrap" className={MAR_CLS.scrollWrap}>
      <div
        ref={scrollRef}
        data-slot="mar-scroll"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 固定高度滚动容器支持键盘聚焦滚动
        tabIndex={0}
        aria-label={p.ctx.labels.listLabel}
        onScroll={handleScroll}
        style={{ height: p.height }}
        className={MAR_CLS.scrollArea}
      >
        <RunGroupList
          runs={p.runs}
          baseId={p.baseId}
          collapsed={p.collapsed}
          ctx={p.ctx}
          onToggle={p.onToggle}
        />
      </div>
      <RunScrollOverlays
        canScrollUp={chrome.canScrollUp}
        canScrollDown={chrome.canScrollDown}
        showJump={!chrome.autoFollow && chrome.canScrollDown}
        reducedMotion={p.ctx.reducedMotion}
        jumpLabel={p.ctx.labels.jumpToLatest}
        onJump={jumpToLatest}
      />
    </div>
  );
}

function MultiAgentRunBody(p: MultiAgentRunBodyProps) {
  const baseId = useId();
  const { collapsed, toggleGroup } = useCollapsedGroups();
  const contentKey = `${p.data.runs.length}:${p.metrics.subagentCount}:${p.metrics.workingCount}:${collapsed.size}`;
  const footerStats = useMemo(() => buildFooterStats(p.data, p.ctx.labels), [p.data, p.ctx.labels]);

  return (
    <section
      aria-label={p.ctx.labels.regionLabel(p.data.goal)}
      className={marCardClass(p.ctx.surface)}
    >
      <RunHeader goal={p.data.goal} metrics={p.metrics} labels={p.ctx.labels} />
      <RunScrollRegion
        runs={p.data.runs}
        contentKey={contentKey}
        height={p.height}
        baseId={baseId}
        collapsed={collapsed}
        ctx={p.ctx}
        onToggle={toggleGroup}
      />
      <RunFooter
        stats={footerStats}
        isRunning={p.metrics.runState === "running"}
        labels={p.ctx.labels}
        onStop={p.onStop}
        onRestart={p.onRestart}
      />
    </section>
  );
}

export function MultiAgentRun<TSource = MultiAgentRunData>(props: MultiAgentRunProps<TSource>) {
  const model = useMultiAgentRunModel(props);

  return (
    <div
      data-slot="multi-agent-run"
      data-surface={model.surface}
      data-status={model.status}
      data-run-state={model.metrics?.runState}
      aria-busy={model.status === "loading" || undefined}
      className={marRootClass(props.className)}
      {...omitMultiAgentRunProps(props as MultiAgentRunProps<unknown>)}
    >
      <style>{MULTI_AGENT_RUN_CSS}</style>
      <DataState
        status={model.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={model.labels}
        skeletonRows={4}
        className={marStateWrapClass(model.surface)}
      >
        {model.resolved && model.metrics ? (
          <MultiAgentRunBody
            data={model.resolved}
            metrics={model.metrics}
            height={model.height}
            ctx={model.ctx}
            onStop={props.onStop}
            onRestart={props.onRestart}
          />
        ) : null}
      </DataState>
    </div>
  );
}

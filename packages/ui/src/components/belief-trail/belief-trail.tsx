"use client";

/**
 * BeliefTrail：按阅读顺序展示每份资料如何改变智能体的判断。
 * 资料由使用者经 data 提供（可经 adapter 转换），状态视图复用 DataState。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { TrailBadge, TrailEntries } from "./belief-trail.entries.js";
import {
  beliefPlan,
  DEFAULT_BELIEF_TRAIL_LABELS,
  type TrailAgent,
  type TrailPlan,
} from "./belief-trail.model.js";
import { TrailRail } from "./belief-trail.rail.js";
import type {
  BeliefTrailData,
  BeliefTrailItem,
  BeliefTrailLabels,
  BeliefTrailProps,
} from "./belief-trail.types.js";
import { beliefTrailVariants, trailMotion } from "./belief-trail.variants.js";

const EMPTY_ITEMS: BeliefTrailItem[] = [];

function TrailStatus({ plan }: { plan: TrailPlan }) {
  const { read, count, status, verdict } = plan;
  return (
    <output
      aria-atomic="true"
      className="ml-auto flex min-w-0 items-center gap-1.5 text-xs whitespace-nowrap"
    >
      {verdict ? (
        <TrailBadge verdict={verdict} />
      ) : (
        <>
          {count > 0 && (
            <svg
              aria-hidden="true"
              viewBox="0 0 12 12"
              width="12"
              height="12"
              fill="none"
              stroke="currentColor"
            >
              <circle cx={6} cy={6} r={5.25} />
              <circle
                cx={6}
                cy={6}
                r={2}
                pathLength={1}
                strokeWidth={4}
                strokeDasharray={`${read / count} 1`}
                transform="rotate(-90 6 6)"
              />
            </svg>
          )}
          {status}
        </>
      )}
    </output>
  );
}

function TrailBody({
  plan,
  agent,
  labels,
}: {
  plan: TrailPlan;
  agent: TrailAgent;
  labels: BeliefTrailLabels;
}) {
  return (
    <div className="px-4 py-3 [--trail-width:clamp(52px,20cqi,80px)] @[480px]:[--trail-width:112px]">
      <div
        aria-hidden="true"
        className="mb-0.5 flex h-[18px] w-(--trail-width) justify-between gap-1 px-0.5 text-[11px] leading-[18px]"
      >
        <span className="truncate">{labels.no}</span>
        <span className="truncate">{labels.yes}</span>
      </div>
      <div className="relative">
        <TrailRail plan={plan} />
        <TrailEntries plan={plan} agent={agent} labels={labels} />
      </div>
    </div>
  );
}

function nativeSectionProps<TSource>(props: BeliefTrailProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    expected: _expected,
    prior: _prior,
    labels: _labels,
    agent: _agent,
    title: _title,
    question: _question,
    className: _className,
    ...rest
  } = props;
  return rest;
}

export function BeliefTrail<TSource = BeliefTrailData>(props: BeliefTrailProps<TSource>) {
  const instance = useId();
  const sources = useAdaptedData(props) ?? EMPTY_ITEMS;
  const labels = useMemo(
    () => ({ ...DEFAULT_BELIEF_TRAIL_LABELS, ...props.labels }),
    [props.labels],
  );
  const expected = props.expected ?? sources.length;
  const status = resolveDataStatus(props.status, sources.length === 0 && expected <= 0);
  const plan = useMemo(
    () => beliefPlan(sources, expected, props.prior ?? 50, labels),
    [sources, expected, props.prior, labels],
  );
  const title = props.title ?? labels.title;

  return (
    <section
      aria-label={`${props.question ? `${title}：${props.question}` : title} ${instance}`}
      data-slot="belief-trail"
      className={cn(beliefTrailVariants, props.className)}
      {...nativeSectionProps(props)}
    >
      <style>{trailMotion}</style>
      <div className="flex h-9 items-center gap-2 px-4 pt-3">
        <span className="max-w-1/2 truncate font-medium text-card-foreground">{title}</span>
        {props.question && (
          <span className="hidden min-w-0 flex-1 truncate @[480px]:block" title={props.question}>
            {props.question}
          </span>
        )}
        {(status === "success" || status === "empty") && <TrailStatus plan={plan} />}
      </div>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        className="m-4 mt-2"
      >
        <TrailBody plan={plan} agent={props.agent} labels={labels} />
      </DataState>
    </section>
  );
}

"use client";

/**
 * DecisionLoop：事件分流决策环。事件、动作与模型由使用者提供（data，可经 adapter 转换），
 * 组件负责依次检查置信度阈值与业务规则、展示自动执行或人工复核的分流结果、轮播与状态视图。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { CornerLeftUp } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_DECISION_LOOP_LABELS,
  evaluateLoop,
  formatLoopCount,
  scoreBound,
  type Outcome,
} from "./decision-loop.model.js";
import { LoopGuards } from "./decision-loop.guards.js";
import { LoopActions, LoopInput, LoopScoring, type LoopView } from "./decision-loop.nodes.js";
import { Controls, usePlayback } from "./decision-loop.playback.js";
import type {
  DecisionLoopBaseProps,
  DecisionLoopData,
  DecisionLoopLabels,
  DecisionLoopProps,
  LoopAction,
  LoopRule,
} from "./decision-loop.types.js";
import { decisionLoopVariants } from "./decision-loop.variants.js";

const noRules: readonly LoopRule[] = [];

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: DecisionLoopProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    rules: _rules,
    review: _review,
    threshold: _threshold,
    defaultThreshold: _defaultThreshold,
    onThresholdChange: _onThresholdChange,
    activeIndex: _activeIndex,
    defaultActiveIndex: _defaultActiveIndex,
    onActiveIndexChange: _onActiveIndexChange,
    autoPlay: _autoPlay,
    onRoute: _onRoute,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useNotify(result: Outcome | undefined, notify: DecisionLoopBaseProps["onRoute"]) {
  const last = useRef<string>("");
  useEffect(() => {
    if (!result) {
      last.current = "";
      return;
    }
    const key = JSON.stringify([result.event.id, result.target]);
    if (last.current === key) return;
    last.current = key;
    notify?.(result.event, result.target);
  }, [notify, result]);
}

function useThreshold({
  threshold,
  defaultThreshold = 0.85,
  onThresholdChange,
}: DecisionLoopBaseProps) {
  const [manual, set] = useState(defaultThreshold);
  const value = scoreBound(threshold ?? manual);
  function change(delta: number) {
    const next = scoreBound(value + delta);
    if (next === value) return;
    if (threshold === undefined) set(next);
    onThresholdChange?.(next);
  }
  return { value, change };
}

function RoutingStatus({
  result,
  target,
  labels,
}: {
  result: Outcome;
  target?: string;
  labels: DecisionLoopLabels;
}) {
  return (
    <output className="sr-only">
      {labels.routing(
        result.event.title,
        result.choice?.label ?? "",
        result.score.toFixed(2),
        target ?? "",
      )}
    </output>
  );
}

function LearnPath({ label }: { label: string }) {
  return (
    <div
      className="pointer-events-none absolute right-[13%] bottom-3 left-[16%] hidden h-[30%] rounded-b-lg border-0 border-x border-b border-dashed border-trail/40 @min-[760px]/loop:block"
      aria-hidden
    >
      <span className="absolute bottom-0 left-1/2 flex -translate-x-1/2 translate-y-1/2 items-center gap-1 rounded-md bg-card px-2 text-[11px] text-trail-strong">
        <CornerLeftUp size={10} />
        {label}
      </span>
    </div>
  );
}

interface LoopStageProps {
  data: DecisionLoopData;
  props: DecisionLoopBaseProps;
  view: LoopView;
}

function LoopStage({ data, props, view }: LoopStageProps) {
  const { events, actions } = data;
  const { labels } = view;
  const rules = props.rules ?? noRules;
  const playback = usePlayback(events.length, props.autoPlay ?? true, props);
  const event = events[playback.index];
  const { value, change } = useThreshold(props);
  const result = useMemo(
    () => event && evaluateLoop(event, actions, rules, value),
    [event, actions, rules, value],
  );
  useNotify(result, props.onRoute);
  const destinations: LoopAction[] = [
    ...actions,
    { ...props.review, label: props.review?.label ?? labels.review, id: "review" },
  ];
  if (!result) return null;
  return (
    <>
      <div className="relative grid items-center gap-4 @min-[760px]/loop:grid-cols-[1.25fr_1.25fr_1fr] @min-[760px]/loop:gap-10 @min-[760px]/loop:pb-10">
        <LoopInput event={result.event} labels={labels}>
          <Controls {...playback} size={events.length} labels={labels} />
        </LoopInput>
        <div className="relative grid min-w-0 gap-7">
          <LoopScoring
            actions={actions}
            model={data.model ?? { id: "model", name: labels.model }}
            result={result}
            labels={labels}
          />
          <LoopGuards
            rules={rules}
            threshold={value}
            change={change}
            result={result}
            labels={labels}
          />
        </div>
        <LoopActions result={result} actions={destinations} view={view} />
        <LearnPath label={labels.learn} />
      </div>
      <RoutingStatus
        result={result}
        target={destinations.find((d) => d.id === result.target)?.label}
        labels={labels}
      />
    </>
  );
}

export function DecisionLoop<TSource = DecisionLoopData>(props: DecisionLoopProps<TSource>) {
  const data = useAdaptedData(props);
  const status: DataStatus = resolveDataStatus(props.status, !data || data.events.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_DECISION_LOOP_LABELS, ...props.labels }),
    [props.labels],
  );
  const view: LoopView = { labels, format: props.formatValue ?? formatLoopCount };
  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      className={cn(decisionLoopVariants, props.className)}
      data-slot="decision-loop"
      data-status={status}
    >
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        {data && <LoopStage data={data} props={props} view={view} />}
      </DataState>
    </div>
  );
}

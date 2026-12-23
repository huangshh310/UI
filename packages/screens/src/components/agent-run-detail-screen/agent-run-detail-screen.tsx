"use client";

/**
 * AgentRunDetailScreen：单次智能体运行步进时间轴详情页。
 * 顶部展示总耗时、费用、Token 总数与运行状态汇总带；主体在共享时间刻度轴上以不同语义色
 * 呈现推理思考、工具调用、子智能体与失败异常横条并支持类型筛选；点击任意步骤在检查器查看
 * 完整输入与输出载荷并支持单步重试。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  computeRunDetailTotalMs,
  countRunDetailSpanKinds,
  DEFAULT_AGENT_RUN_DETAIL_LABELS,
  filterRunDetailSpans,
  isAgentRunDetailEmpty,
  stripAgentRunDetailProps,
  useRunDetailControlledState,
} from "./agent-run-detail-screen.a-model.js";
import { RunDetailSummaryBand } from "./agent-run-detail-screen.b-summary.js";
import { RunDetailWaterfallPane } from "./agent-run-detail-screen.c-waterfall.js";
import { RunDetailInspectorPane } from "./agent-run-detail-screen.d-inspector.js";
import type {
  AgentRunDetailData,
  AgentRunDetailScreenProps,
  AgentRunSpan,
  AgentRunSpanFilter,
} from "./agent-run-detail-screen.types.js";
import { agentRunDetailRootVariants } from "./agent-run-detail-screen.variants.js";

const EMPTY_RUN_DETAIL_DATA: AgentRunDetailData = {
  runId: "",
  title: "",
  summary: { totalDurationMs: 0, totalCostUsd: 0, totalTokens: 0, status: "succeeded" },
  spans: [],
};

const useAgentRunDetailState = <TSource,>(props: AgentRunDetailScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentRunDetailData, TSource>(props);
  const model = adapted ?? EMPTY_RUN_DETAIL_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_RUN_DETAIL_LABELS, ...props.labels }),
    [props.labels],
  );
  const [kindFilter, setKindFilter] = useRunDetailControlledState<AgentRunSpanFilter>(
    props.kindFilter,
    props.defaultKindFilter ?? "all",
    props.onKindFilterChange,
  );
  const [selectedSpanId, setSelectedSpanId] = useRunDetailControlledState<string>(
    props.selectedSpanId,
    props.defaultSelectedSpanId ?? model.spans[0]?.id ?? "",
  );
  const [retriedSpanIds, setRetriedSpanIds] = useState<readonly string[]>([]);
  const [paused, setPaused] = useState(false);

  const kindCounts = useMemo(() => countRunDetailSpanKinds(model.spans), [model.spans]);
  const visibleSpans = useMemo(
    () => filterRunDetailSpans(model.spans, kindFilter),
    [model.spans, kindFilter],
  );
  const totalMs = useMemo(
    () => computeRunDetailTotalMs(model.spans, model.summary.totalDurationMs),
    [model.spans, model.summary.totalDurationMs],
  );
  const selectedSpan =
    model.spans.find((item) => item.id === selectedSpanId) ?? visibleSpans[0] ?? null;

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentRunDetailEmpty(adapted)),
    kindFilter,
    setKindFilter,
    kindCounts,
    visibleSpans,
    totalMs,
    selectedSpan,
    retriedSpanIds,
    setRetriedSpanIds,
    setSelectedSpanId,
    paused,
    setPaused,
  };
};

type RunDetailState = ReturnType<typeof useAgentRunDetailState>;

const RunDetailSplitBody = ({
  uid,
  state,
  formatValue,
  onSelectSpan,
  onRetrySpan,
}: {
  uid: string;
  state: RunDetailState;
  formatValue?: (value: number) => string;
  onSelectSpan: (span: AgentRunSpan) => void;
  onRetrySpan: (span: AgentRunSpan) => void;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden @[920px]:grid-cols-[minmax(0,1fr)_380px]">
    <RunDetailWaterfallPane
      regionLabel={`${state.labels.waterfallRegionLabel} (${uid})`}
      spans={state.visibleSpans}
      totalMs={state.totalMs}
      selectedSpanId={state.selectedSpan?.id ?? ""}
      retriedSpanIds={state.retriedSpanIds}
      labels={state.labels}
      formatValue={formatValue}
      onSelectSpan={onSelectSpan}
    />
    <RunDetailInspectorPane
      regionLabel={`${state.labels.inspectorRegionLabel} (${uid})`}
      span={state.selectedSpan}
      retried={state.selectedSpan ? state.retriedSpanIds.includes(state.selectedSpan.id) : false}
      labels={state.labels}
      formatValue={formatValue}
      onRetrySpan={onRetrySpan}
    />
  </div>
);

interface RunDetailWorkspaceProps {
  uid: string;
  state: RunDetailState;
  formatValue?: (value: number) => string;
  onRetry?: () => void;
  onSelectSpan?: (span: AgentRunSpan) => void;
  onRetrySpan?: (span: AgentRunSpan) => void;
}

const createRunDetailHandlers = (props: RunDetailWorkspaceProps) => {
  const handleSelectSpan = (span: AgentRunSpan) => {
    props.state.setSelectedSpanId(span.id);
    props.onSelectSpan?.(span);
  };
  const handleRetrySpan = (span: AgentRunSpan) => {
    props.state.setRetriedSpanIds((prev) => (prev.includes(span.id) ? prev : [...prev, span.id]));
    props.onRetrySpan?.(span);
  };
  const handleHeaderRetry = () => {
    if (props.onRetry) {
      props.onRetry();
      return;
    }
    const target =
      props.state.model.spans.find((item) => item.kind === "failure") ?? props.state.selectedSpan;
    if (target) handleRetrySpan(target);
  };
  return { handleSelectSpan, handleRetrySpan, handleHeaderRetry };
};

const RunDetailWorkspace = (props: RunDetailWorkspaceProps) => {
  const { uid, state, formatValue } = props;
  const { handleSelectSpan, handleRetrySpan, handleHeaderRetry } = createRunDetailHandlers(props);

  return (
    <>
      <RunDetailSummaryBand
        regionLabel={`${state.labels.summaryRegionLabel} (${uid})`}
        runId={state.model.runId}
        title={state.model.title}
        subtitle={state.model.subtitle}
        agentName={state.model.agentName}
        modelName={state.model.modelName}
        startedAtLabel={state.model.startedAtLabel}
        summary={state.model.summary}
        spans={state.model.spans}
        kindFilter={state.kindFilter}
        kindCounts={state.kindCounts}
        paused={state.paused}
        labels={state.labels}
        formatValue={formatValue}
        onKindFilterChange={state.setKindFilter}
        onTogglePause={() => state.setPaused((prev) => !prev)}
        onHeaderRetry={handleHeaderRetry}
      />
      <RunDetailSplitBody
        uid={uid}
        state={state}
        formatValue={formatValue}
        onSelectSpan={handleSelectSpan}
        onRetrySpan={handleRetrySpan}
      />
    </>
  );
};

const wrapRunDetailShell = <TSource,>(
  props: AgentRunDetailScreenProps<TSource>,
  domProps: Record<string, unknown>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentRunDetailScreen = <TSource = AgentRunDetailData,>(
  props: AgentRunDetailScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentRunDetailState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentRunDetailProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-run-detail-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentRunDetailRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <RunDetailWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onRetry={props.onRetry}
          onSelectSpan={props.onSelectSpan}
          onRetrySpan={props.onRetrySpan}
        />
      </DataState>
    </div>
  );

  return wrapRunDetailShell(props, domProps, screenNode);
};

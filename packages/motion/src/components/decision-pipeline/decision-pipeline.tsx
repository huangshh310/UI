"use client";

/**
 * DecisionPipeline：逐步展示结构化模型调用的决策流水线。步骤与请求运行结果由使用者提供
 * （data，可经 adapter 转换），组件负责逐步播放、阶段详情展开、请求切换回调与加载 / 空 / 错误状态。
 */
import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import {
  DEFAULT_DECISION_PIPELINE_LABELS,
  pipeCost,
  pipeDuration,
  pipelineStages,
  type PipeView,
  type Stage,
} from "./decision-pipeline.model.js";
import { PipeRequest, PipeWire, StageButton } from "./decision-pipeline.nodes.js";
import { Playback, useProgress, type Progress } from "./decision-pipeline.playback.js";
import type {
  DecisionPipelineBaseProps,
  DecisionPipelineData,
  DecisionPipelineProps,
  PipeRun,
} from "./decision-pipeline.types.js";
import { decisionPipelineVariants, pipeTrack } from "./decision-pipeline.variants.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: DecisionPipelineProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    autoPlay: _autoPlay,
    activeIndex: _activeIndex,
    defaultActiveIndex: _defaultActiveIndex,
    onActiveIndexChange: _onActiveIndexChange,
    expandedStage: _expandedStage,
    defaultExpandedStage: _defaultExpandedStage,
    onExpandedStageChange: _onExpandedStageChange,
    formatDuration: _formatDuration,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function PipelineSummary({ nodes, run, view }: { nodes: Stage[]; run: PipeRun; view: PipeView }) {
  const done = nodes.filter((n) => n.result && n.status === "done");
  const ms = done.reduce((a, n) => a + n.result!.ms, 0);
  const cost = done.reduce((a, n) => a + n.result!.cost, 0);
  return (
    <output className="flex-1 tabular-nums" data-slot="decision-pipeline-summary">
      {nodes.at(-1)?.status === "done" && (
        <span className="sr-only">
          {view.labels.outcome(run.title, run.action.label, run.action.status)}
        </span>
      )}
      {view.labels.summary(done.length, view.formatDuration(ms), view.formatCost(cost))}
    </output>
  );
}

interface TrackProps {
  nodes: Stage[];
  run: PipeRun;
  progress: Progress;
  view: PipeView;
}

function Track({ nodes, run, progress, view }: TrackProps) {
  const input = run.text ?? run.title;
  const { expanded, expand } = progress;
  return (
    <div className={pipeTrack}>
      {[null, ...nodes].map((node, i) => {
        const incoming = nodes[i - 2]?.wire ?? input;
        const open = node !== null && expanded === node.id;
        return (
          <div key={node?.id ?? "request"} className="relative min-w-0">
            {node ? (
              <StageButton
                node={node}
                incoming={incoming}
                open={open}
                toggle={() => expand(open ? null : node.id)}
                view={view}
              />
            ) : (
              <PipeRequest run={run} labels={view.labels} />
            )}
            {i < nodes.length && (
              <PipeWire
                turn={i % 3 === 2}
                label={
                  !node ? view.labels.inputWire : node.status === "done" ? node.wire : undefined
                }
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function PipelineStage({
  data,
  props,
  view,
}: {
  data: DecisionPipelineData;
  props: DecisionPipelineBaseProps;
  view: PipeView;
}) {
  const { steps, runs } = data;
  const progress = useProgress(runs, steps.length, props);
  const run = runs[progress.index]!;
  const nodes = pipelineStages(run, steps, progress.progress, view.labels);
  return (
    <fieldset
      className="m-0 min-w-0 border-0 p-0"
      onKeyDownCapture={(e) => {
        if (e.key === "Escape" && progress.expanded !== null) progress.expand(null);
      }}
    >
      <Track nodes={nodes} run={run} progress={progress} view={view} />
      <div className="mt-4 flex flex-wrap items-center gap-1 text-muted-foreground">
        <PipelineSummary nodes={nodes} run={run} view={view} />
        <div className="flex items-center gap-1 rounded-md bg-card shadow-sm">
          <Playback progress={progress} size={runs.length} labels={view.labels} />
        </div>
      </div>
    </fieldset>
  );
}

export function DecisionPipeline<TSource = DecisionPipelineData>(
  props: DecisionPipelineProps<TSource>,
) {
  const data = useAdaptedData(props);
  const status: DataStatus = resolveDataStatus(props.status, !data || data.runs.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_DECISION_PIPELINE_LABELS, ...props.labels }),
    [props.labels],
  );
  const view: PipeView = {
    labels,
    formatDuration: props.formatDuration ?? pipeDuration,
    formatCost: props.formatValue ?? pipeCost,
  };
  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      className={cn(decisionPipelineVariants, props.className)}
      data-slot="decision-pipeline"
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
        {data && <PipelineStage data={data} props={props} view={view} />}
      </DataState>
    </div>
  );
}

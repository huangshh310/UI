"use client";

/**
 * TaintFlow：以时序泳道可视化 Prompt 注入污染在参与方之间的传播路径。数据由使用者提供（data，可经 adapter 转换），
 * 组件负责污染传播推导、拦截标记、步骤详情、选中状态（受控 / 非受控）与加载 / 空 / 错误状态。
 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useMemo, useState, type ReactNode } from "react";
import { StepDetailCard } from "./taint-flow.detail.js";
import {
  analyzeTaintFlow,
  DEFAULT_TAINT_FLOW_LABELS,
  type TaintAnalysis,
} from "./taint-flow.model.js";
import { MessageStepRow, ParticipantHeaderRow } from "./taint-flow.parts.js";
import type {
  TaintFlowBaseProps,
  TaintFlowData,
  TaintFlowLabels,
  TaintFlowProps,
  TaintMessage,
  TaintParticipant,
} from "./taint-flow.types.js";
import { tfRoot, tfWrap } from "./taint-flow.variants.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: TaintFlowProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    surface: _surface,
    selectedId: _selectedId,
    defaultSelectedId: _defaultSelectedId,
    onSelectedIdChange: _onSelectedIdChange,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function LifelinesBackdrop(props: {
  participants: readonly TaintParticipant[];
  taintedActors: Set<string>;
}) {
  return (
    <div
      aria-hidden="true"
      style={{
        gridTemplateColumns: `28px repeat(${props.participants.length}, minmax(7.5rem, 1fr))`,
      }}
      className="pointer-events-none absolute inset-0 grid gap-2"
    >
      <span />
      {props.participants.map((actor) => {
        const tainted = props.taintedActors.has(actor.id);
        return (
          <div key={actor.id} className="relative flex justify-center">
            <span
              className={cn(
                "h-full w-px border-l border-dashed",
                tainted ? "border-destructive/55" : "border-border",
              )}
            />
            <span
              className={cn(
                "absolute top-3 bottom-3 w-1.5 rounded-full",
                tainted
                  ? "bg-destructive/18 ring-1 ring-destructive/40"
                  : "bg-muted/85 ring-1 ring-border/70",
              )}
            />
          </div>
        );
      })}
    </div>
  );
}

function TaintFlowHeader({
  title,
  firstTaintStep,
  labels,
}: {
  title: ReactNode;
  firstTaintStep: number | null;
  labels: TaintFlowLabels;
}) {
  return (
    <div
      data-slot="taint-flow-header"
      className="mb-2.5 flex flex-wrap items-center justify-between gap-2"
    >
      <span className="text-sm font-semibold text-card-foreground">{title}</span>
      {firstTaintStep !== null && (
        <span
          aria-live="polite"
          className="inline-flex items-center gap-1.5 rounded-full bg-destructive/12 px-2.5 py-0.5 text-xs font-medium text-destructive"
        >
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-destructive" />
          {labels.taintedFrom(firstTaintStep)}
        </span>
      )}
    </div>
  );
}

function TaintSwimlanes({
  participants,
  analysis,
  colIndex,
  selectedId,
  labels,
  onToggle,
}: {
  participants: readonly TaintParticipant[];
  analysis: TaintAnalysis;
  colIndex: Map<string, number>;
  selectedId: string | null;
  labels: TaintFlowLabels;
  onToggle: (id: string) => void;
}) {
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 可滚动泳道容器用 group 承载无障碍名称，避免多实例产生重复 region 地标
      role="group"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 窄屏下支持键盘横向滚动浏览完整时序图
      tabIndex={0}
      aria-label={labels.region}
      data-slot="taint-flow-lanes"
      className={tfWrap}
    >
      <div className="min-w-[38rem] rounded-xl group-data-[surface=classic]/tf:bg-card group-data-[surface=classic]/tf:p-3 group-data-[surface=classic]/tf:ring-1 group-data-[surface=classic]/tf:ring-border/80">
        <ParticipantHeaderRow participants={participants} taintedActors={analysis.taintedActors} />
        <div className="relative">
          <LifelinesBackdrop participants={participants} taintedActors={analysis.taintedActors} />
          <div className="relative z-[1] flex flex-col">
            {analysis.steps.map((step) => (
              <MessageStepRow
                key={step.msg.id}
                colCount={Math.max(1, participants.length)}
                colIndex={colIndex}
                onSelect={() => onToggle(step.msg.id)}
                selected={selectedId === step.msg.id}
                labels={labels}
                step={step}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** 选中消息的受控 / 非受控合一 */
function useSelectedStep(props: TaintFlowBaseProps, messages: readonly TaintMessage[]) {
  const [inner, setInner] = useState<string | null>(props.defaultSelectedId ?? null);
  const selectedId = props.selectedId === undefined ? inner : props.selectedId;
  const select = (id: string | null) => {
    if (props.selectedId === undefined) setInner(id);
    props.onSelectedIdChange?.(id, messages.find((msg) => msg.id === id) ?? null);
  };
  return { selectedId, select };
}

interface TaintFlowContentProps {
  data: TaintFlowData;
  analysis: TaintAnalysis;
  props: TaintFlowBaseProps;
  labels: TaintFlowLabels;
}

function TaintFlowContent({ data, analysis, props, labels }: TaintFlowContentProps) {
  const { selectedId, select } = useSelectedStep(props, data.messages);
  const actorMap = useMemo(
    () => new Map(data.participants.map((p) => [p.id, p])),
    [data.participants],
  );
  const colIndex = useMemo(
    () => new Map(data.participants.map((p, idx) => [p.id, idx])),
    [data.participants],
  );
  const selectedStep = analysis.steps.find((s) => s.msg.id === selectedId) ?? null;
  return (
    <>
      <TaintSwimlanes
        analysis={analysis}
        colIndex={colIndex}
        labels={labels}
        onToggle={(id) => select(selectedId === id ? null : id)}
        participants={data.participants}
        selectedId={selectedId}
      />
      {selectedStep && (
        <StepDetailCard
          actorMap={actorMap}
          firstTaintStep={analysis.firstTaintStep}
          guard={data.guard ?? labels.guard}
          labels={labels}
          onClose={() => select(null)}
          step={selectedStep}
          taintSourceName={analysis.taintSourceName}
        />
      )}
    </>
  );
}

const isEmptyFlow = (data: TaintFlowData | undefined) =>
  !data || data.participants.length === 0 || data.messages.length === 0;

export function TaintFlow<TSource = TaintFlowData>(props: TaintFlowProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, isEmptyFlow(data));
  const labels = useMemo(() => ({ ...DEFAULT_TAINT_FLOW_LABELS, ...props.labels }), [props.labels]);
  const analysis = useMemo(
    () => (data ? analyzeTaintFlow(data.participants, data.messages) : null),
    [data],
  );
  const settled = status === "success" && data && analysis ? { data, analysis } : null;

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={status === "loading" || undefined}
      data-slot="taint-flow"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      className={cn(tfRoot, props.className)}
    >
      <TaintFlowHeader
        firstTaintStep={settled ? settled.analysis.firstTaintStep : null}
        labels={labels}
        title={props.title ?? labels.title}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
      >
        {settled && (
          <TaintFlowContent
            data={settled.data}
            analysis={settled.analysis}
            props={props}
            labels={labels}
          />
        )}
      </DataState>
    </div>
  );
}

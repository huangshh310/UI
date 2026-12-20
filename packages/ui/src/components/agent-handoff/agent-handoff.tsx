"use client";

/**
 * AgentHandoff：任务在多个代理之间的接力。数据由使用者提供（data，可经 adapter 从自有接口数据转换），
 * 组件负责渲染接力链、交接明细、加载 / 空 / 错误状态，分配与恢复动作经回调交给使用者。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, type ReactNode } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { HandoffStage } from "./agent-handoff.chain.js";
import {
  DEFAULT_AGENT_HANDOFF_LABELS,
  formatHandoffCost,
  formatHandoffDuration,
  type HandoffView,
} from "./agent-handoff.model.js";
import type { AgentHandoffData, AgentHandoffProps } from "./agent-handoff.types.js";
import { handoffStyle } from "./agent-handoff.variants.js";

const HandoffHeader = ({
  titleId,
  title,
  summary,
}: {
  titleId: string;
  title: ReactNode;
  summary?: string;
}) => (
  <header
    data-slot="agent-handoff-header"
    className="flex flex-wrap items-center justify-between gap-2"
  >
    <h2
      id={titleId}
      className="m-0 truncate text-[13px] font-semibold tracking-tight text-foreground"
    >
      {title}
    </h2>
    {summary && (
      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">{summary}</span>
    )}
  </header>
);

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: AgentHandoffProps<TSource>) {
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
    labels: _labels,
    formatCost: _formatCost,
    formatDuration: _formatDuration,
    onAssign: _onAssign,
    onRestore: _onRestore,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useHandoffView({
  labels,
  formatCost,
  formatDuration,
}: Pick<AgentHandoffProps, "labels" | "formatCost" | "formatDuration">): HandoffView {
  const merged = useMemo(() => ({ ...DEFAULT_AGENT_HANDOFF_LABELS, ...labels }), [labels]);
  return {
    labels: merged,
    formatCost: formatCost ?? formatHandoffCost,
    formatDuration: formatDuration ?? formatHandoffDuration,
  };
}

export function AgentHandoff<TSource = AgentHandoffData>(props: AgentHandoffProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.agents.length === 0);
  const view = useHandoffView(props);
  const titleId = useId();
  const settled = status === "success" ? data : undefined;
  const columns = Math.max(2, settled?.agents.length ?? 0);

  return (
    <article
      data-slot="agent-handoff"
      data-status={status}
      data-agent-count={columns}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(
        "flex w-full min-w-0 flex-col gap-4 font-sans text-foreground",
        props.className,
      )}
      {...nativeArticleProps(props)}
    >
      <HandoffHeader
        titleId={titleId}
        title={props.title ?? "代理接力"}
        summary={settled && view.labels.summary(settled.agents.length, settled.handoffs.length)}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
      >
        {settled && (
          <HandoffStage
            agents={settled.agents}
            handoffs={settled.handoffs}
            view={view}
            onAssign={props.onAssign}
            onRestore={props.onRestore}
          />
        )}
      </DataState>
      {settled && <style>{handoffStyle(columns)}</style>}
    </article>
  );
}

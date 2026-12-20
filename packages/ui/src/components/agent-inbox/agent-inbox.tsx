"use client";

/**
 * AgentInbox：按「需要你 / 运行中 / 已完成」分栏的智能体任务收件箱。
 * 任务由使用者提供（data，可经 adapter 转换）；卡片可展开最近步骤，批准、拒绝、重试与打开只回调使用者，
 * 使用者更新数据后卡片以滑入动画换栏；数据区域支持加载 / 空 / 错误状态。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { DEFAULT_AGENT_INBOX_LABELS, formatInboxElapsed } from "./agent-inbox.model.js";
import { AgentInboxBoard, AgentInboxHeader, AgentInboxList } from "./agent-inbox.parts.js";
import type { AgentInboxProps, AgentInboxTask } from "./agent-inbox.types.js";
import {
  AGENT_INBOX_CSS,
  AGENT_INBOX_STYLE_ID,
  agentInboxVariants,
} from "./agent-inbox.variants.js";
import { useAgentInbox } from "./use-agent-inbox.js";

const NO_TASKS: AgentInboxTask[] = [];

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: AgentInboxProps<TSource>) {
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
    crumb: _crumb,
    view: _view,
    defaultView: _defaultView,
    onViewChange: _onViewChange,
    expanded: _expanded,
    defaultExpanded: _defaultExpanded,
    onExpandedChange: _onExpandedChange,
    labels: _labels,
    formatElapsed: _formatElapsed,
    onApprove: _onApprove,
    onReject: _onReject,
    onRetryTask: _onRetryTask,
    onOpen: _onOpen,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function AgentInboxBody<TSource>({
  props,
  status,
  state,
  labels,
}: {
  props: AgentInboxProps<TSource>;
  status: ReturnType<typeof resolveDataStatus>;
  state: ReturnType<typeof useAgentInbox>;
  labels: typeof DEFAULT_AGENT_INBOX_LABELS;
}) {
  const listProps = {
    tasks: state.resolved,
    expandedIds: state.expanded,
    enteringIds: state.entering,
    confirming: state.confirming,
    actions: state.actions,
    labels,
  };
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
    >
      {state.view === "board" ? (
        <AgentInboxBoard {...listProps} />
      ) : (
        <AgentInboxList {...listProps} />
      )}
    </DataState>
  );
}

export function AgentInbox<TSource = AgentInboxTask[]>(props: AgentInboxProps<TSource>) {
  const tasks = useAdaptedData(props) ?? NO_TASKS;
  const status = resolveDataStatus(props.status, tasks.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_INBOX_LABELS, ...props.labels }),
    [props.labels],
  );
  const titleId = useId();
  const state = useAgentInbox(tasks, props, props.formatElapsed ?? formatInboxElapsed);

  return (
    <article
      data-slot="agent-inbox"
      data-status={status}
      data-view={state.view}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(agentInboxVariants(), props.className)}
      {...nativeArticleProps(props)}
    >
      <style id={AGENT_INBOX_STYLE_ID}>{AGENT_INBOX_CSS}</style>
      <AgentInboxHeader
        titleId={titleId}
        title={props.title ?? "智能体收件箱"}
        crumb={props.crumb ?? "Agents"}
        view={state.view}
        labels={labels}
        onViewChange={state.setView}
      />
      <AgentInboxBody props={props} status={status} state={state} labels={labels} />
    </article>
  );
}

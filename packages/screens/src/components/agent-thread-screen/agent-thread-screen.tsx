"use client";

/**
 * AgentThreadScreen：单线程编排对话页。
 * 顶部连接状态条支持断线重连态并提示“断线期间智能体后台持续运行”，
 * 主体叙事流穿插紧凑任务进度卡、待确认决策卡与折叠为一行的并行工具调用摘要条，
 * 底部持续提供可发送追问的输入框。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_AGENT_THREAD_LABELS,
  isAgentThreadDataEmpty,
  stripAgentThreadProps,
  useThreadControlledState,
} from "./agent-thread-screen.a-model.js";
import { ThreadHeaderSection } from "./agent-thread-screen.b-connection.js";
import {
  ThreadComposerBar,
  ThreadContextRail,
  ThreadStreamPane,
} from "./agent-thread-screen.d-stream.js";
import type {
  AgentThreadData,
  AgentThreadEntry,
  AgentThreadScreenProps,
} from "./agent-thread-screen.types.js";
import { agentThreadRootVariants } from "./agent-thread-screen.variants.js";

const EMPTY_THREAD_DATA: AgentThreadData = {
  title: "",
  agentName: "",
  entries: [],
};

const useAgentThreadState = <TSource,>(props: AgentThreadScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentThreadData, TSource>(props);
  const model = adapted ?? EMPTY_THREAD_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_THREAD_LABELS, ...props.labels }),
    [props.labels],
  );
  const [connectionStatus, setConnectionStatus] = useThreadControlledState(
    props.connectionStatus,
    props.defaultConnectionStatus ?? model.connectionStatus ?? "connected",
    props.onConnectionStatusChange,
  );
  const [draft, setDraft] = useThreadControlledState(props.draft, "", props.onDraftChange);
  const [appendedEntries, setAppendedEntries] = useState<readonly AgentThreadEntry[]>([]);
  const [resolvedDecisions, setResolvedDecisions] = useState<Readonly<Record<string, string>>>({});
  const entries = useMemo(
    () => [...model.entries, ...appendedEntries],
    [model.entries, appendedEntries],
  );

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentThreadDataEmpty(adapted)),
    connectionStatus,
    setConnectionStatus,
    entries,
    resolvedDecisions,
    draft,
    setDraft,
    setAppendedEntries,
    setResolvedDecisions,
  };
};

const createThreadHandlers = <TSource,>(
  props: AgentThreadScreenProps<TSource>,
  state: ReturnType<typeof useAgentThreadState>,
) => ({
  onReconnect: () => {
    state.setConnectionStatus("connected");
    props.onReconnect?.();
  },
  onSimulateDisconnect: () => state.setConnectionStatus("disconnected"),
  onResolveDecision: (decisionId: string, optionId: string) => {
    state.setResolvedDecisions((prev) => ({ ...prev, [decisionId]: optionId }));
    props.onResolveDecision?.(decisionId, optionId);
  },
  onSubmitMessage: () => {
    const trimmed = state.draft.trim();
    if (!trimmed) return;
    state.setAppendedEntries((prev) => [
      ...prev,
      {
        id: `user-followup-${prev.length + 1}`,
        kind: "message",
        role: "user",
        author: state.labels.currentUserAuthor,
        timestamp: state.labels.justNowTimestamp,
        content: trimmed,
      },
    ]);
    state.setDraft("");
    props.onSendMessage?.(trimmed);
  },
});

interface ThreadWorkspaceProps {
  uid: string;
  state: ReturnType<typeof useAgentThreadState>;
  handlers: ReturnType<typeof createThreadHandlers>;
  formatValue?: (value: number) => string;
}

const ThreadMainColumn = ({ uid, state, handlers, formatValue }: ThreadWorkspaceProps) => (
  <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-card">
    <ThreadStreamPane
      regionLabel={`${state.labels.streamRegionLabel} (${uid})`}
      entries={state.entries}
      resolvedDecisions={state.resolvedDecisions}
      labels={state.labels}
      formatValue={formatValue}
      onResolveDecision={handlers.onResolveDecision}
    />
    <ThreadComposerBar
      inputId={`agent-thread-composer-${uid}`}
      regionLabel={`${state.labels.composerRegionLabel} (${uid})`}
      draft={state.draft}
      connectionStatus={state.connectionStatus}
      labels={state.labels}
      onDraftChange={state.setDraft}
      onSubmitMessage={handlers.onSubmitMessage}
    />
  </div>
);

const ThreadWorkspaceContent = (props: ThreadWorkspaceProps) => (
  <>
    <ThreadHeaderSection
      threadId={props.state.model.threadId}
      title={props.state.model.title}
      subtitle={props.state.model.subtitle}
      agentName={props.state.model.agentName}
      connectionStatus={props.state.connectionStatus}
      labels={props.state.labels}
      onReconnect={props.handlers.onReconnect}
      onSimulateDisconnect={props.handlers.onSimulateDisconnect}
    />
    <div className="flex min-h-0 flex-1 overflow-hidden bg-card">
      <ThreadMainColumn {...props} />
      <ThreadContextRail
        agentName={props.state.model.agentName}
        subtitle={props.state.model.subtitle}
        threadId={props.state.model.threadId}
        entries={props.state.entries}
        resolvedDecisions={props.state.resolvedDecisions}
        labels={props.state.labels}
        formatValue={props.formatValue}
      />
    </div>
  </>
);

const wrapThreadShell = <TSource,>(props: AgentThreadScreenProps<TSource>, content: ReactNode) =>
  props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
      showWorkspace={false}
      header={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentThreadScreen = <TSource = AgentThreadData,>(
  props: AgentThreadScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentThreadState(props);
  const handlers = createThreadHandlers(props, state);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripAgentThreadProps(props)}
      data-slot="agent-thread-screen"
      data-connection-status={state.connectionStatus}
      className={cn(
        agentThreadRootVariants({ embedded: isEmbedded }),
        isEmbedded ? undefined : props.className,
      )}
      style={isEmbedded ? undefined : props.style}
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
        <ThreadWorkspaceContent
          uid={uid}
          state={state}
          handlers={handlers}
          formatValue={props.formatValue}
        />
      </DataState>
    </div>
  );

  return wrapThreadShell(props, content);
};

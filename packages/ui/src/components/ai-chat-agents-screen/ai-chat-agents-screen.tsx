"use client";

/**
 * AiChatAgentsScreen：窄对话栏配多智能体点阵进度看板。
 * 左侧窄对话流承接协调器对话与智能体阻塞提问并支持直接回复解锁；
 * 右侧展示多智能体并行任务状态点阵（已完成/运行中/阻塞等待/待执行），
 * 点击阻塞节点可定位对应提问并在回复后实时更新节点状态与触发 onResolveBlocker。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  applyResolvedBlockers,
  DEFAULT_AGENTS_SCREEN_LABELS,
  defaultFormatAgentsNumber,
  filterAgentsByStatus,
  findSelectedNodeInfo,
  isAgentsScreenDataEmpty,
  stripAgentsControlProps,
  summarizeAgentsBoard,
  useAgentsControlledState,
} from "./ai-chat-agents-screen.a-model.js";
import { AgentsBoardHeader, AgentsMatrixBoard } from "./ai-chat-agents-screen.b-matrix.js";
import { AgentsNarrowChatPane } from "./ai-chat-agents-screen.c-chat.js";
import type {
  AgentBlockerPrompt,
  AgentChatEntry,
  AgentRunRow,
  AgentStatusFilter,
  AgentTaskNode,
  AiChatAgentsScreenBaseProps,
  AiChatAgentsScreenData,
  AiChatAgentsScreenProps,
} from "./ai-chat-agents-screen.types.js";
import { agentsScreenRootVariants } from "./ai-chat-agents-screen.variants.js";

const EMPTY_AGENTS_DATA: AiChatAgentsScreenData = {
  title: "",
  agents: [],
  blockers: [],
  messages: [],
};

const useAgentsControls = (props: AiChatAgentsScreenBaseProps, model: AiChatAgentsScreenData) => {
  const [statusFilter, setStatusFilter] = useAgentsControlledState<AgentStatusFilter>(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [selectedBlockerId, setSelectedBlockerId] = useAgentsControlledState<string>(
    props.selectedBlockerId,
    props.defaultSelectedBlockerId ?? model.blockers.find((b) => !b.resolvedReply)?.id ?? "",
    undefined,
  );
  const [selectedNodeId, setSelectedNodeId] = useAgentsControlledState<string>(
    props.selectedNodeId,
    props.defaultSelectedNodeId ?? "",
    undefined,
  );
  return {
    statusFilter,
    setStatusFilter,
    selectedBlockerId,
    setSelectedBlockerId,
    selectedNodeId,
    setSelectedNodeId,
  };
};

const useAgentsScreenState = <TSource,>(props: AiChatAgentsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AiChatAgentsScreenData, TSource>(props);
  const model = adapted ?? EMPTY_AGENTS_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENTS_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const resolvedStatus = resolveDataStatus(props.status, isAgentsScreenDataEmpty(adapted));
  const [resolvedMap, setResolvedMap] = useState<Record<string, string>>({});
  const [extraMessages, setExtraMessages] = useState<AgentChatEntry[]>([]);
  const controls = useAgentsControls(props, model);
  const derived = useMemo(
    () => applyResolvedBlockers(model.agents, model.blockers, resolvedMap),
    [model.agents, model.blockers, resolvedMap],
  );
  const summary = useMemo(() => summarizeAgentsBoard(derived.agents, derived.blockers), [derived]);
  const visibleAgents = useMemo(
    () => filterAgentsByStatus(derived.agents, controls.statusFilter),
    [derived.agents, controls.statusFilter],
  );
  const allMessages = useMemo(
    () => [...model.messages, ...extraMessages],
    [model.messages, extraMessages],
  );
  const activeBlocker = derived.blockers.find((b) => b.id === controls.selectedBlockerId) ?? null;
  const selectedInfo = findSelectedNodeInfo(derived.agents, controls.selectedNodeId);

  return {
    model,
    labels,
    resolvedStatus,
    derived,
    summary,
    visibleAgents,
    allMessages,
    activeBlocker,
    selectedInfo,
    setResolvedMap,
    setExtraMessages,
    ...controls,
  };
};

type AgentsDerivedState = ReturnType<typeof useAgentsScreenState>;

const useAgentsActions = (props: AiChatAgentsScreenBaseProps, s: AgentsDerivedState) => {
  const handleFocusBlocker = (blockerId: string) => {
    const target = s.derived.blockers.find((b) => b.id === blockerId);
    if (!target) return;
    s.setSelectedBlockerId(target.id);
    s.setSelectedNodeId(target.nodeId);
    props.onSelectBlocker?.(target);
  };
  const handleSelectNode = (agent: AgentRunRow, node: AgentTaskNode) => {
    s.setSelectedNodeId(node.id);
    props.onSelectNode?.(agent, node);
    if (node.blockerId) handleFocusBlocker(node.blockerId);
  };
  const handleResolveBlocker = (blocker: AgentBlockerPrompt, reply: string) => {
    s.setResolvedMap((prev) => ({ ...prev, [blocker.id]: reply }));
    s.setExtraMessages((prev) => [
      ...prev,
      {
        id: `resolve-${prev.length + 1}`,
        role: "user",
        content: `[${blocker.agentName}] ${reply}`,
        timestamp: s.labels.justNow,
        blockerId: blocker.id,
      },
    ]);
    const nextPending = s.derived.blockers.find((b) => b.id !== blocker.id && !b.resolvedReply);
    s.setSelectedBlockerId(nextPending?.id ?? "");
    props.onResolveBlocker?.({
      blockerId: blocker.id,
      agentId: blocker.agentId,
      nodeId: blocker.nodeId,
      reply,
    });
  };
  const handleSendMessage = (content: string) => {
    s.setExtraMessages((prev) => [
      ...prev,
      { id: `msg-${prev.length + 1}`, role: "user", content, timestamp: s.labels.justNow },
    ]);
    props.onSendMessage?.(content);
  };
  return { handleFocusBlocker, handleSelectNode, handleResolveBlocker, handleSendMessage };
};

interface AgentsSurfaceProps {
  props: AiChatAgentsScreenBaseProps;
  s: AgentsDerivedState;
  uid: string;
  inShell: boolean;
  formatValue: (v: number) => string;
}

const AgentsSplitWorkspace = ({
  s,
  uid,
  formatValue,
  actions,
}: {
  s: AgentsDerivedState;
  uid: string;
  formatValue: (v: number) => string;
  actions: ReturnType<typeof useAgentsActions>;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 @[860px]:grid-cols-[minmax(280px,0.38fr)_minmax(0,0.62fr)]">
    <AgentsNarrowChatPane
      uid={uid}
      messages={s.allMessages}
      blockers={s.derived.blockers}
      activeBlocker={s.activeBlocker}
      labels={s.labels}
      onSelectBlocker={(b) => actions.handleFocusBlocker(b.id)}
      onCancelTarget={() => s.setSelectedBlockerId("")}
      onResolveBlocker={actions.handleResolveBlocker}
      onSendMessage={actions.handleSendMessage}
    />
    <AgentsMatrixBoard
      uid={uid}
      agents={s.visibleAgents}
      selectedNodeId={s.selectedNodeId}
      selectedInfo={s.selectedInfo}
      labels={s.labels}
      formatValue={formatValue}
      onSelectNode={actions.handleSelectNode}
      onFocusBlocker={actions.handleFocusBlocker}
    />
  </div>
);

const AgentsScreenSurface = ({ props, s, uid, inShell, formatValue }: AgentsSurfaceProps) => {
  const actions = useAgentsActions(props, s);
  return (
    <div data-slot="ai-chat-agents-screen-body" className={agentsScreenRootVariants({ inShell })}>
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <AgentsBoardHeader
          title={s.model.title}
          subtitle={s.model.subtitle}
          runId={s.model.runId}
          summary={s.summary}
          statusFilter={s.statusFilter}
          labels={s.labels}
          formatValue={formatValue}
          onStatusFilterChange={s.setStatusFilter}
        />
        <AgentsSplitWorkspace s={s} uid={uid} formatValue={formatValue} actions={actions} />
      </DataState>
    </div>
  );
};

export const AiChatAgentsScreen = <TSource = AiChatAgentsScreenData,>(
  props: AiChatAgentsScreenProps<TSource>,
) => {
  const uid = useId();
  const inShell = Boolean(props.shell);
  const formatValue = props.formatValue ?? defaultFormatAgentsNumber;
  const s = useAgentsScreenState(props);
  const body = (
    <AgentsScreenSurface
      props={props}
      s={s}
      uid={uid}
      inShell={inShell}
      formatValue={formatValue}
    />
  );

  return (
    <div
      {...stripAgentsControlProps(props)}
      data-slot="ai-chat-agents-screen"
      data-status={s.resolvedStatus}
      data-shell={props.shell || "none"}
      aria-busy={s.resolvedStatus === "loading" || undefined}
      className={cn("w-full min-w-0", props.className)}
    >
      {props.shell ? (
        <AppShell frame={props.shell} data={props.shellData} showWorkspace={false} header={false}>
          {body}
        </AppShell>
      ) : (
        body
      )}
    </div>
  );
};

"use client";

/**
 * AgentToolCallsScreen：单智能体工具调用组织图工作台。
 * 上方以组织架构树形态展示中心智能体与全部挂接工具节点（高亮调用中、故障一键修复、暂停/连接切换），
 * 下方展示按时间排列的工具调用日志表，支持点击任意调用行展开查看结构化入参（Input）与出参（Output）。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  computeToolSummary,
  DEFAULT_AGENT_TOOL_CALLS_LABELS,
  isAgentToolCallsDataEmpty,
  stripAgentToolCallsProps,
  useToolCallsControlledState,
} from "./agent-tool-calls-screen.a-model.js";
import { ToolCallsHeaderBar } from "./agent-tool-calls-screen.b-header.js";
import { ToolOrgTreePane } from "./agent-tool-calls-screen.c-org-tree.js";
import { ToolCallsLogPane } from "./agent-tool-calls-screen.d-logs.js";
import type {
  AgentToolCallLog,
  AgentToolCallsData,
  AgentToolCallsScreenProps,
  AgentToolNode,
  AgentToolNodeStatus,
} from "./agent-tool-calls-screen.types.js";
import { agentToolCallsRootVariants } from "./agent-tool-calls-screen.variants.js";

const EMPTY_TOOL_CALLS_DATA: AgentToolCallsData = {
  title: "",
  agent: { id: "", name: "", role: "", model: "" },
  tools: [],
  calls: [],
};

const applyToolStatusPatches = (
  tools: readonly AgentToolNode[],
  patches: Readonly<Record<string, AgentToolNodeStatus>>,
): readonly AgentToolNode[] =>
  tools.map((tool) => {
    if (!Object.hasOwn(patches, tool.id)) return tool;
    const nextStatus = patches[tool.id]!;
    return {
      ...tool,
      status: nextStatus,
      errorMessage: nextStatus === "failed" ? tool.errorMessage : undefined,
    };
  });

const useAgentToolCallsState = <TSource,>(props: AgentToolCallsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentToolCallsData, TSource>(props);
  const model = adapted ?? EMPTY_TOOL_CALLS_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_TOOL_CALLS_LABELS, ...props.labels }),
    [props.labels],
  );
  const [statusPatches, setStatusPatches] = useState<Readonly<Record<string, AgentToolNodeStatus>>>(
    {},
  );
  const [filteredToolId, setFilteredToolId] = useState<string>("");
  const [selectedCallId, setSelectedCallId] = useToolCallsControlledState(
    props.selectedCallId,
    props.defaultSelectedCallId ?? "",
  );
  const tools = useMemo(
    () => applyToolStatusPatches(model.tools, statusPatches),
    [model.tools, statusPatches],
  );
  const summary = useMemo(() => computeToolSummary(tools), [tools]);
  const visibleCalls = useMemo(
    () =>
      filteredToolId ? model.calls.filter((call) => call.toolId === filteredToolId) : model.calls,
    [model.calls, filteredToolId],
  );
  const filteredToolName = tools.find((tool) => tool.id === filteredToolId)?.name;

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentToolCallsDataEmpty(adapted)),
    tools,
    summary,
    visibleCalls,
    filteredToolId,
    filteredToolName,
    selectedCallId,
    setFilteredToolId,
    setSelectedCallId,
    setStatusPatches,
  };
};

const wrapToolCallsShell = <TSource,>(
  props: AgentToolCallsScreenProps<TSource>,
  content: ReactNode,
) =>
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

const createToolCallsHandlers = <TSource,>(
  props: AgentToolCallsScreenProps<TSource>,
  state: ReturnType<typeof useAgentToolCallsState>,
) => ({
  onToggleFilterTool: (toolId: string) =>
    state.setFilteredToolId((prev) => (prev === toolId ? "" : toolId)),
  onClearFilter: () => state.setFilteredToolId(""),
  onToggleTool: (tool: AgentToolNode) => {
    const nextEnabled = tool.status === "paused";
    const nextStatus: AgentToolNodeStatus = nextEnabled ? "connected" : "paused";
    state.setStatusPatches((prev) => ({ ...prev, [tool.id]: nextStatus }));
    props.onToggleTool?.(tool.id, nextEnabled);
  },
  onResolveFailure: (toolId: string) => {
    state.setStatusPatches((prev) => ({ ...prev, [toolId]: "connected" }));
    props.onResolveFailure?.(toolId);
  },
  onSelectCall: (call: AgentToolCallLog) => {
    state.setSelectedCallId(state.selectedCallId === call.id ? "" : call.id);
    props.onSelectCall?.(call);
  },
  onCloseDetail: () => state.setSelectedCallId(""),
});

const ToolCallsWorkspaceContent = ({
  uid,
  state,
  handlers,
  formatValue,
}: {
  uid: string;
  state: ReturnType<typeof useAgentToolCallsState>;
  handlers: ReturnType<typeof createToolCallsHandlers>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <ToolCallsHeaderBar
      title={state.model.title}
      subtitle={state.model.subtitle}
      readyCount={state.summary.readyCount}
      totalTools={state.summary.totalCount}
      failedCount={state.summary.failedCount}
      totalCalls={state.model.calls.length}
      labels={state.labels}
      formatValue={formatValue}
    />
    <ToolOrgTreePane
      regionLabel={`${state.labels.orgTreeRegionLabel} (${uid})`}
      agent={state.model.agent}
      tools={state.tools}
      filteredToolId={state.filteredToolId}
      labels={state.labels}
      formatValue={formatValue}
      onToggleFilterTool={handlers.onToggleFilterTool}
      onToggleTool={handlers.onToggleTool}
      onResolveFailure={handlers.onResolveFailure}
    />
    <ToolCallsLogPane
      regionLabel={`${state.labels.logsRegionLabel} (${uid})`}
      calls={state.visibleCalls}
      selectedCallId={state.selectedCallId}
      filteredToolName={state.filteredToolName}
      labels={state.labels}
      formatValue={formatValue}
      onClearFilter={handlers.onClearFilter}
      onSelectCall={handlers.onSelectCall}
      onCloseDetail={handlers.onCloseDetail}
      onRetryTool={handlers.onResolveFailure}
    />
  </>
);

export const AgentToolCallsScreen = <TSource = AgentToolCallsData,>(
  props: AgentToolCallsScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentToolCallsState(props);
  const handlers = createToolCallsHandlers(props, state);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripAgentToolCallsProps(props)}
      data-slot="agent-tool-calls-screen"
      className={cn(
        agentToolCallsRootVariants({ embedded: isEmbedded }),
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
        <ToolCallsWorkspaceContent
          uid={uid}
          state={state}
          handlers={handlers}
          formatValue={props.formatValue}
        />
      </DataState>
    </div>
  );

  return wrapToolCallsShell(props, content);
};

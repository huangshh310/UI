"use client";

/**
 * AgentsDirectoryScreen：智能体团队目录与新建工作台。
 * 主区以沉静留白卡片网格呈现团队全部智能体与确定性 SVG 像素徽标，点击卡片在右侧抽屉查看
 * 近期运行记录与配置，点击「新建智能体」打开实时像素徽标预览的创建面板。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  createDirectoryItemFromPayload,
  DEFAULT_AGENTS_DIRECTORY_LABELS,
  filterDirectoryAgents,
  isAgentsDirectoryDataEmpty,
  stripAgentsDirectoryProps,
  useDirectoryControlledState,
} from "./agents-directory-screen.a-model.js";
import { DirectoryHeaderBar } from "./agents-directory-screen.b-mark.js";
import { DirectoryGridPane } from "./agents-directory-screen.c-grid.js";
import { DirectoryDetailDrawer } from "./agents-directory-screen.d-drawer.js";
import { DirectoryCreateDialog } from "./agents-directory-screen.e-create.js";
import type {
  AgentDirectoryCreatePayload,
  AgentDirectoryItem,
  AgentDirectoryStatusFilter,
  AgentDirectoryViewMode,
  AgentsDirectoryData,
  AgentsDirectoryScreenProps,
} from "./agents-directory-screen.types.js";
import { agentsDirectoryRootVariants } from "./agents-directory-screen.variants.js";

const EMPTY_DIRECTORY_DATA: AgentsDirectoryData = {
  title: "",
  agents: [],
};

const useDirectoryViewControls = <TSource,>(props: AgentsDirectoryScreenProps<TSource>) => {
  const [selectedAgentId, setSelectedAgentId] = useDirectoryControlledState(
    props.selectedAgentId,
    props.defaultSelectedAgentId ?? "",
    props.onSelectAgent,
  );
  const [statusFilter, setStatusFilter] = useDirectoryControlledState<AgentDirectoryStatusFilter>(
    props.statusFilter,
    props.defaultStatusFilter ?? "all",
    props.onStatusFilterChange,
  );
  const [searchQuery, setSearchQuery] = useDirectoryControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchQueryChange,
  );
  const [viewMode, setViewMode] = useDirectoryControlledState<AgentDirectoryViewMode>(
    props.viewMode,
    props.defaultViewMode ?? "grid",
    props.onViewModeChange,
  );
  const [createOpen, setCreateOpen] = useDirectoryControlledState(
    props.createOpen,
    props.defaultCreateOpen ?? false,
    props.onCreateOpenChange,
  );
  return {
    selectedAgentId,
    setSelectedAgentId,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    viewMode,
    setViewMode,
    createOpen,
    setCreateOpen,
  };
};

const useAgentsDirectoryState = <TSource,>(props: AgentsDirectoryScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentsDirectoryData, TSource>(props);
  const model = adapted ?? EMPTY_DIRECTORY_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENTS_DIRECTORY_LABELS, ...props.labels }),
    [props.labels],
  );
  const [createdAgents, setCreatedAgents] = useState<readonly AgentDirectoryItem[]>([]);
  const controls = useDirectoryViewControls(props);
  const allAgents = useMemo(
    () => [...createdAgents, ...model.agents],
    [createdAgents, model.agents],
  );
  const filteredAgents = useMemo(
    () => filterDirectoryAgents(allAgents, controls.statusFilter, controls.searchQuery),
    [allAgents, controls.statusFilter, controls.searchQuery],
  );
  const selectedAgent = allAgents.find((agent) => agent.id === controls.selectedAgentId);

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentsDirectoryDataEmpty(adapted)),
    allAgents,
    filteredAgents,
    selectedAgent,
    setCreatedAgents,
    ...controls,
  };
};

interface DirectoryWorkspaceProps {
  uid: string;
  state: ReturnType<typeof useAgentsDirectoryState>;
  formatValue?: (value: number) => string;
  onCreateAgent?: (payload: AgentDirectoryCreatePayload) => void;
}

const DirectoryMainBody = ({
  uid,
  state,
  formatValue,
}: Pick<DirectoryWorkspaceProps, "uid" | "state" | "formatValue">) => (
  <div className="flex min-h-0 flex-1 flex-col overflow-hidden @[940px]:flex-row">
    <DirectoryGridPane
      regionLabel={`${state.labels.gridRegionLabel} (${uid})`}
      agents={state.filteredAgents}
      selectedAgentId={state.selectedAgentId}
      hasDrawerOpen={Boolean(state.selectedAgent)}
      viewMode={state.viewMode}
      labels={state.labels}
      formatValue={formatValue}
      onSelectAgent={state.setSelectedAgentId}
    />
    {state.selectedAgent && (
      <DirectoryDetailDrawer
        regionLabel={`${state.labels.drawerRegionLabel} (${uid})`}
        agent={state.selectedAgent}
        labels={state.labels}
        formatValue={formatValue}
        onClose={() => state.setSelectedAgentId("")}
      />
    )}
  </div>
);

const DirectoryWorkspace = ({
  uid,
  state,
  formatValue,
  onCreateAgent,
}: DirectoryWorkspaceProps) => {
  const activeCount = state.allAgents.filter((agent) => agent.status === "active").length;
  const handleCreateSubmit = (payload: AgentDirectoryCreatePayload) => {
    const newItem = createDirectoryItemFromPayload(payload, state.allAgents.length, state.labels);
    state.setCreatedAgents((prev) => [newItem, ...prev]);
    state.setSelectedAgentId(newItem.id);
    state.setCreateOpen(false);
    onCreateAgent?.(payload);
  };

  return (
    <>
      <DirectoryHeaderBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        teamName={state.model.teamName}
        totalCount={state.allAgents.length}
        activeCount={activeCount}
        statusFilter={state.statusFilter}
        searchQuery={state.searchQuery}
        viewMode={state.viewMode}
        labels={state.labels}
        formatValue={formatValue}
        onStatusFilterChange={state.setStatusFilter}
        onSearchQueryChange={state.setSearchQuery}
        onViewModeChange={state.setViewMode}
        onOpenCreate={() => state.setCreateOpen(true)}
      />
      <DirectoryMainBody uid={uid} state={state} formatValue={formatValue} />
      <DirectoryCreateDialog
        open={state.createOpen}
        models={state.model.availableModels}
        tools={state.model.availableTools}
        labels={state.labels}
        onClose={() => state.setCreateOpen(false)}
        onSubmit={handleCreateSubmit}
      />
    </>
  );
};

const wrapDirectoryShell = <TSource,>(
  props: AgentsDirectoryScreenProps<TSource>,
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

export const AgentsDirectoryScreen = <TSource = AgentsDirectoryData,>(
  props: AgentsDirectoryScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentsDirectoryState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentsDirectoryProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agents-directory-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentsDirectoryRootVariants({ inShell }), !inShell && props.className)}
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
        <DirectoryWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onCreateAgent={props.onCreateAgent}
        />
      </DataState>
    </div>
  );

  return wrapDirectoryShell(props, domProps, screenNode);
};

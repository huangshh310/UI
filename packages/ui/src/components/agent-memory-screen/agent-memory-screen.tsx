"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  DEFAULT_AGENT_MEMORY_LABELS,
  filterAndGroupAgentMemories,
  isAgentMemoryDataEmpty,
  promotePendingMemory,
  stripAgentMemoryProps,
  useAgentMemoryControlledState,
} from "./agent-memory-screen.a-model.js";
import { AgentMemoryHeader } from "./agent-memory-screen.b-header.js";
import { AgentMemoryPendingSection } from "./agent-memory-screen.c-pending.js";
import { AgentMemoryGroups } from "./agent-memory-screen.d-groups.js";
import { AgentMemoryAddDialog } from "./agent-memory-screen.e-dialog.js";
import type {
  AgentActiveMemoryItem,
  AgentMemoryDraft,
  AgentMemoryScopeFilter,
  AgentMemoryScreenData,
  AgentMemoryScreenLabels,
  AgentMemoryScreenProps,
  AgentPendingMemoryItem,
} from "./agent-memory-screen.types.js";
import { agentMemoryRootVariants, agentMemoryScrollClass } from "./agent-memory-screen.variants.js";

const EMPTY_AGENT_MEMORY_DATA: AgentMemoryScreenData = {
  pendingMemories: [],
  memories: [],
};

const appendUniqueMemoryId = (list: readonly string[], id: string): readonly string[] =>
  list.includes(id) ? list : [...list, id];

const createManualMemoryItem = (
  draft: AgentMemoryDraft,
  labels: AgentMemoryScreenLabels,
  seq: number,
): AgentActiveMemoryItem => ({
  id: `manual-${Date.now()}-${seq}`,
  content: draft.content,
  scope: draft.scope,
  kind: draft.kind,
  source: draft.source || labels.dialogDefaultSource,
  lastUsedAt: labels.manualCreatedJustNow,
  usageCount: 0,
});

const useAgentMemoryMutations = <TSource,>(
  props: AgentMemoryScreenProps<TSource>,
  labels: AgentMemoryScreenLabels,
) => {
  const [handledPendingIds, setHandledPendingIds] = useState<readonly string[]>([]);
  const [deletedIds, setDeletedIds] = useState<readonly string[]>([]);
  const [addedMemories, setAddedMemories] = useState<readonly AgentActiveMemoryItem[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleApprove = useCallback(
    (memory: AgentPendingMemoryItem) => {
      setHandledPendingIds((prev) => appendUniqueMemoryId(prev, memory.id));
      setAddedMemories((prev) => [promotePendingMemory(memory, labels), ...prev]);
      props.onApproveMemory?.(memory);
    },
    [labels, props],
  );
  const handleDismiss = useCallback(
    (memory: AgentPendingMemoryItem) => {
      setHandledPendingIds((prev) => appendUniqueMemoryId(prev, memory.id));
      props.onDismissMemory?.(memory);
    },
    [props],
  );
  const handleAdd = useCallback(
    (draft: AgentMemoryDraft) => {
      setAddedMemories((prev) => [createManualMemoryItem(draft, labels, prev.length + 1), ...prev]);
      props.onAddMemory?.(draft);
    },
    [labels, props],
  );
  const handleDelete = useCallback(
    (memory: AgentActiveMemoryItem) => {
      setDeletedIds((prev) => appendUniqueMemoryId(prev, memory.id));
      props.onDeleteMemory?.(memory);
    },
    [props],
  );

  return {
    handledPendingIds,
    deletedIds,
    addedMemories,
    dialogOpen,
    setDialogOpen,
    handleApprove,
    handleDismiss,
    handleAdd,
    handleDelete,
  };
};

const countMemoriesByScope = (
  memories: readonly AgentActiveMemoryItem[],
): Record<string, number> => {
  const counts: Record<string, number> = Object.create(null);
  for (const item of memories) {
    counts[item.scope] = (counts[item.scope] ?? 0) + 1;
  }
  return counts;
};

const useAgentMemoryState = <TSource,>(props: AgentMemoryScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentMemoryScreenData, TSource>(props);
  const model = useMemo<AgentMemoryScreenData>(() => adapted ?? EMPTY_AGENT_MEMORY_DATA, [adapted]);
  const labels = useMemo<AgentMemoryScreenLabels>(
    () => ({ ...DEFAULT_AGENT_MEMORY_LABELS, ...props.labels }),
    [props.labels],
  );
  const [searchQuery, setSearchQuery] = useAgentMemoryControlledState<string>(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [activeScope, setActiveScope] = useAgentMemoryControlledState<AgentMemoryScopeFilter>(
    props.activeScope,
    props.defaultActiveScope ?? "all",
    props.onScopeChange,
  );
  const mutations = useAgentMemoryMutations(props, labels);

  const visiblePending = useMemo(
    () => model.pendingMemories.filter((item) => !mutations.handledPendingIds.includes(item.id)),
    [model.pendingMemories, mutations.handledPendingIds],
  );
  const activeMemories = useMemo(
    () =>
      [...mutations.addedMemories, ...model.memories].filter(
        (item) => !mutations.deletedIds.includes(item.id),
      ),
    [model.memories, mutations.addedMemories, mutations.deletedIds],
  );
  const scopeCounts = useMemo(() => countMemoriesByScope(activeMemories), [activeMemories]);
  const groups = useMemo(
    () => filterAndGroupAgentMemories(activeMemories, activeScope, searchQuery),
    [activeMemories, activeScope, searchQuery],
  );

  return {
    model,
    labels,
    searchQuery,
    setSearchQuery,
    activeScope,
    setActiveScope,
    visiblePending,
    activeMemories,
    scopeCounts,
    groups,
    ...mutations,
    resolvedStatus: resolveDataStatus(props.status, isAgentMemoryDataEmpty(adapted)),
  };
};

const AgentMemoryBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useAgentMemoryState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="relative flex min-h-0 flex-1 flex-col">
    <AgentMemoryHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      workspaceName={state.model.workspaceName}
      pendingCount={state.visiblePending.length}
      activeCount={state.activeMemories.length}
      scopeCounts={state.scopeCounts}
      searchQuery={state.searchQuery}
      activeScope={state.activeScope}
      labels={state.labels}
      formatValue={formatValue}
      onSearchChange={state.setSearchQuery}
      onScopeChange={state.setActiveScope}
      onOpenAddDialog={() => state.setDialogOpen(true)}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentMemoryScrollClass}
    >
      <AgentMemoryPendingSection
        pendingMemories={state.visiblePending}
        labels={state.labels}
        formatValue={formatValue}
        onApproveMemory={state.handleApprove}
        onDismissMemory={state.handleDismiss}
      />
      <AgentMemoryGroups
        groups={state.groups}
        labels={state.labels}
        formatValue={formatValue}
        onDeleteMemory={state.handleDelete}
      />
    </div>
    <AgentMemoryAddDialog
      open={state.dialogOpen}
      labels={state.labels}
      onClose={() => state.setDialogOpen(false)}
      onSubmit={state.handleAdd}
    />
  </div>
);

export const AgentMemoryScreen = <TSource = AgentMemoryScreenData,>(
  props: AgentMemoryScreenProps<TSource>,
) => {
  const state = useAgentMemoryState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentMemoryProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-memory-screen"
      className={cn(agentMemoryRootVariants({ inShell }), !inShell && props.className)}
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
        className="flex min-h-full flex-1 flex-col"
      >
        <AgentMemoryBody state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};

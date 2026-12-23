"use client";

import { cn } from "@matt-ui/utils";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState } from "@matt-ui/ui/data-state";
import {
  resolveScheduleEnabled,
  stripAgentSchedulesProps,
} from "./agent-schedules-screen.a-model.js";
import { AgentSchedulesHeader } from "./agent-schedules-screen.b-header.js";
import { AgentSchedulesTimeline } from "./agent-schedules-screen.c-timeline.js";
import { AgentSchedulesList } from "./agent-schedules-screen.d-list.js";
import { AgentSchedulesCreateDialog } from "./agent-schedules-screen.e-dialog.js";
import { AgentSchedulesDetailDock } from "./agent-schedules-screen.f-detail.js";
import { useAgentSchedulesState } from "./agent-schedules-screen.g-state.js";
import type {
  AgentSchedulesScreenData,
  AgentSchedulesScreenProps,
} from "./agent-schedules-screen.types.js";
import {
  agentSchedulesRootVariants,
  agentSchedulesScrollClass,
} from "./agent-schedules-screen.variants.js";

interface AgentSchedulesBodyProps<TSource> {
  state: ReturnType<typeof useAgentSchedulesState<TSource>>;
  controlledEnabledMap?: Readonly<Record<string, boolean>>;
  formatValue?: (val: number) => string;
}

const AgentSchedulesMainContent = <TSource,>({
  state,
  controlledEnabledMap,
  formatValue,
}: AgentSchedulesBodyProps<TSource>) => {
  const selectedEnabled = state.selectedSchedule
    ? resolveScheduleEnabled(state.selectedSchedule, controlledEnabledMap, state.localEnabledMap)
    : false;
  return (
    <div className="flex min-h-0 flex-1 flex-col @[960px]:flex-row">
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={agentSchedulesScrollClass}
      >
        <AgentSchedulesTimeline
          timeline={state.model.timeline}
          runs={state.timelineRuns}
          selectedScheduleId={state.selectedScheduleId}
          labels={state.labels}
          formatValue={formatValue}
          onSelectScheduleId={state.selectScheduleById}
        />
        <AgentSchedulesList
          schedules={state.visibleSchedules}
          selectedScheduleId={state.selectedScheduleId}
          statusFilter={state.statusFilter}
          controlledEnabledMap={controlledEnabledMap}
          localEnabledMap={state.localEnabledMap}
          triggeredIds={state.triggeredIds}
          labels={state.labels}
          formatValue={formatValue}
          onStatusFilterChange={state.setStatusFilter}
          onSelectSchedule={(item) => state.selectScheduleById(item.id)}
          onRunNow={state.handleRunNow}
          onToggleSchedule={state.handleToggle}
        />
      </div>
      <AgentSchedulesDetailDock
        schedule={state.selectedSchedule}
        enabled={selectedEnabled}
        triggeredIds={state.triggeredIds}
        runs={state.timelineRuns}
        labels={state.labels}
        onClose={() => state.selectScheduleById(null)}
      />
    </div>
  );
};

const AgentSchedulesBody = <TSource,>({
  state,
  controlledEnabledMap,
  formatValue,
}: AgentSchedulesBodyProps<TSource>) => (
  <div className="relative flex min-h-0 flex-1 flex-col">
    <AgentSchedulesHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      workspaceName={state.model.workspaceName}
      enabledCount={state.enabledCount}
      totalCount={state.allSchedules.length}
      runningCount={state.runningCount}
      labels={state.labels}
      formatValue={formatValue}
      onOpenCreateDialog={() => state.setDialogOpen(true)}
    />
    <AgentSchedulesMainContent
      state={state}
      controlledEnabledMap={controlledEnabledMap}
      formatValue={formatValue}
    />
    <AgentSchedulesCreateDialog
      open={state.dialogOpen}
      labels={state.labels}
      onClose={() => state.setDialogOpen(false)}
      onSubmit={state.handleCreate}
    />
  </div>
);

export const AgentSchedulesScreen = <TSource = AgentSchedulesScreenData,>(
  props: AgentSchedulesScreenProps<TSource>,
) => {
  const state = useAgentSchedulesState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentSchedulesProps(props);
  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-schedules-screen"
      className={cn(agentSchedulesRootVariants({ inShell }), !inShell && props.className)}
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
        <AgentSchedulesBody
          state={state}
          controlledEnabledMap={props.enabledMap}
          formatValue={props.formatValue}
        />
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

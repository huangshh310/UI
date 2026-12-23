"use client";

import { cn } from "@matt-ui/utils";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState } from "@matt-ui/ui/data-state";
import { stripSettingsTeamsProps } from "./settings-teams-screen.a-model.js";
import { SettingsTeamsHeader, SettingsTeamsSidebar } from "./settings-teams-screen.b-nav.js";
import { useSettingsTeamsState } from "./settings-teams-screen.b-state.js";
import { SettingsTeamsSeatsCard } from "./settings-teams-screen.c-seats.js";
import { SettingsTeamsMembersSection } from "./settings-teams-screen.d-members.js";
import { SettingsTeamsGroupsSection } from "./settings-teams-screen.e-teams.js";
import { SettingsTeamsInviteDialog } from "./settings-teams-screen.f-invite.js";
import type {
  SettingsTeamsScreenData,
  SettingsTeamsScreenProps,
} from "./settings-teams-screen.types.js";
import {
  settingsTeamsRootVariants,
  settingsTeamsScrollClass,
} from "./settings-teams-screen.variants.js";

const TeamsMembersBlock = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsTeamsState>;
  formatValue?: (value: number) => string;
}) => (
  <SettingsTeamsMembersSection
    members={state.filteredMembers}
    roles={state.roles}
    searchQuery={state.filters.searchQuery}
    roleFilter={state.filters.roleFilter}
    selectedIds={state.interactive.activeSelectedIds}
    bulkRole={state.interactive.bulkRole}
    exported={state.interactive.exported}
    labels={state.labels}
    formatValue={formatValue}
    onSearchChange={state.filters.setSearchQuery}
    onRoleFilterChange={state.filters.setRoleFilter}
    onToggleSelectAll={state.interactive.toggleSelectAll}
    onToggleSelectMember={state.interactive.toggleSelectMember}
    onChangeMemberRole={state.memberCollection.changeRole}
    onBulkRoleSelectChange={state.interactive.setBulkRole}
    onApplyBulkRole={state.interactive.applyBulkRole}
    onBulkRemove={state.interactive.applyBulkRemove}
    onClearSelection={state.interactive.clearSelection}
    onExportMembers={state.interactive.exportMembers}
    onOpenInvite={() => state.interactive.setInviteOpen(true)}
  />
);

const SettingsTeamsMainBody = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsTeamsState>;
  formatValue?: (value: number) => string;
}) => {
  const showMembers = state.filters.activeTab === "all" || state.filters.activeTab === "members";
  const showTeams = state.filters.activeTab === "all" || state.filters.activeTab === "teams";

  return (
    <>
      <SettingsTeamsSeatsCard
        seatSummary={state.model.seatSummary}
        usedOverride={state.usedSeats}
        pendingOverride={state.pendingInvites}
        labels={state.labels}
        formatValue={formatValue}
      />
      {showMembers && <TeamsMembersBlock state={state} formatValue={formatValue} />}
      {showTeams && (
        <SettingsTeamsGroupsSection
          teams={state.teams}
          selectedTeamId={state.filters.selectedTeamId}
          labels={state.labels}
          formatValue={formatValue}
          onSelectTeam={state.filters.setSelectedTeamId}
          onCreateTeam={state.createTeam}
        />
      )}
    </>
  );
};

const SettingsTeamsContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsTeamsState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsTeamsSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.filters.activeSection}
      labels={state.labels}
      onSelectSection={state.filters.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsTeamsScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6 px-6 py-8">
        <SettingsTeamsHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          activeTab={state.filters.activeTab}
          labels={state.labels}
          onTabChange={state.filters.setActiveTab}
        />
        <SettingsTeamsMainBody state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

const TeamsScreenRoot = <TSource,>({
  props,
  state,
  domProps,
  inShell,
}: {
  props: SettingsTeamsScreenProps<TSource>;
  state: ReturnType<typeof useSettingsTeamsState>;
  domProps: ReturnType<typeof stripSettingsTeamsProps>;
  inShell: boolean;
}) => (
  <div
    {...(inShell ? {} : domProps)}
    data-slot="settings-teams-screen"
    className={cn(settingsTeamsRootVariants({ inShell }), !inShell && props.className)}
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
      <SettingsTeamsContent state={state} formatValue={props.formatValue} />
    </DataState>
    <SettingsTeamsInviteDialog
      open={state.interactive.inviteOpen}
      roles={state.roles}
      teams={state.teams}
      labels={state.labels}
      onClose={() => state.interactive.setInviteOpen(false)}
      onSubmit={state.submitInvite}
    />
  </div>
);

export const SettingsTeamsScreen = <TSource = SettingsTeamsScreenData,>(
  props: SettingsTeamsScreenProps<TSource>,
) => {
  const state = useSettingsTeamsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsTeamsProps(props);
  const screenNode = (
    <TeamsScreenRoot props={props} state={state} domProps={domProps} inShell={inShell} />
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

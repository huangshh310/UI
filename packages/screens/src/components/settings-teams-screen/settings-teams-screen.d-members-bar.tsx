"use client";

import { Check, Download, Search, Trash2, UserPlus } from "lucide-react";
import { formatSettingsTeamsNumber } from "./settings-teams-screen.a-model.js";
import type {
  SettingsTeamsRoleOption,
  SettingsTeamsScreenLabels,
} from "./settings-teams-screen.types.js";
import {
  settingsTeamsDangerGhostBtnClass,
  settingsTeamsInputClass,
  settingsTeamsPrimaryBtnClass,
  settingsTeamsSecondaryBtnClass,
  settingsTeamsSelectClass,
} from "./settings-teams-screen.variants.js";

const TeamsToolbarFilters = ({
  searchQuery,
  roleFilter,
  roles,
  labels,
  onSearchChange,
  onRoleFilterChange,
}: {
  searchQuery: string;
  roleFilter: string;
  roles: readonly SettingsTeamsRoleOption[];
  labels: SettingsTeamsScreenLabels;
  onSearchChange: (query: string) => void;
  onRoleFilterChange: (role: string) => void;
}) => (
  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
    <div className="relative flex min-w-[200px] flex-1 items-center">
      <Search
        className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        value={searchQuery}
        aria-label={labels.searchAriaLabel}
        placeholder={labels.searchPlaceholder}
        onChange={(event) => onSearchChange(event.target.value)}
        className={`${settingsTeamsInputClass} w-full pl-8`}
      />
    </div>
    <select
      aria-label={labels.roleFilterLabel}
      value={roleFilter}
      onChange={(event) => onRoleFilterChange(event.target.value)}
      className={settingsTeamsSelectClass}
    >
      <option value="all">{labels.roleFilterAll}</option>
      {roles.map((role) => (
        <option key={role.id} value={role.id}>
          {role.label}
        </option>
      ))}
    </select>
  </div>
);

const TeamsToolbarActions = ({
  exported,
  labels,
  onExportMembers,
  onOpenInvite,
}: {
  exported: boolean;
  labels: SettingsTeamsScreenLabels;
  onExportMembers: () => void;
  onOpenInvite: () => void;
}) => (
  <div className="flex flex-wrap items-center gap-2">
    {exported && (
      <span className="inline-flex items-center gap-1 text-[11px] text-success">
        <Check className="size-3" aria-hidden="true" />
        {labels.exportedHint}
      </span>
    )}
    <button
      type="button"
      data-slot="settings-teams-export-btn"
      onClick={onExportMembers}
      className={settingsTeamsSecondaryBtnClass}
    >
      <Download className="size-3.5" aria-hidden="true" />
      {labels.exportMembersAction}
    </button>
    <button
      type="button"
      data-slot="settings-teams-invite-btn"
      onClick={onOpenInvite}
      className={settingsTeamsPrimaryBtnClass}
    >
      <UserPlus className="size-3.5" aria-hidden="true" />
      {labels.inviteMemberAction}
    </button>
  </div>
);

export const TeamsMembersToolbar = ({
  searchQuery,
  roleFilter,
  roles,
  exported,
  labels,
  onSearchChange,
  onRoleFilterChange,
  onExportMembers,
  onOpenInvite,
}: {
  searchQuery: string;
  roleFilter: string;
  roles: readonly SettingsTeamsRoleOption[];
  exported: boolean;
  labels: SettingsTeamsScreenLabels;
  onSearchChange: (query: string) => void;
  onRoleFilterChange: (role: string) => void;
  onExportMembers: () => void;
  onOpenInvite: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-border/50 px-4 py-3">
    <TeamsToolbarFilters
      searchQuery={searchQuery}
      roleFilter={roleFilter}
      roles={roles}
      labels={labels}
      onSearchChange={onSearchChange}
      onRoleFilterChange={onRoleFilterChange}
    />
    <TeamsToolbarActions
      exported={exported}
      labels={labels}
      onExportMembers={onExportMembers}
      onOpenInvite={onOpenInvite}
    />
  </div>
);

const TeamsBulkRoleControls = ({
  bulkRole,
  roles,
  labels,
  onBulkRoleSelectChange,
  onApplyBulkRole,
}: {
  bulkRole: string;
  roles: readonly SettingsTeamsRoleOption[];
  labels: SettingsTeamsScreenLabels;
  onBulkRoleSelectChange: (role: string) => void;
  onApplyBulkRole: () => void;
}) => (
  <>
    <select
      aria-label={labels.bulkRoleLabel}
      value={bulkRole}
      onChange={(event) => onBulkRoleSelectChange(event.target.value)}
      className="box-border h-7 cursor-pointer rounded-md border-0 bg-card px-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
    >
      {roles.map((role) => (
        <option key={role.id} value={role.id}>
          {role.label}
        </option>
      ))}
    </select>
    <button
      type="button"
      data-slot="settings-teams-bulk-role-apply"
      onClick={onApplyBulkRole}
      className="box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
    >
      {labels.bulkApplyRoleAction}
    </button>
  </>
);

interface TeamsBulkActionBarProps {
  selectedCount: number;
  bulkRole: string;
  roles: readonly SettingsTeamsRoleOption[];
  labels: SettingsTeamsScreenLabels;
  formatValue?: (value: number) => string;
  onBulkRoleSelectChange: (role: string) => void;
  onApplyBulkRole: () => void;
  onBulkRemove: () => void;
  onClearSelection: () => void;
}

export const TeamsBulkActionBar = (props: TeamsBulkActionBarProps) => {
  if (props.selectedCount === 0) return null;

  return (
    <div className="border-b border-border/50 px-4 py-2.5">
      <div
        data-slot="settings-teams-bulk-bar"
        className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] bg-secondary/45 px-3 py-2"
      >
        <span className="font-mono text-xs font-medium text-foreground tabular-nums">
          {props.labels.bulkSelectedCount(
            formatSettingsTeamsNumber(props.selectedCount, props.formatValue),
          )}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <TeamsBulkRoleControls
            bulkRole={props.bulkRole}
            roles={props.roles}
            labels={props.labels}
            onBulkRoleSelectChange={props.onBulkRoleSelectChange}
            onApplyBulkRole={props.onApplyBulkRole}
          />
          <button
            type="button"
            data-slot="settings-teams-bulk-remove"
            onClick={props.onBulkRemove}
            className={settingsTeamsDangerGhostBtnClass}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            {props.labels.bulkRemoveAction}
          </button>
          <button
            type="button"
            onClick={props.onClearSelection}
            className="box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent px-2 text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none"
          >
            {props.labels.bulkClearSelectionAction}
          </button>
        </div>
      </div>
    </div>
  );
};

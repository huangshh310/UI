"use client";

import { useId } from "react";
import {
  resolveSettingsTeamsMemberStatusLabel,
  resolveSettingsTeamsMemberStatusTone,
} from "./settings-teams-screen.a-model.js";
import { TeamsBulkActionBar, TeamsMembersToolbar } from "./settings-teams-screen.d-members-bar.js";
import type {
  SettingsTeamsMemberItem,
  SettingsTeamsRoleOption,
  SettingsTeamsScreenLabels,
} from "./settings-teams-screen.types.js";
import {
  settingsTeamsBadgeVariants,
  settingsTeamsCardClass,
  settingsTeamsProgressFillVariants,
} from "./settings-teams-screen.variants.js";

const TeamsMemberIdentityCell = ({
  member,
  labels,
}: {
  member: SettingsTeamsMemberItem;
  labels: SettingsTeamsScreenLabels;
}) => {
  const showStatus = member.status && member.status !== "active";

  return (
    <td className="px-3 py-2.5 align-middle">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-medium text-foreground">{member.name}</span>
        {showStatus && (
          <span
            className={settingsTeamsBadgeVariants({
              tone: resolveSettingsTeamsMemberStatusTone(member.status),
            })}
          >
            {resolveSettingsTeamsMemberStatusLabel(member.status, labels)}
          </span>
        )}
      </div>
      <div className="font-mono text-[11px] text-muted-foreground">{member.email}</div>
    </td>
  );
};

const TeamsMemberUsageCell = ({ member }: { member: SettingsTeamsMemberItem }) => {
  const usagePercent =
    member.usagePercent === undefined ? undefined : Math.max(0, Math.min(100, member.usagePercent));

  return (
    <td className="px-3 py-2.5 align-middle whitespace-nowrap">
      <div className="flex min-w-[120px] flex-col gap-1">
        <span className="font-mono text-xs text-foreground">{member.usageLabel}</span>
        {usagePercent !== undefined && (
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
            <div
              className={settingsTeamsProgressFillVariants({
                tone: usagePercent >= 90 ? "warning" : "default",
              })}
              style={{ width: `${usagePercent}%` }}
            />
          </div>
        )}
      </div>
    </td>
  );
};

const TeamsMemberRow = ({
  member,
  checked,
  roles,
  labels,
  onToggleSelect,
  onChangeRole,
}: {
  member: SettingsTeamsMemberItem;
  checked: boolean;
  roles: readonly SettingsTeamsRoleOption[];
  labels: SettingsTeamsScreenLabels;
  onToggleSelect: () => void;
  onChangeRole: (role: string) => void;
}) => (
  <tr
    data-slot="settings-teams-member-row"
    data-member-id={member.id}
    className="border-t border-border"
  >
    <td className="w-10 px-3 py-2.5 align-middle">
      <input
        type="checkbox"
        checked={checked}
        aria-label={labels.selectMemberLabel(member.name)}
        onChange={onToggleSelect}
        className="size-4 cursor-pointer accent-primary outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      />
    </td>
    <TeamsMemberIdentityCell member={member} labels={labels} />
    <td className="px-3 py-2.5 align-middle whitespace-nowrap">
      <select
        aria-label={labels.memberRoleSelectLabel(member.name)}
        value={member.role}
        onChange={(event) => onChangeRole(event.target.value)}
        className="box-border h-8 cursor-pointer rounded-lg border border-border shadow-xs bg-card px-2 text-xs text-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {roles.map((role) => (
          <option key={role.id} value={role.id}>
            {role.label}
          </option>
        ))}
      </select>
    </td>
    <td className="px-3 py-2.5 align-middle text-xs whitespace-nowrap text-muted-foreground">
      {member.plan}
    </td>
    <TeamsMemberUsageCell member={member} />
  </tr>
);

interface TeamsMembersTableProps {
  members: readonly SettingsTeamsMemberItem[];
  roles: readonly SettingsTeamsRoleOption[];
  selectedSet: ReadonlySet<string>;
  allSelected: boolean;
  labels: SettingsTeamsScreenLabels;
  onToggleSelectAll: () => void;
  onToggleSelectMember: (memberId: string) => void;
  onChangeMemberRole: (memberId: string, role: string) => void;
}

const TeamsMembersTable = (props: TeamsMembersTableProps) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="overflow-x-auto rounded-xl border border-border bg-background outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <table className="w-full border-collapse text-left">
      <thead>
        <tr className="bg-muted/40 text-[11px] font-medium text-muted-foreground">
          <th className="w-10 px-3 py-2">
            <input
              type="checkbox"
              checked={props.allSelected}
              aria-label={props.labels.selectAllMembersLabel}
              onChange={props.onToggleSelectAll}
              className="size-4 cursor-pointer accent-primary outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
            />
          </th>
          <th className="px-3 py-2 font-medium">{props.labels.memberColumnLabel}</th>
          <th className="px-3 py-2 font-medium">{props.labels.roleColumnLabel}</th>
          <th className="px-3 py-2 font-medium">{props.labels.planColumnLabel}</th>
          <th className="px-3 py-2 font-medium">{props.labels.usageColumnLabel}</th>
        </tr>
      </thead>
      <tbody>
        {props.members.map((member) => (
          <TeamsMemberRow
            key={member.id}
            member={member}
            checked={props.selectedSet.has(member.id)}
            roles={props.roles}
            labels={props.labels}
            onToggleSelect={() => props.onToggleSelectMember(member.id)}
            onChangeRole={(role) => props.onChangeMemberRole(member.id, role)}
          />
        ))}
      </tbody>
    </table>
  </div>
);

export interface SettingsTeamsMembersSectionProps {
  members: readonly SettingsTeamsMemberItem[];
  roles: readonly SettingsTeamsRoleOption[];
  searchQuery: string;
  roleFilter: string;
  selectedIds: readonly string[];
  bulkRole: string;
  exported: boolean;
  labels: SettingsTeamsScreenLabels;
  formatValue?: (value: number) => string;
  onSearchChange: (query: string) => void;
  onRoleFilterChange: (role: string) => void;
  onToggleSelectAll: () => void;
  onToggleSelectMember: (memberId: string) => void;
  onChangeMemberRole: (memberId: string, role: string) => void;
  onBulkRoleSelectChange: (role: string) => void;
  onApplyBulkRole: () => void;
  onBulkRemove: () => void;
  onClearSelection: () => void;
  onExportMembers: () => void;
  onOpenInvite: () => void;
}

const TeamsMembersSectionControls = (props: SettingsTeamsMembersSectionProps) => (
  <>
    <TeamsMembersToolbar
      searchQuery={props.searchQuery}
      roleFilter={props.roleFilter}
      roles={props.roles}
      exported={props.exported}
      labels={props.labels}
      onSearchChange={props.onSearchChange}
      onRoleFilterChange={props.onRoleFilterChange}
      onExportMembers={props.onExportMembers}
      onOpenInvite={props.onOpenInvite}
    />
    <TeamsBulkActionBar
      selectedCount={props.selectedIds.length}
      bulkRole={props.bulkRole}
      roles={props.roles}
      labels={props.labels}
      formatValue={props.formatValue}
      onBulkRoleSelectChange={props.onBulkRoleSelectChange}
      onApplyBulkRole={props.onApplyBulkRole}
      onBulkRemove={props.onBulkRemove}
      onClearSelection={props.onClearSelection}
    />
  </>
);

export const SettingsTeamsMembersSection = (props: SettingsTeamsMembersSectionProps) => {
  const headingId = useId();
  const selectedSet = new Set(props.selectedIds);
  const allSelected =
    props.members.length > 0 && props.members.every((member) => selectedSet.has(member.id));

  return (
    <section
      aria-labelledby={headingId}
      data-slot="settings-teams-members-section"
      className={settingsTeamsCardClass}
    >
      <div className="flex flex-col gap-0.5">
        <h2 id={headingId} className="m-0 text-sm font-semibold text-foreground">
          {props.labels.membersSectionTitle}
        </h2>
        <p className="m-0 text-xs text-muted-foreground">
          {props.labels.membersSectionDescription}
        </p>
      </div>
      <TeamsMembersSectionControls {...props} />
      {props.members.length === 0 ? (
        <p className="m-0 rounded-xl border border-dashed border-border bg-muted/40 p-5 text-center text-xs text-muted-foreground">
          {props.labels.membersEmptyFilter}
        </p>
      ) : (
        <TeamsMembersTable
          members={props.members}
          roles={props.roles}
          selectedSet={selectedSet}
          allSelected={allSelected}
          labels={props.labels}
          onToggleSelectAll={props.onToggleSelectAll}
          onToggleSelectMember={props.onToggleSelectMember}
          onChangeMemberRole={props.onChangeMemberRole}
        />
      )}
    </section>
  );
};

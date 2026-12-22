import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type SettingsTeamsMemberStatus = "active" | "invited" | "suspended";

export type SettingsTeamsViewTab = "all" | "members" | "teams";

export type SettingsTeamsSeatTone = "default" | "warning" | "destructive";

export interface SettingsTeamsNavSection {
  id: string;
  label: string;
  group?: string;
  badge?: string;
  description?: string;
}

export interface SettingsTeamsSeatSummary {
  used: number;
  total: number;
  pendingInvites?: number;
  planName?: string;
  renewDate?: string;
}

export interface SettingsTeamsRoleOption {
  id: string;
  label: string;
}

export interface SettingsTeamsMemberItem {
  id: string;
  name: string;
  email: string;
  role: string;
  plan: string;
  usageLabel: string;
  usagePercent?: number;
  status?: SettingsTeamsMemberStatus;
  teamIds?: readonly string[];
  lastActiveAt?: string;
}

export interface SettingsTeamsGroupItem {
  id: string;
  name: string;
  description?: string;
  memberCount: number;
  leadName?: string;
  monthlyQuotaLabel?: string;
  tag?: string;
}

export interface SettingsTeamsInvitePayload {
  email: string;
  role: string;
  teamId?: string;
}

export interface SettingsTeamsCreateTeamPayload {
  name: string;
  description?: string;
}

export interface SettingsTeamsScreenData {
  title?: string;
  subtitle?: string;
  settingsNavTitle?: string;
  settingsSections?: readonly SettingsTeamsNavSection[];
  activeSettingsSection?: string;
  seatSummary?: SettingsTeamsSeatSummary;
  roles?: readonly SettingsTeamsRoleOption[];
  members?: readonly SettingsTeamsMemberItem[];
  teams?: readonly SettingsTeamsGroupItem[];
}

export interface SettingsTeamsScreenLabels extends DataStateLabels {
  defaultTitle: string;
  settingsNavLabel: string;
  settingsNavHeading: string;
  viewTabsLabel: string;
  tabAll: string;
  tabMembers: string;
  tabTeams: string;
  seatsTitle: string;
  seatsUsageText: (used: string, total: string) => string;
  seatsRemainingText: (remaining: string) => string;
  seatsPendingBadge: (count: string) => string;
  seatsRenewPrefix: (date: string) => string;
  membersSectionTitle: string;
  membersSectionDescription: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  roleFilterLabel: string;
  roleFilterAll: string;
  exportMembersAction: string;
  exportedHint: string;
  inviteMemberAction: string;
  bulkSelectedCount: (count: string) => string;
  bulkRoleLabel: string;
  bulkApplyRoleAction: string;
  bulkRemoveAction: string;
  bulkClearSelectionAction: string;
  selectAllMembersLabel: string;
  selectMemberLabel: (name: string) => string;
  memberColumnLabel: string;
  roleColumnLabel: string;
  planColumnLabel: string;
  usageColumnLabel: string;
  memberRoleSelectLabel: (name: string) => string;
  memberStatusActive: string;
  memberStatusInvited: string;
  memberStatusSuspended: string;
  membersEmptyFilter: string;
  teamsSectionTitle: string;
  teamsSectionDescription: string;
  createTeamAction: string;
  teamNameLabel: string;
  teamNamePlaceholder: string;
  teamDescriptionLabel: string;
  teamDescriptionPlaceholder: string;
  submitCreateTeamAction: string;
  teamMemberCount: (count: string) => string;
  teamLeadPrefix: (name: string) => string;
  teamsEmpty: string;
  inviteDialogTitle: string;
  inviteDialogDescription: string;
  inviteEmailLabel: string;
  inviteEmailPlaceholder: string;
  inviteRoleLabel: string;
  inviteTeamLabel: string;
  inviteNoTeamOption: string;
  inviteInvalidEmailError: string;
  inviteSubmitAction: string;
  cancelAction: string;
  defaultRoleOwner: string;
  defaultRoleAdmin: string;
  defaultRoleMember: string;
  defaultRoleViewer: string;
}

export interface SettingsTeamsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  activeSettingsSection?: string;
  defaultActiveSettingsSection?: string;
  onSelectSettingsSection?: (sectionId: string) => void;
  activeTab?: SettingsTeamsViewTab;
  defaultActiveTab?: SettingsTeamsViewTab;
  onTabChange?: (tab: SettingsTeamsViewTab) => void;
  searchQuery?: string;
  defaultSearchQuery?: string;
  onSearchChange?: (query: string) => void;
  roleFilter?: string;
  defaultRoleFilter?: string;
  onRoleFilterChange?: (role: string) => void;
  selectedTeamId?: string;
  defaultSelectedTeamId?: string;
  onSelectTeam?: (teamId: string) => void;
  onExportMembers?: (memberIds: readonly string[]) => void;
  onInviteMember?: (payload: SettingsTeamsInvitePayload) => void;
  onChangeMemberRole?: (memberId: string, role: string) => void;
  onBulkRoleChange?: (memberIds: readonly string[], role: string) => void;
  onBulkRemove?: (memberIds: readonly string[]) => void;
  onCreateTeam?: (payload: SettingsTeamsCreateTeamPayload) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<SettingsTeamsScreenLabels>;
}

export type SettingsTeamsScreenProps<TSource = SettingsTeamsScreenData> =
  SettingsTeamsScreenBaseProps & DataSourceProps<SettingsTeamsScreenData, TSource>;

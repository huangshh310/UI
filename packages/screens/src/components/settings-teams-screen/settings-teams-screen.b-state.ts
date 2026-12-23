"use client";

import { useMemo, useState } from "react";
import { resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_SETTINGS_TEAMS_LABELS,
  filterSettingsTeamsMembers,
  isSettingsTeamsDataEmpty,
  resolveSettingsTeamsInitialSection,
  resolveSettingsTeamsInitialTeam,
  resolveSettingsTeamsRoles,
  useSettingsTeamsControlledState,
} from "./settings-teams-screen.a-model.js";
import type {
  SettingsTeamsCreateTeamPayload,
  SettingsTeamsGroupItem,
  SettingsTeamsInvitePayload,
  SettingsTeamsMemberItem,
  SettingsTeamsScreenData,
  SettingsTeamsScreenLabels,
  SettingsTeamsScreenProps,
} from "./settings-teams-screen.types.js";

const buildInvitedMember = (
  payload: SettingsTeamsInvitePayload,
  index: number,
  planName?: string,
): SettingsTeamsMemberItem => ({
  id: `invited-${index}`,
  name: payload.email.split("@")[0] ?? payload.email,
  email: payload.email,
  role: payload.role,
  plan: planName ?? "Team",
  usageLabel: "0 次调用",
  status: "invited",
  teamIds: payload.teamId ? [payload.teamId] : undefined,
});

const useTeamsMemberCollection = (
  model: SettingsTeamsScreenData,
  onChangeMemberRole?: (memberId: string, role: string) => void,
  onBulkRoleChange?: (memberIds: readonly string[], role: string) => void,
  onBulkRemove?: (memberIds: readonly string[]) => void,
  onInviteMember?: (payload: SettingsTeamsInvitePayload) => void,
) => {
  const [roleOverrides, setRoleOverrides] = useState<ReadonlyMap<string, string>>(() => new Map());
  const [removedIds, setRemovedIds] = useState<readonly string[]>([]);
  const [addedMembers, setAddedMembers] = useState<readonly SettingsTeamsMemberItem[]>([]);
  const members = useMemo(() => {
    const removedSet = new Set(removedIds);
    return [...(model.members ?? []), ...addedMembers]
      .filter((member) => !removedSet.has(member.id))
      .map((member) => ({ ...member, role: roleOverrides.get(member.id) ?? member.role }));
  }, [model.members, addedMembers, removedIds, roleOverrides]);
  const changeRole = (memberId: string, role: string) => {
    setRoleOverrides((prev) => new Map(prev).set(memberId, role));
    onChangeMemberRole?.(memberId, role);
  };
  const bulkChangeRole = (ids: readonly string[], role: string) => {
    setRoleOverrides((prev) => {
      const next = new Map(prev);
      for (const id of ids) next.set(id, role);
      return next;
    });
    onBulkRoleChange?.(ids, role);
  };
  const bulkRemove = (ids: readonly string[]) => {
    setRemovedIds((prev) => [...new Set([...prev, ...ids])]);
    onBulkRemove?.(ids);
  };
  const inviteMember = (payload: SettingsTeamsInvitePayload) => {
    const item = buildInvitedMember(payload, addedMembers.length + 1, model.seatSummary?.planName);
    setAddedMembers((prev) => [...prev, item]);
    onInviteMember?.(payload);
  };
  return {
    members,
    invitedCount: addedMembers.length,
    removedCount: removedIds.length,
    changeRole,
    bulkChangeRole,
    bulkRemove,
    inviteMember,
  };
};

const useTeamsFiltersAndSelection = <TSource>(
  props: SettingsTeamsScreenProps<TSource>,
  model: SettingsTeamsScreenData,
) => {
  const [activeSection, setActiveSection] = useSettingsTeamsControlledState(
    props.activeSettingsSection,
    resolveSettingsTeamsInitialSection(props.defaultActiveSettingsSection, model),
    props.onSelectSettingsSection,
  );
  const [activeTab, setActiveTab] = useSettingsTeamsControlledState(
    props.activeTab,
    props.defaultActiveTab ?? "all",
    props.onTabChange,
  );
  const [searchQuery, setSearchQuery] = useSettingsTeamsControlledState(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [roleFilter, setRoleFilter] = useSettingsTeamsControlledState(
    props.roleFilter,
    props.defaultRoleFilter ?? "all",
    props.onRoleFilterChange,
  );
  const [selectedTeamId, setSelectedTeamId] = useSettingsTeamsControlledState(
    props.selectedTeamId,
    resolveSettingsTeamsInitialTeam(props.defaultSelectedTeamId, model),
    props.onSelectTeam,
  );
  return {
    activeSection,
    setActiveSection,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    roleFilter,
    setRoleFilter,
    selectedTeamId,
    setSelectedTeamId,
  };
};

const useTeamsSelectionActions = (
  filteredMembers: readonly SettingsTeamsMemberItem[],
  bulkChangeRole: (ids: readonly string[], role: string) => void,
  bulkRemove: (ids: readonly string[]) => void,
  defaultBulkRole: string,
) => {
  const [selectedIds, setSelectedIds] = useState<readonly string[]>([]);
  const [bulkRole, setBulkRole] = useState(defaultBulkRole);
  const visibleIdSet = useMemo(
    () => new Set(filteredMembers.map((member) => member.id)),
    [filteredMembers],
  );
  const activeSelectedIds = useMemo(
    () => selectedIds.filter((id) => visibleIdSet.has(id)),
    [selectedIds, visibleIdSet],
  );
  const toggleSelectMember = (memberId: string) => {
    setSelectedIds((prev) =>
      prev.includes(memberId) ? prev.filter((id) => id !== memberId) : [...prev, memberId],
    );
  };
  const toggleSelectAll = () => {
    const allIds = filteredMembers.map((member) => member.id);
    const allChecked = allIds.length > 0 && allIds.every((id) => activeSelectedIds.includes(id));
    setSelectedIds(allChecked ? [] : allIds);
  };
  const applyBulkRole = () => {
    if (activeSelectedIds.length === 0) return;
    bulkChangeRole(activeSelectedIds, bulkRole);
    setSelectedIds([]);
  };
  const applyBulkRemove = () => {
    if (activeSelectedIds.length === 0) return;
    bulkRemove(activeSelectedIds);
    setSelectedIds([]);
  };
  return {
    activeSelectedIds,
    bulkRole,
    setBulkRole,
    toggleSelectMember,
    toggleSelectAll,
    applyBulkRole,
    applyBulkRemove,
    clearSelection: () => setSelectedIds([]),
  };
};

const useTeamsGroupList = (
  baseTeams: readonly SettingsTeamsGroupItem[] | undefined,
  onSelectTeam: (teamId: string) => void,
  onCreateTeam?: (payload: SettingsTeamsCreateTeamPayload) => void,
) => {
  const [addedTeams, setAddedTeams] = useState<readonly SettingsTeamsGroupItem[]>([]);
  const teams = useMemo(() => [...(baseTeams ?? []), ...addedTeams], [baseTeams, addedTeams]);
  const createTeam = (payload: SettingsTeamsCreateTeamPayload) => {
    const created: SettingsTeamsGroupItem = {
      id: `team-custom-${addedTeams.length + 1}`,
      name: payload.name,
      description: payload.description,
      memberCount: 1,
    };
    setAddedTeams((prev) => [...prev, created]);
    onSelectTeam(created.id);
    onCreateTeam?.(payload);
  };
  return { teams, createTeam };
};

const useTeamsToolbarActionState = (
  filteredMembers: readonly SettingsTeamsMemberItem[],
  inviteMember: (payload: SettingsTeamsInvitePayload) => void,
  onExportMembers?: (ids: readonly string[]) => void,
) => {
  const [exported, setExported] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const exportMembers = () => {
    setExported(true);
    onExportMembers?.(filteredMembers.map((member) => member.id));
  };
  const submitInvite = (payload: SettingsTeamsInvitePayload) => {
    inviteMember(payload);
    setInviteOpen(false);
  };
  return { exported, inviteOpen, setInviteOpen, exportMembers, submitInvite };
};

const useTeamsMembersBundle = <TSource>(
  props: SettingsTeamsScreenProps<TSource>,
  model: SettingsTeamsScreenData,
  searchQuery: string,
  roleFilter: string,
  defaultBulkRole: string,
) => {
  const memberCollection = useTeamsMemberCollection(
    model,
    props.onChangeMemberRole,
    props.onBulkRoleChange,
    props.onBulkRemove,
    props.onInviteMember,
  );
  const filteredMembers = useMemo(
    () => filterSettingsTeamsMembers(memberCollection.members, searchQuery, roleFilter),
    [memberCollection.members, searchQuery, roleFilter],
  );
  const selection = useTeamsSelectionActions(
    filteredMembers,
    memberCollection.bulkChangeRole,
    memberCollection.bulkRemove,
    defaultBulkRole,
  );
  const toolbar = useTeamsToolbarActionState(
    filteredMembers,
    memberCollection.inviteMember,
    props.onExportMembers,
  );
  return { memberCollection, filteredMembers, interactive: { ...selection, ...toolbar }, toolbar };
};

export const useSettingsTeamsState = <TSource>(props: SettingsTeamsScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsTeamsScreenData, TSource>(props);
  const model = useMemo<SettingsTeamsScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsTeamsScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_TEAMS_LABELS, ...props.labels }),
    [props.labels],
  );
  const roles = useMemo(
    () => resolveSettingsTeamsRoles(model.roles, labels),
    [model.roles, labels],
  );
  const filters = useTeamsFiltersAndSelection(props, model);
  const { teams, createTeam } = useTeamsGroupList(
    model.teams,
    filters.setSelectedTeamId,
    props.onCreateTeam,
  );
  const bundle = useTeamsMembersBundle(
    props,
    model,
    filters.searchQuery,
    filters.roleFilter,
    roles[2]?.id ?? roles[0]?.id ?? "member",
  );
  const { invitedCount, removedCount } = bundle.memberCollection;

  return {
    model,
    labels,
    roles,
    teams,
    sections: model.settingsSections ?? [],
    filteredMembers: bundle.filteredMembers,
    usedSeats: (model.seatSummary?.used ?? 0) + invitedCount - removedCount,
    pendingInvites: (model.seatSummary?.pendingInvites ?? 0) + invitedCount,
    filters,
    memberCollection: bundle.memberCollection,
    interactive: bundle.interactive,
    createTeam,
    submitInvite: bundle.toolbar.submitInvite,
    resolvedStatus: resolveDataStatus(props.status, isSettingsTeamsDataEmpty(adapted)),
  };
};

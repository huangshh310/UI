"use client";

import { SettingsTeamsScreen, type SettingsTeamsScreenData } from "@matt-ui/screens";
import { RAW_WORKSPACE_ORG_DIRECTORY, type RawWorkspaceOrgDirectory } from "./data";

const adaptWorkspaceOrgDirectory = (raw: RawWorkspaceOrgDirectory): SettingsTeamsScreenData => ({
  title: raw.pageName,
  seatSummary: {
    used: raw.seatsOccupied,
    total: raw.seatsCapacity,
    planName: raw.planTitle,
  },
  members: raw.users.map((user) => ({
    id: user.uid,
    name: user.displayName,
    email: user.workEmail,
    role: user.permission,
    plan: user.tierName,
    usageLabel: user.monthlyCalls,
    status: "active",
  })),
  teams: raw.groups.map((group) => ({
    id: group.gid,
    name: group.title,
    description: group.summary,
    memberCount: group.headcount,
  })),
});

export default function SettingsTeamsScreenAdapterDemo() {
  return (
    <SettingsTeamsScreen
      data={RAW_WORKSPACE_ORG_DIRECTORY}
      adapter={adaptWorkspaceOrgDirectory}
      labels={{ inviteMemberAction: "发送成员邀请" }}
    />
  );
}

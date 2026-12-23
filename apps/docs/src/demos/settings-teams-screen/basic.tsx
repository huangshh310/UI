"use client";

import { SettingsTeamsScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_TEAMS_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function SettingsTeamsScreenBasicDemo() {
  return (
    <SettingsTeamsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={SETTINGS_TEAMS_SAMPLE_DATA}
      onSelectSettingsSection={noop}
      onExportMembers={noop}
      onInviteMember={noop}
      onChangeMemberRole={noop}
      onBulkRoleChange={noop}
      onBulkRemove={noop}
      onSelectTeam={noop}
      onCreateTeam={noop}
    />
  );
}

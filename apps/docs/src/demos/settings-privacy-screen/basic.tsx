"use client";

import { SettingsPrivacyScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_PRIVACY_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function SettingsPrivacyScreenBasicDemo() {
  return (
    <SettingsPrivacyScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={SETTINGS_PRIVACY_SAMPLE_DATA}
      onSelectSettingsSection={noop}
      onTogglePreference={noop}
      onRevokeSession={noop}
      onRevokeShare={noop}
      onExportChats={noop}
      onDeleteAllChats={noop}
    />
  );
}

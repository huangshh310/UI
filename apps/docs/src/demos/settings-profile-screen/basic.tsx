"use client";

import { SettingsProfileScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_PROFILE_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function SettingsProfileScreenBasicDemo() {
  return (
    <SettingsProfileScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={SETTINGS_PROFILE_SAMPLE_DATA}
      onSelectSettingsSection={noop}
      onSaveProfile={noop}
      onSaveTimePreferences={noop}
      onSavePersonalContext={noop}
      onUpdatePassword={noop}
    />
  );
}

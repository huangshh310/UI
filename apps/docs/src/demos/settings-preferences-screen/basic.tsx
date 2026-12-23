"use client";

import { SettingsPreferencesScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_PREFERENCES_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function SettingsPreferencesScreenBasicDemo() {
  return (
    <SettingsPreferencesScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={SETTINGS_PREFERENCES_SAMPLE_DATA}
      onSelectSettingsSection={noop}
      onSelectModel={noop}
      onSelectLanguage={noop}
      onChangeThemeMode={noop}
      onToggleTool={noop}
      onSaveInstructions={noop}
      onDeleteMemory={noop}
      onClearMemories={noop}
    />
  );
}

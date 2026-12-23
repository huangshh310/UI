"use client";

import { SettingsGeneralScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_GENERAL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function SettingsGeneralScreenBasicDemo() {
  return (
    <SettingsGeneralScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={SETTINGS_GENERAL_SAMPLE_DATA}
      onSelectSettingsSection={noop}
      onSaveWorkspace={noop}
      onSaveContext={noop}
      onDeleteWorkspace={noop}
    />
  );
}

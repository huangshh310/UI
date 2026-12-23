"use client";

import { SettingsModelsScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_MODELS_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function SettingsModelsScreenBasicDemo() {
  return (
    <SettingsModelsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={SETTINGS_MODELS_SAMPLE_DATA}
      onSelectSettingsSection={noop}
      onChangeDefaults={noop}
      onToggleModel={noop}
      onAddEndpoint={noop}
      onRemoveEndpoint={noop}
      onAddApiKey={noop}
      onRevokeApiKey={noop}
    />
  );
}

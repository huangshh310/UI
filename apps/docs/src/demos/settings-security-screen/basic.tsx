"use client";

import { SettingsSecurityScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_SECURITY_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function SettingsSecurityScreenBasicDemo() {
  return (
    <SettingsSecurityScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={SETTINGS_SECURITY_SAMPLE_DATA}
      onSelectSettingsSection={noop}
      onAddDomain={noop}
      onVerifyDomain={noop}
      onRemoveDomain={noop}
      onTogglePolicy={noop}
      onAddIpRule={noop}
      onRemoveIpRule={noop}
      onSignOutAll={noop}
    />
  );
}

"use client";

import { SettingsNotificationsScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, SETTINGS_NOTIFICATIONS_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function SettingsNotificationsScreenBasicDemo() {
  return (
    <SettingsNotificationsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={SETTINGS_NOTIFICATIONS_SAMPLE_DATA}
      onSelectSettingsSection={noop}
      onSaveDigest={noop}
      onChangeChannel={noop}
      onChangeQuietHours={noop}
    />
  );
}

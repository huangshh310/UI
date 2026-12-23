"use client";

import {
  SettingsNotificationsScreen,
  type SettingsNotificationsScreenData,
} from "@matt-ui/screens";
import { RAW_NOTIFICATION_POLICY, type RawNotificationPolicy } from "./data";

const adaptNotificationPolicy = (raw: RawNotificationPolicy): SettingsNotificationsScreenData => ({
  title: raw.pageTitle,
  activeSettingsSection: "notify",
  settingsSections: raw.menus.map((item) => ({
    id: item.key,
    label: item.label,
    group: item.group,
  })),
  digest: {
    enabled: raw.dailySummary.on,
    sendTime: raw.dailySummary.hour,
    timezone: raw.dailySummary.tz,
  },
  categories: raw.eventChannels.map((item) => ({
    id: item.key,
    title: item.name,
    description: item.desc,
    channel: item.route,
    critical: item.key === "incident",
  })),
  quietHours: {
    enabled: raw.dnd.on,
    startTime: raw.dnd.from,
    endTime: raw.dnd.to,
    allowUrgent: raw.dnd.bypassUrgent,
  },
});

export default function SettingsNotificationsScreenAdapterDemo() {
  return (
    <SettingsNotificationsScreen
      data={RAW_NOTIFICATION_POLICY}
      adapter={adaptNotificationPolicy}
      labels={{ digestSaveAction: "应用摘要排程" }}
    />
  );
}

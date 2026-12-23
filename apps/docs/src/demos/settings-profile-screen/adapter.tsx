"use client";

import { SettingsProfileScreen, type SettingsProfileScreenData } from "@matt-ui/screens";
import { RAW_ACCOUNT_PROFILE_PAYLOAD, type RawAccountProfilePayload } from "./data";

const adaptAccountProfile = (raw: RawAccountProfilePayload): SettingsProfileScreenData => ({
  title: raw.pageTitle,
  activeSettingsSection: "profile",
  settingsSections: raw.nav.map((item) => ({
    id: item.key,
    label: item.name,
    group: item.category,
  })),
  profile: {
    avatarInitials: raw.user.badge,
    fullName: raw.user.name,
    roleTitle: raw.user.job,
    email: raw.user.mail,
    emailVerified: raw.user.verified,
  },
  timePreferences: {
    timezone: raw.clock.tz,
    timeFormat: raw.clock.hour24 ? "24h" : "12h",
    weekStart: raw.clock.startSunday ? "sunday" : "monday",
  },
  timezoneOptions: [
    { value: "Asia/Shanghai", label: "中国标准时间 · 上海", offset: "UTC+08:00" },
    { value: "UTC", label: "协调世界时 · UTC", offset: "UTC+00:00" },
  ],
  personalContext: {
    summary: raw.bioForAssistant,
  },
  passwordPolicy: {
    minLength: raw.passwordMinLen,
  },
});

export default function SettingsProfileScreenAdapterDemo() {
  return (
    <SettingsProfileScreen
      data={RAW_ACCOUNT_PROFILE_PAYLOAD}
      adapter={adaptAccountProfile}
      labels={{ saveProfileAction: "保存个人档案" }}
    />
  );
}

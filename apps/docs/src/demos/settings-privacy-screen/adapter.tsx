"use client";

import { SettingsPrivacyScreen, type SettingsPrivacyScreenData } from "@matt-ui/screens";
import { RAW_PRIVACY_AUDIT_PAYLOAD, type RawPrivacyAuditPayload } from "./data";

const adaptPrivacyAudit = (raw: RawPrivacyAuditPayload): SettingsPrivacyScreenData => ({
  title: raw.title,
  activeSettingsSection: "privacy",
  settingsSections: raw.nav.map((item) => ({
    id: item.key,
    label: item.label,
    group: item.section,
  })),
  preferences: raw.toggles.map((item) => ({
    id: item.key,
    title: item.name,
    description: item.note,
    enabled: item.granted,
  })),
  sessions: raw.activeLogins.map((item) => ({
    id: item.id,
    device: item.clientName,
    location: item.city,
    lastActiveAt: item.seenAt,
    current: item.isSelf,
  })),
  sharedChats: raw.publicLinks.map((item) => ({
    id: item.id,
    title: item.subject,
    shareUrl: item.href,
    sharedAt: item.created,
    viewCount: item.hits,
  })),
  dangerZone: {
    confirmPhrase: "CONFIRM DELETE",
    totalChatsCount: raw.chatTotal,
  },
});

export default function SettingsPrivacyScreenAdapterDemo() {
  return (
    <SettingsPrivacyScreen
      data={RAW_PRIVACY_AUDIT_PAYLOAD}
      adapter={adaptPrivacyAudit}
      labels={{ exportAction: "导出合规归档" }}
    />
  );
}

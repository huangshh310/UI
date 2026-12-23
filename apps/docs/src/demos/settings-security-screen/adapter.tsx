"use client";

import { SettingsSecurityScreen, type SettingsSecurityScreenData } from "@matt-ui/screens";
import { RAW_ORG_ACCESS_CONTROL_POLICY, type RawOrgAccessControlPolicy } from "./data";

const adaptOrgAccessControlPolicy = (
  raw: RawOrgAccessControlPolicy,
): SettingsSecurityScreenData => ({
  title: raw.screenTitle,
  domains: raw.verifiedDomains.map((item) => ({
    id: item.id,
    domain: item.host,
    status: item.state,
    verificationRecord: item.txt,
  })),
  policies: raw.authToggles.map((item) => ({
    id: item.key,
    title: item.title,
    description: item.detail,
    enabled: item.active,
  })),
  ipRules: raw.allowlist.map((rule) => ({
    id: rule.id,
    cidr: rule.range,
    label: rule.memo,
  })),
  dangerZone: {
    activeSessionsCount: raw.activeSessionTotal,
  },
});

export default function SettingsSecurityScreenAdapterDemo() {
  return (
    <SettingsSecurityScreen
      data={RAW_ORG_ACCESS_CONTROL_POLICY}
      adapter={adaptOrgAccessControlPolicy}
      labels={{ signOutAllTriggerAction: "强制注销全部会话" }}
    />
  );
}

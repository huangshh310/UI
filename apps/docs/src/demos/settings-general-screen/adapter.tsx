"use client";

import { SettingsGeneralScreen, type SettingsGeneralScreenData } from "@matt-ui/screens";
import { RAW_WORKSPACE_GENERAL_PAYLOAD, type RawWorkspaceGeneralPayload } from "./data";

const adaptWorkspaceGeneral = (raw: RawWorkspaceGeneralPayload): SettingsGeneralScreenData => ({
  title: raw.title,
  activeSettingsSection: "general",
  settingsSections: raw.nav.map((item) => ({
    id: item.key,
    label: item.label,
    group: item.group,
  })),
  workspace: {
    monogram: raw.org.code,
    name: raw.org.displayName,
    slug: raw.org.path,
    urlPrefix: raw.org.host,
  },
  assistantContext: {
    summary: raw.orgPrompt,
    updatedAt: raw.lastEdited,
  },
  dangerZone: {
    confirmTargetName: raw.org.displayName,
  },
});

export default function SettingsGeneralScreenAdapterDemo() {
  return (
    <SettingsGeneralScreen
      data={RAW_WORKSPACE_GENERAL_PAYLOAD}
      adapter={adaptWorkspaceGeneral}
      labels={{ saveWorkspaceAction: "保存组织空间信息" }}
    />
  );
}

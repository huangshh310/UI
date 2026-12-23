"use client";

import { AgentSkillsScreen, type AgentSkillsScreenData } from "@matt-ui/screens";
import { RAW_SKILL_CATALOG_PAYLOAD, type RawSkillCatalogPayload } from "./data";

const adaptSkillCatalog = (raw: RawSkillCatalogPayload): AgentSkillsScreenData => ({
  title: raw.heading,
  subtitle: "通过 adapter 将业务技能目录载荷映射为已安装与发现视图",
  skills: raw.entries.map((entry) => ({
    id: entry.code,
    name: entry.title,
    category: entry.domain,
    description: entry.brief,
    installed: entry.added,
    enabled: entry.active,
    triggers: entry.signals,
    permissions: entry.grants.map((name, idx) => ({
      id: `${entry.code}-perm-${idx}`,
      name,
      riskLevel: idx === 0 ? "low" : "medium",
    })),
  })),
});

export default function AgentSkillsScreenAdapterDemo() {
  return (
    <AgentSkillsScreen
      data={RAW_SKILL_CATALOG_PAYLOAD}
      adapter={adaptSkillCatalog}
      labels={{ tabInstalled: "团队已装技能" }}
    />
  );
}

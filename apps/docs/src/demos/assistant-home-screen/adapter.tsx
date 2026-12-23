"use client";

import { AssistantHomeScreen, type AssistantHomeScreenData } from "@matt-ui/screens";
import { RAW_ASSISTANT_LAUNCHPAD, type RawAssistantLaunchpad } from "./data";

const adaptLaunchpad = (raw: RawAssistantLaunchpad): AssistantHomeScreenData => ({
  greeting: `欢迎回来，${raw.userName}`,
  subtitle: raw.tagline,
  tools: raw.capabilities.map((cap) => ({
    id: cap.key,
    label: cap.name,
    defaultEnabled: cap.active,
  })),
  models: raw.engines.map((engine) => ({
    id: engine.code,
    name: engine.label,
    badge: engine.tier,
  })),
  apps: raw.connectors.map((connector) => ({
    id: connector.key,
    name: connector.title,
    connected: connector.linked,
  })),
  suggestions: raw.starters.map((starter) => ({
    id: starter.id,
    title: starter.heading,
    category: starter.group,
    prompt: starter.text,
  })),
});

export default function AssistantHomeScreenAdapterDemo() {
  return (
    <AssistantHomeScreen
      data={RAW_ASSISTANT_LAUNCHPAD}
      adapter={adaptLaunchpad}
      labels={{
        appsSectionTitle: "业务数据连接器",
        suggestionsSectionTitle: "团队常用起手模板",
        fillPromptHint: "载入输入框",
      }}
    />
  );
}

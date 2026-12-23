"use client";

import { AiChatConnectionScreen, type AiChatConnectionData } from "@matt-ui/screens";
import { RAW_CONNECTOR_HEALTH, type RawConnectorHealth } from "./data";

const adaptConnectorHealth = (raw: RawConnectorHealth): AiChatConnectionData => ({
  connectionName: raw.name,
  connectorType: raw.protocol,
  endpoint: raw.url,
  messages: [
    {
      id: "adapt-conn-1",
      role: "assistant",
      content: "已从监控接口拉取最新探活结果，全部检查项均为通过，可直接保存配置。",
    },
  ],
  checks: raw.probes.map((probe, index) => ({
    id: probe.key,
    step: index + 1,
    title: probe.label,
    status: probe.ok ? "passed" : "failed",
    latencyMs: probe.ms,
    detail: probe.note,
  })),
});

export default function AiChatConnectionScreenAdapterDemo() {
  return (
    <AiChatConnectionScreen
      data={RAW_CONNECTOR_HEALTH}
      adapter={adaptConnectorHealth}
      labels={{ saveConnection: "确认保存通道配置" }}
    />
  );
}

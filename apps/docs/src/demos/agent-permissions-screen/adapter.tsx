"use client";

import { AgentPermissionsScreen, type AgentPermissionsScreenData } from "@matt-ui/screens";
import { RAW_POLICY_CONFIG_PAYLOAD, type RawPolicyConfigPayload } from "./data";

const adaptPolicyConfig = (raw: RawPolicyConfigPayload): AgentPermissionsScreenData => ({
  title: raw.workspace,
  subtitle: "通过 adapter 将后端权限策略快照转换为自主级别、安全红线与应用矩阵视图",
  autonomyLevel: raw.tier,
  redLines: raw.mandatoryChecks.map((item) => ({
    id: item.code,
    title: item.name,
    description: item.note,
    enabled: item.active,
  })),
  apps: raw.services.map((svc) => ({
    id: svc.code,
    name: svc.name,
    category: svc.group,
    status: "connected",
    actions: svc.operations.map((op) => ({
      id: op.code,
      name: op.title,
      description: op.summary,
      riskLevel: op.mode === "auto" ? "low" : "medium",
      policy: op.mode,
    })),
  })),
});

export default function AgentPermissionsScreenAdapterDemo() {
  return (
    <AgentPermissionsScreen
      data={RAW_POLICY_CONFIG_PAYLOAD}
      adapter={adaptPolicyConfig}
      labels={{ matrixHeading: "服务动作权限清单" }}
    />
  );
}

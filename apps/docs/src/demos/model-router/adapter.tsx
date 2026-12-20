"use client";

import { ModelRouter, type ModelRouterData } from "@matt-ui/ui";
import { useState } from "react";
import { type GatewayConfigResponse, RAW_GATEWAY_RESPONSE } from "./data";

const toRouterData = (res: GatewayConfigResponse): ModelRouterData => ({
  environment: res.cluster,
  version: res.revision,
  models: res.upstreams.map((u) => ({
    id: u.key,
    name: u.displayName,
    provider: u.vendor,
    p95: u.p95Sec,
    cost: u.usdPer1k,
  })),
  strategies: res.profiles.map((p) => ({
    id: p.code,
    label: p.title,
    shares: p.weights,
  })),
  live: {
    strategy: res.activeRule,
    fallback: {
      enabled: res.failover.on,
      from: res.failover.primary,
      to: res.failover.backup,
    },
  },
});

export default function ModelRouterAdapter() {
  const [config, setConfig] = useState<GatewayConfigResponse>(RAW_GATEWAY_RESPONSE);

  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col py-2">
      <ModelRouter
        title="亚太推理网关"
        data={config}
        adapter={toRouterData}
        currencySymbol="¥"
        palette={["#6366f1", "#0ea5e9", "#10b981"]}
        formatValue={(cost, sym) => `${sym}${(cost * 7.2).toFixed(4)}`}
        labels={{ blendedCost: "预估综合成本", deploy: "发布至网关" }}
        onDeploy={(next) =>
          setConfig((prev) => ({
            ...prev,
            revision: prev.revision + 1,
            activeRule: next.strategy,
            failover: {
              on: next.fallback.enabled,
              primary: next.fallback.from,
              backup: next.fallback.to,
            },
          }))
        }
      />
    </div>
  );
}

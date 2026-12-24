"use client";

import { CacheFlow, type CacheFlowData } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";
import { CACHE_FLOW_RANGES } from "./data";

interface GatewayTelemetryResponse {
  clusterName: string;
  clusterNote: string;
  routerId: string;
  windows: CacheFlowData["ranges"];
}

const RAW_TELEMETRY: GatewayTelemetryResponse = {
  clusterName: "华东语义缓存网关",
  clusterNote: "实时采样 · 每 5 秒刷新",
  routerId: "cn-east-cache-01",
  windows: CACHE_FLOW_RANGES,
};

const SOURCE_OPTIONS = [
  { id: null, label: "全部来源" },
  { id: "ticket", label: "工单窗口" },
  { id: "im", label: "企业即时通" },
  { id: "api", label: "开放接口" },
] as const;

export default function CacheFlowAdapterDemo() {
  const [range, setRange] = useState("7d");
  const [selectedSource, setSelectedSource] = useState<string | null>("ticket");

  return (
    <div className="mx-auto flex w-full max-w-[780px] flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {SOURCE_OPTIONS.map((item) => (
          <Button
            key={item.label}
            size="sm"
            variant={selectedSource === item.id ? "primary" : "outline"}
            onClick={() => setSelectedSource(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <CacheFlow
        data={RAW_TELEMETRY}
        adapter={(raw) => ({
          title: raw.clusterName,
          subtitle: raw.clusterNote,
          agent: raw.routerId,
          ranges: raw.windows,
        })}
        range={range}
        onRangeChange={setRange}
        selectedSource={selectedSource}
        onSelectedSourceChange={setSelectedSource}
      />
    </div>
  );
}

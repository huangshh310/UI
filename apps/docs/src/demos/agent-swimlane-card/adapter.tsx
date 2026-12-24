"use client";

import {
  AgentSwimlaneCard,
  type AgentSwimlaneCardData,
  type SwimlanePriority,
} from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface ExternalPipelinePayload {
  flowName: string;
  severity: SwimlanePriority;
  lanes: readonly { uid: string; role: string; tint?: string }[];
  nodes: readonly {
    key: string;
    lane: string;
    title: string;
    fromSec: number;
    toSec: number;
    dependsOn?: string;
  }[];
}

const EXTERNAL_PIPELINE: ExternalPipelinePayload = {
  flowName: "文档站发布流水线",
  severity: "urgent",
  lanes: [
    { uid: "planner", role: "发布编排", tint: "#0190fe" },
    { uid: "builder", role: "产物构建", tint: "#8b5cf6" },
    { uid: "verifier", role: "质量巡检", tint: "#13b3a0" },
  ],
  nodes: [
    { key: "n1", lane: "planner", title: "锁定发布清单", fromSec: 0, toSec: 5 },
    { key: "n2", lane: "builder", title: "构建静态站点", fromSec: 5, toSec: 13, dependsOn: "n1" },
    {
      key: "n3",
      lane: "verifier",
      title: "校验链接与对比度",
      fromSec: 13,
      toSec: 20,
      dependsOn: "n2",
    },
    { key: "n4", lane: "planner", title: "切换线上路由", fromSec: 20, toSec: 26, dependsOn: "n3" },
  ],
};

const PRIORITIES: readonly { id: SwimlanePriority; label: string }[] = [
  { id: "urgent", label: "紧急" },
  { id: "high", label: "高" },
  { id: "medium", label: "中" },
  { id: "low", label: "低" },
];

const adaptPipeline = (raw: ExternalPipelinePayload): AgentSwimlaneCardData => ({
  title: raw.flowName,
  priority: raw.severity,
  duration: 26,
  agents: raw.lanes.map((lane) => ({ id: lane.uid, name: lane.role, color: lane.tint })),
  steps: raw.nodes.map((node) => ({
    id: node.key,
    agent: node.lane,
    label: node.title,
    start: node.fromSec,
    end: node.toSec,
    from: node.dependsOn,
  })),
});

export default function AgentSwimlaneCardAdapterDemo() {
  const [time, setTime] = useState(15);
  const [priority, setPriority] = useState<SwimlanePriority>("urgent");

  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col items-center gap-4 p-2">
      <div className="flex w-full max-w-[380px] flex-col gap-2.5 rounded-xl border border-border bg-card p-3">
        <label className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>当前时间：{time}s / 26s</span>
          <input
            type="range"
            min={0}
            max={26}
            step={1}
            value={time}
            onChange={(event) => setTime(Number(event.target.value))}
            className="w-44 accent-[#0190fe]"
          />
        </label>
        <div className="flex flex-wrap items-center gap-1.5">
          {PRIORITIES.map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={priority === item.id ? "primary" : "outline"}
              onClick={() => setPriority(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>
      <AgentSwimlaneCard
        data={EXTERNAL_PIPELINE}
        adapter={adaptPipeline}
        priority={priority}
        time={time}
        defaultOpen
      />
    </div>
  );
}

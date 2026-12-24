"use client";

import {
  AgentIsland,
  type AgentIslandData,
  type IslandStatus,
  type IslandStepKind,
} from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";

interface ExternalRunPayload {
  runner: { id: string; displayName: string; tint: string };
  elapsedSec: number;
  completion: number;
  outcome: string;
  entries: readonly {
    uid: string;
    category: IslandStepKind;
    title: string;
    metric?: string;
  }[];
}

const EXTERNAL_RUN: ExternalRunPayload = {
  runner: { id: "release-guard", displayName: "发布校验助手", tint: "var(--ui-palette-teal)" },
  elapsedSec: 34,
  completion: 0.82,
  outcome: "已完成发布前冒烟检查",
  entries: [
    { uid: "e1", category: "read", title: "检查变更清单", metric: "14 个文件" },
    { uid: "e2", category: "write", title: "生成发布说明草稿", metric: "320 字" },
    { uid: "e3", category: "tool", title: "校验产物哈希与签名", metric: "进行中" },
  ],
};

const adaptRunPayload = (raw: ExternalRunPayload): AgentIslandData => ({
  agent: { id: raw.runner.id, name: raw.runner.displayName, color: raw.runner.tint },
  elapsed: raw.elapsedSec,
  progress: raw.completion,
  summary: raw.outcome,
  steps: raw.entries.map((entry) => ({
    id: entry.uid,
    kind: entry.category,
    label: entry.title,
    detail: entry.metric,
  })),
});

const STATUS_BUTTONS: readonly { id: IslandStatus; label: string }[] = [
  { id: "working", label: "工作中" },
  { id: "paused", label: "已暂停" },
  { id: "done", label: "已完成" },
];

export default function AgentIslandAdapterDemo() {
  const [open, setOpen] = useState(false);
  const [runStatus, setRunStatus] = useState<IslandStatus>("working");

  return (
    <div className="mx-auto flex min-h-[260px] w-full max-w-[440px] flex-col items-center gap-4 p-2">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button size="sm" variant="outline" onClick={() => setOpen((prev) => !prev)}>
          {open ? "外部收起" : "外部展开"}
        </Button>
        {STATUS_BUTTONS.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={runStatus === item.id ? "primary" : "outline"}
            onClick={() => setRunStatus(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <AgentIsland
        data={EXTERNAL_RUN}
        adapter={adaptRunPayload}
        runStatus={runStatus}
        open={open}
        onOpenChange={setOpen}
        onPauseChange={(paused) => setRunStatus(paused ? "paused" : "working")}
        onStop={() => setRunStatus("idle")}
      />
    </div>
  );
}

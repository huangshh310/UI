"use client";

import { MissionControl, type MissionControlData, type MissionFilter } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";
import { MISSION_CONTROL_BASE_NOW, MISSION_CONTROL_SAMPLE_DATA } from "./data";

interface ExternalClusterPayload {
  regionName: string;
  windowMinutes: number;
  base: MissionControlData;
}

const EXTERNAL_PAYLOAD: ExternalClusterPayload = {
  regionName: "华东发布与客服集群",
  windowMinutes: 45,
  base: MISSION_CONTROL_SAMPLE_DATA,
};

const FILTER_OPTIONS: readonly { id: MissionFilter; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "running", label: "仅看运行中" },
  { id: "waiting", label: "仅看需你处理" },
  { id: "failed", label: "仅看失败" },
];

const adaptClusterPayload = (src: ExternalClusterPayload): MissionControlData => ({
  ...src.base,
  title: `${src.regionName}（近 ${src.windowMinutes} 分钟）`,
});

export default function MissionControlAdapterDemo() {
  const [filter, setFilter] = useState<MissionFilter>("all");
  const [lastAction, setLastAction] = useState<string>("点击收件箱或编队树操作可实时同步计数");

  return (
    <div className="mx-auto flex w-full max-w-[980px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary/60 px-3 py-2 text-xs text-muted-foreground">
        <div className="flex flex-wrap items-center gap-1.5">
          {FILTER_OPTIONS.map((item) => (
            <Button
              key={item.id}
              size="sm"
              variant={filter === item.id ? "primary" : "outline"}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </Button>
          ))}
        </div>
        <span className="font-medium text-foreground">{lastAction}</span>
      </div>
      <MissionControl
        data={EXTERNAL_PAYLOAD}
        adapter={adaptClusterPayload}
        filter={filter}
        onFilterChange={setFilter}
        now={MISSION_CONTROL_BASE_NOW}
        onResolve={(agent, action) => setLastAction(`已对「${agent.name}」执行：${action}`)}
        label="多智能体总控台（外部适配与受控筛选）"
      />
    </div>
  );
}

"use client";

import {
  MissionTimeline,
  type MissionTimelineData,
  type MissionTimelineFilter,
} from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import { useState } from "react";
import { MISSION_TIMELINE_SAMPLE_DATA } from "./data";

interface ExternalMissionEnvelope {
  workspaceName: string;
  windowMinutes: number;
  payload: MissionTimelineData;
}

const EXTERNAL_SNAPSHOT: ExternalMissionEnvelope = {
  workspaceName: "发布与客服协同编排",
  windowMinutes: 30,
  payload: MISSION_TIMELINE_SAMPLE_DATA,
};

const FILTER_OPTIONS: readonly { id: MissionTimelineFilter; label: string }[] = [
  { id: "all", label: "全部" },
  { id: "running", label: "运行中" },
  { id: "waiting", label: "需你处理" },
  { id: "failed", label: "失败" },
];

export default function MissionTimelineAdapterDemo() {
  const [filter, setFilter] = useState<MissionTimelineFilter>("waiting");

  return (
    <div className="mx-auto flex w-full max-w-[980px] flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {FILTER_OPTIONS.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={filter === item.id ? "primary" : "outline"}
            onClick={() => setFilter(item.id)}
          >
            受控筛选：{item.label}
          </Button>
        ))}
      </div>
      <MissionTimeline
        data={EXTERNAL_SNAPSHOT}
        adapter={(raw) => ({
          ...raw.payload,
          title: raw.workspaceName,
          span: raw.windowMinutes * 60_000,
        })}
        filter={filter}
        onFilterChange={setFilter}
      />
    </div>
  );
}

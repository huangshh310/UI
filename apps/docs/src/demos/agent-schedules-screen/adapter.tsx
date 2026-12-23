"use client";

import { AgentSchedulesScreen, type AgentSchedulesScreenData } from "@matt-ui/screens";
import { RAW_CRON_REGISTRY_PAYLOAD, type RawCronRegistryPayload } from "./data";

const adaptCronRegistry = (raw: RawCronRegistryPayload): AgentSchedulesScreenData => ({
  title: raw.name,
  subtitle: "通过 adapter 将业务排程接口数据映射为小时时间轴与周期任务列表",
  timeline: {
    windowLabel: "当前 8 小时窗口",
    currentTimeLabel: raw.clock,
    currentPositionPercent: 52,
    hours: ["11:00", "13:00", "15:00", "17:00", "19:00"],
    runs: raw.items.map((item, index) => ({
      id: `run-${item.uid}`,
      scheduleId: item.uid,
      scheduleName: item.label,
      timeLabel: index === 0 ? raw.clock : "18:00",
      positionPercent: index === 0 ? 52 : 82,
      status: item.state === "running" ? "running" : "upcoming",
      progressPercent: item.progress,
    })),
  },
  schedules: raw.items.map((item) => ({
    id: item.uid,
    name: item.label,
    agentName: item.runner,
    cadenceLabel: item.rhythm,
    nextRunCountdown: item.eta,
    lastStatus: item.state,
    runningProgressPercent: item.progress,
    enabled: item.active,
  })),
});

export default function AgentSchedulesScreenAdapterDemo() {
  return (
    <AgentSchedulesScreen
      data={RAW_CRON_REGISTRY_PAYLOAD}
      adapter={adaptCronRegistry}
      labels={{ createScheduleAction: "新增周期计划" }}
    />
  );
}

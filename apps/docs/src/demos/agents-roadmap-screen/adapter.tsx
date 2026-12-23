"use client";

import { AgentsRoadmapScreen, type AgentsRoadmapScreenData } from "@matt-ui/screens";
import { RAW_TEAM_MILESTONE_PLAN, type RawTeamMilestonePlan } from "./data";

const adaptMilestonePlan = (raw: RawTeamMilestonePlan): AgentsRoadmapScreenData => ({
  title: raw.planName,
  horizonLabel: "第 21 周排期",
  days: raw.calendar.map((day) => ({
    date: day.date,
    label: day.short,
    weekday: day.dow,
    weekLabel: day.week,
    isToday: day.today,
  })),
  agents: raw.workers.map((worker) => ({
    id: worker.uid,
    name: worker.label,
    role: worker.team,
  })),
  tasks: raw.workItems.map((item) => ({
    id: item.id,
    title: item.title,
    agentId: item.workerUid,
    status: item.state,
    startDayIndex: item.offset,
    durationDays: item.days,
    milestoneLabel: item.targetDate,
    dependencyLabel: item.blocker,
  })),
});

export default function AgentsRoadmapScreenAdapterDemo() {
  return (
    <AgentsRoadmapScreen
      data={RAW_TEAM_MILESTONE_PLAN}
      adapter={adaptMilestonePlan}
      labels={{ approveUnblockAction: "确认批准排期" }}
    />
  );
}

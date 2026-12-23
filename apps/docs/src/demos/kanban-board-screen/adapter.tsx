"use client";

import { KanbanBoardScreen, type KanbanBoardData } from "@matt-ui/screens";
import { RAW_SPRINT_FEED, type RawSprintFeed } from "./data";

const adaptSprintFeed = (raw: RawSprintFeed): KanbanBoardData => ({
  title: raw.sprintTitle,
  subtitle: "由外部排期数据经 adapter 实时映射",
  columns: raw.lanes.map((lane, index) => ({
    id: lane.code,
    title: lane.name,
    tone: index === 0 ? "neutral" : index === 1 ? "primary" : "success",
  })),
  issues: raw.tickets.map((ticket) => ({
    id: ticket.uid,
    key: ticket.ref,
    title: ticket.summary,
    columnId: ticket.lane,
    priority: ticket.sev,
    assignee: ticket.owner,
    dueDate: ticket.deadline,
  })),
});

export default function KanbanBoardScreenAdapterDemo() {
  return (
    <KanbanBoardScreen
      data={RAW_SPRINT_FEED}
      adapter={adaptSprintFeed}
      labels={{ createIssue: "新增排期项" }}
    />
  );
}

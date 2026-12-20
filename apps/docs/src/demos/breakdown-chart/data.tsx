import type {
  BreakdownChartData,
  BreakdownDimension,
  BreakdownMeasure,
  BreakdownRecord,
} from "@matt-ui/motion";
import { Ban, CheckSquare, Circle, Clock, Eye, Inbox } from "lucide-react";

export const SPRINT_DIMENSIONS: readonly BreakdownDimension[] = [
  {
    key: "status",
    label: "状态",
    values: [
      {
        value: "backlog",
        label: "待排期",
        icon: <Inbox className="size-3.5 text-muted-foreground" />,
      },
      {
        value: "todo",
        label: "待开始",
        icon: <Circle className="size-3.5 text-muted-foreground" />,
      },
      {
        value: "in_progress",
        label: "进行中",
        icon: <Clock className="size-3.5 text-trail-strong" />,
      },
      { value: "in_review", label: "评审中", icon: <Eye className="size-3.5 text-context-file" /> },
      {
        value: "done",
        label: "已完成",
        icon: <CheckSquare className="size-3.5 text-trail-strong" />,
      },
      {
        value: "canceled",
        label: "已取消",
        icon: <Ban className="size-3.5 text-muted-foreground" />,
      },
    ],
  },
  {
    key: "priority",
    label: "优先级",
    values: [
      { value: "urgent", label: "紧急" },
      { value: "high", label: "高" },
      { value: "medium", label: "中" },
      { value: "low", label: "低" },
      { value: "none", label: "无" },
    ],
  },
  {
    key: "team",
    label: "团队",
    values: [
      { value: "design", label: "设计" },
      { value: "web", label: "Web" },
      { value: "mobile", label: "移动端" },
      { value: "platform", label: "平台" },
    ],
  },
  {
    key: "kind",
    label: "类型",
    values: [
      { value: "feature", label: "需求" },
      { value: "bug", label: "缺陷" },
      { value: "chore", label: "维护" },
    ],
  },
];

export const SPRINT_MEASURES: readonly BreakdownMeasure[] = [
  { key: "count", label: "任务数", unit: "项任务" },
  { key: "points", label: "故事点", unit: "点", field: "points" },
];

const MATRIX: readonly [string, readonly [string, number][]][] = [
  [
    "backlog",
    [
      ["urgent", 3],
      ["high", 6],
      ["medium", 6],
      ["low", 8],
      ["none", 3],
    ],
  ],
  [
    "todo",
    [
      ["urgent", 1],
      ["high", 7],
      ["medium", 12],
      ["low", 11],
      ["none", 5],
    ],
  ],
  [
    "in_progress",
    [
      ["urgent", 1],
      ["high", 9],
      ["medium", 12],
      ["low", 7],
      ["none", 5],
    ],
  ],
  [
    "in_review",
    [
      ["urgent", 0],
      ["high", 1],
      ["medium", 6],
      ["low", 4],
      ["none", 2],
    ],
  ],
  [
    "done",
    [
      ["urgent", 7],
      ["high", 14],
      ["medium", 23],
      ["low", 25],
      ["none", 27],
    ],
  ],
  [
    "canceled",
    [
      ["urgent", 0],
      ["high", 1],
      ["medium", 3],
      ["low", 1],
      ["none", 2],
    ],
  ],
];

const TEAMS = ["design", "web", "mobile", "platform"] as const;
const KINDS = ["feature", "bug", "chore"] as const;
const PTS = [2, 3, 5, 3, 2, 5, 1, 3] as const;

export const SPRINT_RECORDS: readonly BreakdownRecord[] = (() => {
  const list: BreakdownRecord[] = [];
  let seq = 0;
  for (const [status, prios] of MATRIX) {
    for (const [priority, count] of prios) {
      for (let i = 0; i < count; i += 1) {
        list.push({
          status,
          priority,
          team: TEAMS[seq % TEAMS.length]!,
          kind: KINDS[seq % KINDS.length]!,
          points: PTS[seq % PTS.length]!,
        });
        seq += 1;
      }
    }
  }
  return list;
})();

export const SPRINT_BREAKDOWN_DATA: BreakdownChartData = {
  records: SPRINT_RECORDS,
  dimensions: SPRINT_DIMENSIONS,
  measures: SPRINT_MEASURES,
};

export interface IncidentApiResponse {
  quarter: string;
  entries: {
    service: "api" | "web" | "worker" | "billing";
    severity: "sev1" | "sev2" | "sev3";
    downtimeMinutes: number;
  }[];
}

export const INCIDENT_API_RESPONSE: IncidentApiResponse = {
  quarter: "Q4 Reliability Report",
  entries: [
    { service: "api", severity: "sev1", downtimeMinutes: 35 },
    { service: "api", severity: "sev2", downtimeMinutes: 20 },
    { service: "api", severity: "sev3", downtimeMinutes: 12 },
    { service: "web", severity: "sev2", downtimeMinutes: 18 },
    { service: "web", severity: "sev3", downtimeMinutes: 9 },
    { service: "worker", severity: "sev1", downtimeMinutes: 24 },
    { service: "worker", severity: "sev2", downtimeMinutes: 14 },
    { service: "billing", severity: "sev1", downtimeMinutes: 16 },
    { service: "billing", severity: "sev3", downtimeMinutes: 6 },
  ],
};

export const toBreakdownData = (res: IncidentApiResponse): BreakdownChartData => ({
  dimensions: [
    {
      key: "service",
      label: "Service",
      values: [
        { value: "api", label: "API" },
        { value: "web", label: "Web" },
        { value: "worker", label: "Worker" },
        { value: "billing", label: "Billing" },
      ],
    },
    {
      key: "severity",
      label: "Severity",
      values: [
        { value: "sev1", label: "SEV-1" },
        { value: "sev2", label: "SEV-2" },
        { value: "sev3", label: "SEV-3" },
      ],
    },
  ],
  measures: [
    { key: "minutes", label: "Downtime", unit: "min", field: "downtimeMinutes" },
    { key: "incidents", label: "Incidents", unit: "events" },
  ],
  records: res.entries,
});

import type { GanttChartData, GanttGroup, GanttTask } from "@matt-ui/ui";

export const GANTT_BASIC_GROUPS: GanttGroup[] = [
  { id: "craft", label: "器物烧造", subtitle: "泥料、素坯与还原釉烧" },
  { id: "curation", label: "策展与布景", subtitle: "展台制作、灯光与画册" },
];

export const GANTT_BASIC_TASKS: GanttTask[] = [
  {
    id: "g-1",
    groupId: "craft",
    title: "高白泥拉坯与阴干",
    start: new Date(2026, 4, 1),
    end: new Date(2026, 4, 9),
    progress: 100,
    tone: "success",
    assignee: "林砚",
    note: "完成 36 件主体器型修坯与含水率巡检。",
  },
  {
    id: "g-2",
    groupId: "craft",
    title: "天青釉还原窑试烧",
    start: new Date(2026, 4, 8),
    end: new Date(2026, 4, 18),
    progress: 68,
    tone: "signal",
    assignee: "沈陶",
    note: "记录 1280℃ 保温段气氛曲线与开片纹路。",
  },
  {
    id: "g-3",
    groupId: "craft",
    title: "成品釉色筛选与落款",
    start: new Date(2026, 4, 17),
    end: new Date(2026, 4, 22),
    progress: 25,
    tone: "info",
    assignee: "林砚",
  },
  {
    id: "g-4",
    groupId: "curation",
    title: "原木展台与顶光调试",
    start: new Date(2026, 4, 12),
    end: new Date(2026, 4, 21),
    progress: 50,
    tone: "info",
    assignee: "周白",
    note: "3000K 轨道灯角度与哑光台面反射测试。",
  },
  {
    id: "g-5",
    groupId: "curation",
    title: "秋展媒体预展日",
    start: new Date(2026, 4, 25),
    end: new Date(2026, 4, 25),
    milestone: true,
    tone: "warning",
    assignee: "周白",
    note: "限量 24 席策展人导览与茶器品鉴。",
  },
];

export const GANTT_MILESTONE_TASKS: GanttTask[] = [
  {
    id: "m-1",
    title: "概念手稿与泥样定型",
    start: new Date(2026, 5, 2),
    end: new Date(2026, 5, 11),
    progress: 100,
    tone: "success",
    assignee: "林砚",
  },
  {
    id: "m-2",
    title: "首窑开窑评审",
    start: new Date(2026, 5, 12),
    end: new Date(2026, 5, 12),
    milestone: true,
    tone: "signal",
    assignee: "沈陶",
    note: "决定正式量产釉料编号。",
  },
  {
    id: "m-3",
    title: "联名画册印前打样",
    start: new Date(2026, 5, 11),
    end: new Date(2026, 5, 22),
    progress: 45,
    tone: "info",
    assignee: "许青",
  },
  {
    id: "m-4",
    title: "线上发售与展陈同步上线",
    start: new Date(2026, 5, 26),
    end: new Date(2026, 5, 26),
    milestone: true,
    tone: "warning",
    assignee: "周白",
  },
];

export const GANTT_INTERACTIVE_TASKS: GanttTask[] = [
  {
    id: "p-1",
    title: "柴窑薪材备料",
    start: new Date(2026, 6, 1),
    end: new Date(2026, 6, 10),
    progress: 80,
    tone: "success",
    assignee: "陈松",
  },
  {
    id: "p-2",
    title: "粗陶花器群组塑形",
    start: new Date(2026, 6, 6),
    end: new Date(2026, 6, 19),
    progress: 40,
    tone: "signal",
    assignee: "林砚",
  },
  {
    id: "p-3",
    title: "展墙肌理灰泥批刮",
    start: new Date(2026, 6, 14),
    end: new Date(2026, 6, 26),
    progress: 20,
    tone: "info",
    assignee: "周白",
  },
];

export const GANTT_COMPACT_TASKS: GanttTask[] = [
  {
    id: "gc-1",
    title: "泥料陈腐",
    start: new Date(2026, 7, 1),
    end: new Date(2026, 7, 12),
    progress: 100,
    tone: "success",
  },
  {
    id: "gc-2",
    title: "釉面试片",
    start: new Date(2026, 7, 8),
    end: new Date(2026, 7, 24),
    progress: 60,
    tone: "signal",
  },
  {
    id: "gc-3",
    title: "包装定制",
    start: new Date(2026, 7, 18),
    end: new Date(2026, 8, 5),
    progress: 30,
    tone: "warning",
  },
  {
    id: "gc-4",
    title: "终验发运",
    start: new Date(2026, 8, 10),
    end: new Date(2026, 8, 10),
    milestone: true,
    tone: "destructive",
  },
];

export interface SprintScheduleResponse {
  tracks: { key: string; name: string; desc: string }[];
  items: {
    uid: string;
    track: string;
    name: string;
    from: string;
    to: string;
    percent?: number;
    owner?: string;
    gate?: boolean;
  }[];
}

export const SPRINT_SCHEDULE_RESPONSE: SprintScheduleResponse = {
  tracks: [
    { key: "core", name: "Core SDK", desc: "Runtime & contract" },
    { key: "qa", name: "Release QA", desc: "Verification & launch" },
  ],
  items: [
    {
      uid: "s-1",
      track: "core",
      name: "Contract schema",
      from: "2026-05-02",
      to: "2026-05-10",
      percent: 100,
      owner: "Alex",
    },
    {
      uid: "s-2",
      track: "core",
      name: "Adapter hooks",
      from: "2026-05-08",
      to: "2026-05-18",
      percent: 70,
      owner: "Mina",
    },
    {
      uid: "s-3",
      track: "qa",
      name: "GA sign-off",
      from: "2026-05-22",
      to: "2026-05-22",
      gate: true,
      owner: "Sam",
    },
  ],
};

export const toGanttChartData = (res: SprintScheduleResponse): GanttChartData => ({
  groups: res.tracks.map((t) => ({ id: t.key, label: t.name, subtitle: t.desc })),
  tasks: res.items.map((item) => ({
    id: item.uid,
    groupId: item.track,
    title: item.name,
    start: new Date(`${item.from}T00:00:00`),
    end: new Date(`${item.to}T00:00:00`),
    progress: item.percent,
    milestone: item.gate,
    assignee: item.owner,
    tone: item.gate ? "warning" : item.percent === 100 ? "success" : "signal",
  })),
});

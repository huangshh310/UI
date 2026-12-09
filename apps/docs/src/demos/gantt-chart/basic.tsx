"use client";

import { GanttChart, type GanttGroup, type GanttTask } from "@matt-ui/ui";

const GROUPS: GanttGroup[] = [
  { id: "craft", label: "器物烧造", subtitle: "泥料、素坯与还原釉烧" },
  { id: "curation", label: "策展与布景", subtitle: "展台制作、灯光与画册" },
];

const TASKS: GanttTask[] = [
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

export default function GanttChartBasicDemo() {
  return (
    <div className="w-full max-w-5xl">
      <GanttChart
        heading="秋展器物筹备时间轴"
        groups={GROUPS}
        tasks={TASKS}
        today={new Date(2026, 4, 14)}
      />
    </div>
  );
}

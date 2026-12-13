import { AgentRoadmap, type RoadmapLane } from "@matt-ui/ui";

const lanes: RoadmapLane[] = [
  {
    id: "prepare",
    name: "准备发布候选版本",
    agent: { id: "release", name: "发布助手" },
    start: "2026-06-01",
    target: "2026-06-06",
    progress: 1,
  },
  {
    id: "verify",
    name: "跨浏览器回归测试",
    agent: { id: "verify", name: "测试助手", color: "var(--ui-success)" },
    start: "2026-06-08",
    target: "2026-06-16",
    projected: "2026-06-18",
    progress: 0.45,
    working: true,
    after: "prepare",
    milestones: [
      { date: "2026-06-10", label: "桌面端通过" },
      { date: "2026-06-15", label: "移动端验收" },
    ],
    status: "正在运行移动端用例",
  },
  {
    id: "publish",
    name: "分批上线",
    agent: { id: "release", name: "发布助手" },
    start: "2026-06-20",
    target: "2026-06-24",
    progress: 0,
    after: "verify",
  },
];

export function AgentRoadmapDays() {
  return (
    <AgentRoadmap
      className="mx-auto max-w-[804px]"
      lanes={lanes}
      title="六月发布计划"
      from="2026-06-01"
      to="2026-06-26"
      today="2026-06-12"
    />
  );
}

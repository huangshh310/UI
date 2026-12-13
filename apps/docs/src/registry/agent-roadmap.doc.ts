import { AgentRoadmapBasic } from "@/demos/agent-roadmap/basic";
import { AgentRoadmapDays } from "@/demos/agent-roadmap/days";
import type { ComponentDoc } from "./registry.types";

export const AGENT_ROADMAP_DOC: ComponentDoc = {
  slug: "agent-roadmap",
  name: "AgentRoadmap",
  description: "智能体任务路线图，按日或周查看进度、里程碑和前置依赖。粉色虚线标出预计延期的区间。",
  category: "ai",
  registryName: "agent-roadmap",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `import { AgentRoadmap, type RoadmapLane } from "@/components/ui/agent-roadmap";

const lanes: RoadmapLane[] = [
  { id: "docs", name: "更新开发文档", agent: { id: "writer", name: "文档助手" },
    start: "2026-06-01", target: "2026-06-12", projected: "2026-06-14", progress: 0.6, working: true },
  { id: "review", name: "校对译文", agent: { id: "editor", name: "校对助手" },
    start: "2026-06-16", target: "2026-06-22", progress: 0, after: "docs" },
];

export function Demo() {
  return <AgentRoadmap lanes={lanes} today="2026-06-09" />;
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "跨月排期与前置依赖",
      description:
        "横向滚动查看排期。点击仓库迁移任务查看每周进度，或打开安全审查任务批准依赖升级。",
      file: "agent-roadmap/basic.tsx",
      Demo: AgentRoadmapBasic,
    },
    {
      slug: "days",
      name: "按日查看发布计划",
      description: "八周以内按日显示。实心菱形表示进度已到达的里程碑，空心菱形表示后续节点。",
      file: "agent-roadmap/days.tsx",
      Demo: AgentRoadmapDays,
      directory: false,
    },
  ],
  api: [
    {
      name: "lanes",
      type: "readonly RoadmapLane[]",
      defaultValue: "必填",
      description:
        "每项包含唯一 id、名称 name、智能体 agent、开始日期 start、目标日期 target 和进度 progress（0 到 1）。数组顺序决定行序。",
    },
    {
      name: "agent / icon",
      type: "{ id, name, color? } / ReactNode",
      defaultValue: "无",
      description: "智能体标记由 id 决定，color 指定颜色。icon 显示在任务名前。",
    },
    {
      name: "projected / health",
      type: "string / RoadmapHealth",
      defaultValue: "自动推导",
      description:
        "预计日期晚于目标时显示延期区间。状态可指定为 on-track、at-risk、off-track、waiting 或 done。",
    },
    {
      name: "progressLabel / status / working",
      type: "string / string / boolean",
      defaultValue: "无",
      description: "补充进度、当前工作说明和运行中的动态高亮。",
    },
    {
      name: "history",
      type: "readonly number[]",
      defaultValue: "无",
      description: "每周末的累计进度，至少两项时在详情中显示趋势和预计完成点。",
    },
    {
      name: "after / milestones",
      type: "string | string[] / { date, label }[]",
      defaultValue: "无",
      description: "前置任务 ID 与里程碑列表。悬停菱形查看日期和说明。",
    },
    {
      name: "needs / onAction",
      type: "{ text, action } / (lane) => void",
      defaultValue: "无",
      description: "任务待办说明和按钮文案。点击按钮后由调用方更新任务。",
    },
    {
      name: "from / to / today",
      type: "string",
      defaultValue: "任务前后各一周 / 当天",
      description: "采用 YYYY-MM-DD。显示区间包含首尾两天，首次打开时定位到今天。",
    },
    {
      name: "title / onOpen",
      type: "string / (lane) => void",
      defaultValue: "路线图 / 无",
      description: "标题设为空字符串可隐藏摘要栏。点击或按键打开任务时触发 onOpen。",
    },
  ],
  accessibility: [
    "Tab 进入任务列表，上下方向键切换任务，Home 和 End 跳转到首尾。",
    "Enter 或空格切换详情，Tab 进入待办操作，Escape 关闭并返回任务。",
    "日期从左到右排列，任务名称自动识别文字方向。减少动态效果时直接呈现最终状态。",
  ],
};

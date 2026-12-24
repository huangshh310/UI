import type {
  AgentSwimlaneCardData,
  SwimlaneAgent,
  SwimlaneMenuItem,
  SwimlaneStep,
} from "@matt-ui/motion";

export const SWIMLANE_DEMO_AGENTS: readonly SwimlaneAgent[] = [
  { id: "orchestrator", name: "编排总控", color: "#0190fe" },
  { id: "frontend", name: "前端开发", color: "#8b5cf6" },
  { id: "reviewer", name: "体验审校", color: "#13b3a0" },
];

export const SWIMLANE_DEMO_STEPS: readonly SwimlaneStep[] = [
  {
    id: "plan",
    agent: "orchestrator",
    label: "规划改版任务",
    start: 0,
    end: 6,
  },
  {
    id: "build",
    agent: "frontend",
    label: "实现定价页组件",
    start: 6,
    end: 14,
    from: "plan",
  },
  {
    id: "audit",
    agent: "reviewer",
    label: "比对设计稿细节",
    start: 14,
    end: 21,
    from: "build",
  },
  {
    id: "fix",
    agent: "frontend",
    label: "修复响应断点",
    start: 21,
    end: 27,
    from: "audit",
  },
  {
    id: "deploy",
    agent: "orchestrator",
    label: "发布预览环境",
    start: 27,
    end: 33,
    from: "fix",
  },
];

export const buildSwimlaneDemoMenu = (
  onAction?: (label: string) => void,
): readonly SwimlaneMenuItem[] => [
  { id: "copy-link", label: "复制链接", onSelect: () => onAction?.("已复制任务链接") },
  { id: "duplicate", label: "复制副本", onSelect: () => onAction?.("已创建任务副本") },
  { id: "archive", label: "归档", danger: true, onSelect: () => onAction?.("已归档当前任务") },
];

export const SWIMLANE_DEMO_DATA: AgentSwimlaneCardData = {
  title: "定价页改版",
  priority: "high",
  agents: SWIMLANE_DEMO_AGENTS,
  steps: SWIMLANE_DEMO_STEPS,
  duration: 33,
  menuItems: buildSwimlaneDemoMenu(),
};

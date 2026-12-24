import type {
  AgentTaskAgent,
  AgentTaskCardData,
  AgentTaskMenuItem,
  AgentTaskSubtask,
} from "@matt-ui/motion";

export const TASK_DEMO_AGENTS: readonly AgentTaskAgent[] = [
  { id: "researcher", name: "调研助手", color: "#0190fe" },
  { id: "planner", name: "规划助手", color: "#f28a2e" },
  { id: "engineer", name: "研发助手", color: "#13b3a0" },
  { id: "auditor", name: "巡检助手", color: "#8b5cf6" },
];

export interface TaskDemoStage {
  label: string;
  runtime: string;
  progress: number;
  subtasks: readonly AgentTaskSubtask[];
}

export const TASK_DEMO_STAGES: readonly TaskDemoStage[] = [
  {
    label: "步骤 1 · 调研定价结构",
    runtime: "12 秒",
    progress: 14,
    subtasks: [
      {
        id: "research",
        label: "调研 14 份行业定价方案",
        state: "live",
        agentId: "researcher",
        activity: ["正在读取 14 份定价页结构", "汇总免费版与企业版权益差异"],
      },
      { id: "copy", label: "撰写分层方案文案", state: "todo", agentId: "planner" },
      { id: "build", label: "构建响应式定价卡片", state: "todo", agentId: "engineer" },
      { id: "a11y", label: "执行无障碍对比度巡检", state: "todo", agentId: "auditor" },
    ],
  },
  {
    label: "步骤 2 · 语调校验重试分叉",
    runtime: "48 秒",
    progress: 42,
    subtasks: [
      { id: "research", label: "调研 14 份行业定价方案", state: "done", agentId: "researcher" },
      {
        id: "copy",
        label: "撰写分层方案文案",
        state: "live",
        agentId: "planner",
        activity: ["语调偏口语，按中性规范重写", "复核年付折扣与发票说明"],
        retries: 2,
        retry: { count: 2, reason: "语调校验重试" },
      },
      { id: "build", label: "构建响应式定价卡片", state: "todo", agentId: "engineer" },
      { id: "a11y", label: "执行无障碍对比度巡检", state: "todo", agentId: "auditor" },
    ],
  },
  {
    label: "步骤 3 · 构建定价卡片",
    runtime: "1 分 26 秒",
    progress: 70,
    subtasks: [
      { id: "research", label: "调研 14 份行业定价方案", state: "done", agentId: "researcher" },
      {
        id: "copy",
        label: "撰写分层方案文案",
        state: "done",
        agentId: "planner",
        retries: 2,
        retry: { count: 2, reason: "语调校验重试" },
      },
      {
        id: "build",
        label: "构建响应式定价卡片",
        state: "live",
        agentId: "engineer",
        activity: ["编写三栏卡片断点与月付/年付切换", "对齐表格高亮边与焦点环"],
      },
      { id: "a11y", label: "执行无障碍对比度巡检", state: "todo", agentId: "auditor" },
    ],
  },
  {
    label: "步骤 4 · 无障碍巡检",
    runtime: "2 分 04 秒",
    progress: 89,
    subtasks: [
      { id: "research", label: "调研 14 份行业定价方案", state: "done", agentId: "researcher" },
      {
        id: "copy",
        label: "撰写分层方案文案",
        state: "done",
        agentId: "planner",
        retries: 2,
        retry: { count: 2, reason: "语调校验重试" },
      },
      { id: "build", label: "构建响应式定价卡片", state: "done", agentId: "engineer" },
      {
        id: "a11y",
        label: "执行无障碍对比度巡检",
        state: "live",
        agentId: "auditor",
        activity: ["核对浅色/深色对比度 ≥ 4.5:1", "验证键盘 Tab 焦点顺序"],
      },
    ],
  },
  {
    label: "全部完成 · 100%",
    runtime: "2 分 31 秒",
    progress: 100,
    subtasks: [
      { id: "research", label: "调研 14 份行业定价方案", state: "done", agentId: "researcher" },
      {
        id: "copy",
        label: "撰写分层方案文案",
        state: "done",
        agentId: "planner",
        retries: 2,
        retry: { count: 2, reason: "语调校验重试" },
      },
      { id: "build", label: "构建响应式定价卡片", state: "done", agentId: "engineer" },
      { id: "a11y", label: "执行无障碍对比度巡检", state: "done", agentId: "auditor" },
    ],
  },
];

export const buildTaskDemoMenu = (
  onAction?: (message: string) => void,
): readonly AgentTaskMenuItem[] => [
  { id: "copy-link", label: "复制任务链接", onSelect: () => onAction?.("已复制任务链接") },
  { id: "rerun", label: "重跑当前阶段", onSelect: () => onAction?.("已触发阶段重跑") },
  { id: "archive", label: "归档任务", danger: true, onSelect: () => onAction?.("已归档当前任务") },
];

export const buildTaskDemoData = (
  stageIndex: number,
  onAction?: (message: string) => void,
): AgentTaskCardData => {
  const stage = TASK_DEMO_STAGES[stageIndex % TASK_DEMO_STAGES.length]!;
  return {
    title: "定价页改版",
    priority: "urgent",
    runtime: stage.runtime,
    progress: stage.progress,
    agents: TASK_DEMO_AGENTS,
    subtasks: stage.subtasks,
    menuItems: buildTaskDemoMenu(onAction),
  };
};

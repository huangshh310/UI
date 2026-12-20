import type { ProjectMember, ProjectOption, ProjectTask } from "@matt-ui/motion";

export const PROJECT_STATUSES: ProjectOption[] = [
  { id: "on-track", label: "按计划推进", tone: "green" },
  { id: "at-risk", label: "存在风险", tone: "amber" },
  { id: "blocked", label: "已阻塞", tone: "red" },
  { id: "review", label: "待评审", tone: "blue" },
];

export const PROJECT_MEMBERS: ProjectMember[] = [
  { name: "林知夏" },
  { name: "陈景行" },
  { name: "周予安" },
  { name: "顾承泽" },
];

export const INITIAL_PROJECT_TASKS: ProjectTask[] = [
  { id: "t1", label: "完成多模型路由降级策略压测", done: true, assignee: "林知夏" },
  { id: "t2", label: "补充流式推理首字延迟监控指标", done: true, assignee: "陈景行" },
  { id: "t3", label: "核对浅色与深色主题 WCAG 对比度", done: false, assignee: "周予安" },
  { id: "t4", label: "发布 v2.4 升级说明与迁移指南", done: false, assignee: "顾承泽" },
];

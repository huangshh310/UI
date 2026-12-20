import type { ProjectCardData, ProjectMember, ProjectOption, ProjectTask } from "@matt-ui/motion";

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

export const SAMPLE_PROJECT_DATA: ProjectCardData = {
  title: "Agent 推理控制台 v2.4",
  tasks: INITIAL_PROJECT_TASKS,
  status: "on-track",
  due: "2026-12-28",
  members: PROJECT_MEMBERS,
};

export interface IssueTrackerProject {
  projectName: string;
  health: string;
  deadlineIso: string;
  contributors: string[];
  checklist: { key: string; title: string; completed: boolean; owner: string }[];
}

export const ISSUE_TRACKER_PROJECT: IssueTrackerProject = {
  projectName: "Design Token Sync v3",
  health: "review",
  deadlineIso: "2027-01-15T00:00:00Z",
  contributors: ["Mia", "Liam", "Noah"],
  checklist: [
    { key: "c1", title: "Audit dark theme contrast", completed: true, owner: "Mia" },
    { key: "c2", title: "Publish CSS custom properties", completed: true, owner: "Liam" },
    { key: "c3", title: "Migrate consumer fixture tests", completed: false, owner: "Noah" },
  ],
};

export function toProjectCardData(src: IssueTrackerProject): ProjectCardData {
  return {
    title: src.projectName,
    status: src.health,
    due: src.deadlineIso,
    members: src.contributors.map((name) => ({ name })),
    tasks: src.checklist.map((item) => ({
      id: item.key,
      label: item.title,
      done: item.completed,
      assignee: item.owner,
    })),
  };
}

/**
 * ProgressTracker 示例数据。正式组件不内置任何清单数据，这里的数据只服务于展示站示例。
 */
import type { ProgressTrackerItem } from "@matt-ui/ui";

export const ONBOARDING_STEPS: ProgressTrackerItem[] = [
  { id: "tools", label: "连接你的工具", hint: "2 min", done: true },
  { id: "notify", label: "开启通知", hint: "1 min", done: true },
  { id: "blockers", label: "查看本周阻塞项", hint: "3 min" },
  { id: "priorities", label: "让智能体总结优先级", hint: "2 min" },
  { id: "project", label: "创建第一个项目", hint: "4 min" },
];

/** 账户中心接口返回的原始结构，字段命名由后端决定，用于 adapter 示例 */
export interface SetupChecklistResponse {
  checklist: {
    task_key: string;
    title: string;
    detail?: string;
    eta_minutes: number;
    state: "todo" | "done";
  }[];
}

export const SETUP_CHECKLIST_RESPONSE: SetupChecklistResponse = {
  checklist: [
    { task_key: "profile", title: "Complete your profile", eta_minutes: 1, state: "done" },
    {
      task_key: "repo",
      title: "Connect a repository",
      detail: "GitHub, GitLab or Bitbucket.",
      eta_minutes: 3,
      state: "todo",
    },
    { task_key: "invite", title: "Invite a teammate", eta_minutes: 1, state: "todo" },
  ],
};

export const toProgressTracker = (res: SetupChecklistResponse): ProgressTrackerItem[] =>
  res.checklist.map((task) => ({
    id: task.task_key,
    label: task.title,
    description: task.detail,
    hint: `${task.eta_minutes} min`,
    done: task.state === "done",
  }));

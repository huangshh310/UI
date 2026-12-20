/**
 * SetupGuide 示例数据。正式组件不内置任何任务数据，这里的数据只服务于展示站示例。
 */
import type { SetupGroup } from "@matt-ui/motion";

export const SETUP_GROUPS: SetupGroup[] = [
  {
    id: "workspace",
    title: "连接工作区",
    tasks: [
      { id: "connect-repo", label: "绑定 Git 代码仓库与默认分支", done: true },
      { id: "set-env", label: "配置模型 API 密钥与速率限额", done: true },
    ],
  },
  {
    id: "agent",
    title: "配置智能体策略",
    tasks: [
      { id: "select-model", label: "指定主推理模型与回退链路", done: false },
      { id: "enable-guard", label: "启用工具调用审批与敏感路径保护", done: false },
    ],
  },
  {
    id: "launch",
    title: "验证并上线",
    tasks: [
      { id: "run-eval", label: "运行回归评估集并核对准确率", done: false },
      { id: "invite-team", label: "邀请协作成员加入项目空间", done: false },
    ],
  },
];

/** 引导服务的原始响应结构：字段命名由后端决定，经 adapter 转换为 SetupGroup[] */
export interface OnboardingResponse {
  checklist: {
    stage_key: string;
    stage_name: string;
    steps: { step_key: string; text: string; completed_at: string | null }[];
  }[];
}

export const ONBOARDING_RESPONSE: OnboardingResponse = {
  checklist: [
    {
      stage_key: "connect",
      stage_name: "Connect workspace",
      steps: [
        { step_key: "repo", text: "Link a Git repository", completed_at: "2026-12-18T09:12:00Z" },
        { step_key: "keys", text: "Add model API keys", completed_at: null },
      ],
    },
    {
      stage_key: "ship",
      stage_name: "Ship first agent",
      steps: [
        { step_key: "eval", text: "Run the regression suite", completed_at: null },
        { step_key: "deploy", text: "Deploy to production", completed_at: null },
      ],
    },
  ],
};

export const toSetupGroups = (res: OnboardingResponse): SetupGroup[] =>
  res.checklist.map((stage) => ({
    id: stage.stage_key,
    title: stage.stage_name,
    tasks: stage.steps.map((step) => ({
      id: step.step_key,
      label: step.text,
      done: step.completed_at !== null,
    })),
  }));

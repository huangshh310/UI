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

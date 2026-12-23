import type { OnboardingScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const ONBOARDING_SAMPLE_DATA: OnboardingScreenData = {
  title: "初始化 AI 工作区",
  subtitle: "按顺序完成工作区基础配置、工具连接、成员邀请与首位智能体创建。",
  steps: [
    { id: "workspace", title: "工作区基础配置", description: "设置团队名称、标识域与规模" },
    { id: "tools", title: "连接工作工具", description: "授权文档库、工单台与代码仓" },
    { id: "members", title: "邀请团队成员", description: "发送邮箱邀请并分配权限角色" },
    { id: "agent", title: "创建首位智能体", description: "配置名称、职责与执行规范" },
  ],
  workspace: {
    name: "星衡产品与研发中心",
    teamSize: "11-50",
    domain: "xingheng-core",
  },
  tools: [
    {
      id: "tool-kb",
      name: "团队知识库",
      category: "知识",
      description: "自动同步产品规格、发布说明与内部 FAQ 文档。",
      monogram: "KB",
      enabled: true,
      recommended: true,
    },
    {
      id: "tool-repo",
      name: "代码托管仓库",
      category: "工程",
      description: "读取变更记录、合并请求摘要与发布流水线状态。",
      monogram: "CR",
      enabled: true,
      recommended: true,
    },
    {
      id: "tool-desk",
      name: "客户工单台",
      category: "支持",
      description: "接收高优先级工单并自动草拟排查回复。",
      monogram: "TD",
      enabled: false,
    },
    {
      id: "tool-cal",
      name: "团队日程中心",
      category: "协作",
      description: "同步评审会议安排与会后行动项追踪。",
      monogram: "CL",
      enabled: false,
    },
  ],
  members: [
    { id: "member-1", email: "lin@nova.example", role: "管理员", status: "sent" },
    { id: "member-2", email: "zhou@nova.example", role: "成员", status: "sent" },
  ],
  agent: {
    name: "星衡客户支持助手",
    role: "客户支持专员",
    instructions: "优先引用已索引的官方文档与版本变更记录，无法确认时提示转交人工工程师。",
  },
};

export interface RawWorkspaceSetupPayload {
  heading: string;
  orgTitle: string;
  sizeTier: string;
  integrations: { key: string; label: string; summary: string; active: boolean }[];
  collaborators: { uid: string; mail: string; access: string }[];
  starterBot: { title: string; mission: string };
}

export const RAW_WORKSPACE_SETUP_PAYLOAD: RawWorkspaceSetupPayload = {
  heading: "云帆协作空间快速启动",
  orgTitle: "云帆数据工程团队",
  sizeTier: "51-200",
  integrations: [
    { key: "int-wiki", label: "内部百科", summary: "索引架构评审与值班手册", active: true },
    { key: "int-ci", label: "构建监控", summary: "追踪每日构建与告警记录", active: false },
  ],
  collaborators: [{ uid: "u-1", mail: "shen@cloudsail.example", access: "管理员" }],
  starterBot: { title: "云帆值班助手", mission: "流程自动化助手" },
};

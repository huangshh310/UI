/**
 * SettingsGeneralScreen 展示站示例共用数据。
 */
import type { SettingsGeneralScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const SETTINGS_GENERAL_SAMPLE_DATA: SettingsGeneralScreenData = {
  title: "工作区通用设置",
  subtitle: "维护工作区图标字标、名称、专属访问地址、AI 助手企业背景上下文与删除工作区保护。",
  settingsNavTitle: "系统设置",
  activeSettingsSection: "general",
  settingsSections: [
    { id: "general", label: "工作区通用", group: "工作区" },
    { id: "members", label: "成员与权限", group: "工作区", badge: "12" },
    { id: "billing", label: "账单与订阅", group: "工作区", badge: "Pro" },
    { id: "profile", label: "个人资料", group: "个人设置" },
    { id: "preferences", label: "偏好设置", group: "个人设置" },
    { id: "notifications", label: "通知设置", group: "个人设置" },
    { id: "privacy", label: "隐私与数据", group: "安全" },
  ],
  workspace: {
    monogram: "NS",
    name: "Nova Studio",
    slug: "nova-studio",
    urlPrefix: "https://app.nova.example/",
  },
  assistantContext: {
    summary:
      "Nova Studio 是面向中大型研发团队的设计系统与组件平台组织。所有方案输出请优先使用简体中文、标准工程术语与可执行核对清单，避免营销化表述，涉及前端样式须遵循语义化 Design Token 与 WCAG AA 对比度标准。",
    guidelines:
      "该说明将自动注入本工作区全部新会话的系统背景上下文，不影响成员各自的个人上下文配置。",
    maxLength: 2000,
    updatedAt: "2026-12-20 14:30",
  },
  dangerZone: {
    description: "删除工作区属于不可逆高危操作，执行后关联资产与活跃订阅将立即终止且无法找回。",
    consequences: [
      "永久删除全部共享文件夹、知识库索引与历史会话记录",
      "撤销工作区下所有外部连接器凭证与自动化 Webhook",
      "移除全部 12 位协作成员的访问权限并停止当前计费周期续费",
    ],
  },
};

export interface RawWorkspaceGeneralPayload {
  title: string;
  nav: { key: string; label: string; group: string }[];
  org: { code: string; displayName: string; path: string; host: string };
  orgPrompt: string;
  lastEdited: string;
}

export const RAW_WORKSPACE_GENERAL_PAYLOAD: RawWorkspaceGeneralPayload = {
  title: "组织空间基础配置",
  nav: [
    { key: "general", label: "基础信息", group: "组织" },
    { key: "billing", label: "订阅计费", group: "组织" },
    { key: "profile", label: "个人账户", group: "个人" },
  ],
  org: {
    code: "AO",
    displayName: "Atlas Ops",
    path: "atlas-ops",
    host: "https://console.atlas.example/",
  },
  orgPrompt:
    "Atlas Ops 负责多区域基础设施运维与变更治理。回复需标注影响面、回滚步骤与可观测性指标。",
  lastEdited: "昨天 19:15",
};

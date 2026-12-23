/**
 * 整页应用屏幕模板分组清单（零组件依赖，供客户端模板目录安全导入）。
 */
export type TemplateGroupId =
  | "all"
  | "shells"
  | "ai-chat"
  | "workspace"
  | "agent-ops"
  | "analytics"
  | "onboarding"
  | "settings"
  | "classic";

export interface TemplateGroupMeta {
  id: TemplateGroupId;
  label: string;
}

export interface TemplateDomainGroupMeta {
  id: Exclude<TemplateGroupId, "all">;
  label: string;
}

export const TEMPLATE_DOMAIN_GROUPS: readonly TemplateDomainGroupMeta[] = [
  { id: "shells", label: "应用外壳" },
  { id: "ai-chat", label: "AI 对话" },
  { id: "workspace", label: "工作区与工具" },
  { id: "agent-ops", label: "智能体运维" },
  { id: "analytics", label: "搜索与评测" },
  { id: "onboarding", label: "初始化引导" },
  { id: "settings", label: "系统设置" },
  { id: "classic", label: "基础骨架" },
];

export const TEMPLATE_GROUPS: readonly TemplateGroupMeta[] = [
  { id: "all", label: "全部" },
  ...TEMPLATE_DOMAIN_GROUPS,
];

export const TEMPLATE_GROUP_SLUGS: Record<Exclude<TemplateGroupId, "all">, readonly string[]> = {
  shells: ["app-shell-flat", "app-shell-floating", "app-shell-inset", "app-shell-island"],
  "ai-chat": [
    "assistant-home-screen",
    "assistant-overview-screen",
    "agent-chat-screen",
    "agent-chat-rail-screen",
    "agent-chat-progress-screen",
    "agent-run-screen",
    "ai-chat-revenue-screen",
    "ai-chat-spend-screen",
    "ai-chat-agents-screen",
    "ai-chat-workflow-screen",
    "ai-chat-connection-screen",
  ],
  workspace: [
    "folders-overview-screen",
    "folder-detail-screen",
    "integrations-screen",
    "crm-screen",
    "kanban-board-screen",
    "workflow-builder-screen",
    "schedule-screen",
    "accounts-database-screen",
    "mail-inbox-screen",
  ],
  "agent-ops": [
    "agent-orchestration-screen",
    "agent-thread-screen",
    "agent-tool-calls-screen",
    "agent-inbox-screen",
    "agents-roadmap-screen",
    "agent-executions-screen",
    "agent-inbox-board-screen",
    "agent-step-inspector-screen",
    "agent-guardrails-screen",
    "agent-analytics-screen",
    "agent-workload-screen",
    "agent-investigation-screen",
    "agent-releases-screen",
    "agent-handoffs-screen",
    "agents-directory-screen",
    "agent-hq-screen",
    "agent-run-detail-screen",
    "agent-tasks-screen",
    "agent-memory-screen",
    "agent-permissions-screen",
    "agent-usage-screen",
    "agent-activity-screen",
    "agent-schedules-screen",
    "agent-skills-screen",
  ],
  analytics: ["prompt-explorer-screen", "brand-regions-screen", "analytics-screen", "evals-screen"],
  onboarding: [
    "onboarding-screen",
    "onboarding-website-screen",
    "onboarding-brand-screen",
    "onboarding-tone-screen",
    "onboarding-ready-screen",
  ],
  settings: [
    "settings-preferences-screen",
    "settings-notifications-screen",
    "settings-privacy-screen",
    "settings-billing-screen",
    "settings-general-screen",
    "settings-profile-screen",
    "settings-teams-screen",
    "settings-models-screen",
    "settings-security-screen",
  ],
  classic: [
    "dashboard-shell-block",
    "ai-workspace-block",
    "ai-agent-cockpit-block",
    "file-manager-block",
    "onboarding-wizard-block",
    "auth-block",
  ],
};

export const ALL_SCREEN_TEMPLATE_SLUGS: readonly string[] = [
  ...TEMPLATE_GROUP_SLUGS.shells,
  ...TEMPLATE_GROUP_SLUGS["ai-chat"],
  ...TEMPLATE_GROUP_SLUGS.workspace,
  ...TEMPLATE_GROUP_SLUGS["agent-ops"],
  ...TEMPLATE_GROUP_SLUGS.analytics,
  ...TEMPLATE_GROUP_SLUGS.onboarding,
  ...TEMPLATE_GROUP_SLUGS.settings,
];

export const templateGroupOf = (slug: string): Exclude<TemplateGroupId, "all"> => {
  for (const [group, slugs] of Object.entries(TEMPLATE_GROUP_SLUGS)) {
    if (slugs.includes(slug)) return group as Exclude<TemplateGroupId, "all">;
  }
  return "classic";
};

export const templateGroupLabel = (slug: string): string => {
  const id = templateGroupOf(slug);
  return TEMPLATE_DOMAIN_GROUPS.find((group) => group.id === id)?.label ?? "基础骨架";
};

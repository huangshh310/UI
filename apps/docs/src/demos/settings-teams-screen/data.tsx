/**
 * SettingsTeamsScreen 展示站示例共用数据。
 */
import type { SettingsTeamsScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const SETTINGS_TEAMS_SAMPLE_DATA: SettingsTeamsScreenData = {
  title: "成员与团队设置",
  subtitle: "统一管理工作区席位配额、成员角色权限、批量成员处置以及部门团队分组。",
  settingsNavTitle: "系统设置",
  activeSettingsSection: "teams",
  settingsSections: [
    { id: "preferences", label: "偏好设置", group: "个人设置" },
    { id: "notifications", label: "通知设置", group: "个人设置" },
    { id: "privacy", label: "隐私与数据", group: "个人设置" },
    { id: "billing", label: "账单与配额", group: "工作区" },
    { id: "teams", label: "成员与团队", group: "工作区", badge: "18" },
    { id: "models", label: "模型配置", group: "工作区" },
    { id: "security", label: "安全与访问", group: "安全" },
  ],
  seatSummary: {
    used: 18,
    total: 25,
    pendingInvites: 2,
    planName: "企业版",
    renewDate: "2026-07-01",
  },
  members: [
    {
      id: "tm-1",
      name: "陈思远",
      email: "siyuan@nova-corp.example",
      role: "owner",
      plan: "企业版",
      usageLabel: "16,420 次调用",
      usagePercent: 78,
      status: "active",
    },
    {
      id: "tm-2",
      name: "林知秋",
      email: "zhiqiu@nova-corp.example",
      role: "admin",
      plan: "企业版",
      usageLabel: "11,280 次调用",
      usagePercent: 56,
      status: "active",
    },
    {
      id: "tm-3",
      name: "周明轩",
      email: "mingxuan@nova-corp.example",
      role: "member",
      plan: "企业版",
      usageLabel: "18,910 次调用",
      usagePercent: 92,
      status: "active",
    },
    {
      id: "tm-4",
      name: "许安宁",
      email: "anning@nova-corp.example",
      role: "viewer",
      plan: "企业版",
      usageLabel: "0 次调用",
      usagePercent: 0,
      status: "invited",
    },
  ],
  teams: [
    {
      id: "team-platform",
      name: "平台架构组",
      description: "负责推理网关调度、多端工作台与高可用基础设施研发。",
      memberCount: 9,
      leadName: "陈思远",
      monthlyQuotaLabel: "60 万次/月",
      tag: "核心",
    },
    {
      id: "team-design",
      name: "设计系统组",
      description: "维护多主题语义令牌、组件规范与无障碍验收基线。",
      memberCount: 5,
      leadName: "林知秋",
      monthlyQuotaLabel: "20 万次/月",
    },
    {
      id: "team-data",
      name: "数据运营组",
      description: "负责评测基准汇总、指标看板建模与业务洞察报告。",
      memberCount: 4,
      leadName: "周明轩",
      monthlyQuotaLabel: "25 万次/月",
    },
  ],
};

export interface RawWorkspaceOrgDirectory {
  pageName: string;
  seatsOccupied: number;
  seatsCapacity: number;
  planTitle: string;
  users: {
    uid: string;
    displayName: string;
    workEmail: string;
    permission: string;
    tierName: string;
    monthlyCalls: string;
  }[];
  groups: {
    gid: string;
    title: string;
    summary: string;
    headcount: number;
  }[];
}

export const RAW_WORKSPACE_ORG_DIRECTORY: RawWorkspaceOrgDirectory = {
  pageName: "组织席位与成员目录",
  seatsOccupied: 8,
  seatsCapacity: 15,
  planTitle: "成长版",
  users: [
    {
      uid: "u-101",
      displayName: "顾清河",
      workEmail: "qinghe@atlas-org.example",
      permission: "owner",
      tierName: "成长版",
      monthlyCalls: "8,320 次调用",
    },
    {
      uid: "u-102",
      displayName: "苏漫云",
      workEmail: "manyun@atlas-org.example",
      permission: "member",
      tierName: "成长版",
      monthlyCalls: "4,760 次调用",
    },
  ],
  groups: [
    {
      gid: "g-core",
      title: "研发交付组",
      summary: "承担工作流编排与组件集成交付任务。",
      headcount: 6,
    },
  ],
};

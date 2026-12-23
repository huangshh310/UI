/**
 * SettingsProfileScreen 展示站示例共用数据。
 */
import type { SettingsProfileScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const SETTINGS_PROFILE_SAMPLE_DATA: SettingsProfileScreenData = {
  title: "个人资料设置",
  subtitle: "管理个人头像与基础资料、时区与时间格式、面向助手的个人背景说明及登录密码安全。",
  settingsNavTitle: "系统设置",
  activeSettingsSection: "profile",
  settingsSections: [
    { id: "profile", label: "个人资料", group: "个人设置" },
    { id: "preferences", label: "偏好设置", group: "个人设置" },
    { id: "notifications", label: "通知设置", group: "个人设置" },
    { id: "privacy", label: "隐私与数据", group: "安全" },
    { id: "general", label: "工作区通用", group: "工作区" },
    { id: "billing", label: "账单与订阅", group: "工作区", badge: "Pro" },
  ],
  profile: {
    avatarInitials: "LC",
    fullName: "林澈",
    roleTitle: "前端架构师",
    email: "lin@nova.example",
    emailVerified: true,
  },
  timePreferences: {
    timezone: "Asia/Shanghai",
    timeFormat: "24h",
    weekStart: "monday",
  },
  timezoneOptions: [
    { value: "Asia/Shanghai", label: "中国标准时间 · 上海", offset: "UTC+08:00" },
    { value: "Asia/Singapore", label: "新加坡标准时间 · 新加坡", offset: "UTC+08:00" },
    { value: "Asia/Tokyo", label: "日本标准时间 · 东京", offset: "UTC+09:00" },
    { value: "Europe/London", label: "格林威治标准时间 · 伦敦", offset: "UTC+00:00" },
    { value: "America/Los_Angeles", label: "太平洋时间 · 洛杉矶", offset: "UTC-08:00" },
  ],
  personalContext: {
    summary:
      "负责多框架组件平台与设计 Token 架构评审，日常关注 TypeScript 类型收敛、无障碍键盘可达性与打包体积控制。回答时请优先给出根因、改动边界与验证命令。",
    guidelines: "仅应用于你的个人会话上下文，不会对工作区其他成员生效。",
    maxLength: 1500,
    updatedAt: "2026-12-20 09:40",
  },
  passwordPolicy: {
    minLength: 8,
    lastChangedAt: "45 天前",
  },
};

export interface RawAccountProfilePayload {
  pageTitle: string;
  nav: { key: string; name: string; category: string }[];
  user: { badge: string; name: string; job: string; mail: string; verified: boolean };
  clock: { tz: string; hour24: boolean; startSunday: boolean };
  bioForAssistant: string;
  passwordMinLen: number;
}

export const RAW_ACCOUNT_PROFILE_PAYLOAD: RawAccountProfilePayload = {
  pageTitle: "个人账户与偏好档案",
  nav: [
    { key: "profile", name: "基本信息", category: "个人" },
    { key: "security", name: "安全凭证", category: "安全" },
  ],
  user: {
    badge: "ZY",
    name: "周砚",
    job: "平台研发负责人",
    mail: "zhou@atlas.example",
    verified: true,
  },
  clock: {
    tz: "Asia/Shanghai",
    hour24: true,
    startSunday: false,
  },
  bioForAssistant: "主攻自动化发布流水线与可靠性工程，偏好结构化表格与明确风险边界说明。",
  passwordMinLen: 10,
};

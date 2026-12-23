/**
 * SettingsPrivacyScreen 展示站示例共用数据。
 */
import type { SettingsPrivacyScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const SETTINGS_PRIVACY_SAMPLE_DATA: SettingsPrivacyScreenData = {
  title: "隐私与数据控制",
  subtitle: "管理使用统计、对话训练授权、活跃登录会话、公开分享链接与历史数据导出清除。",
  settingsNavTitle: "系统设置",
  activeSettingsSection: "privacy",
  settingsSections: [
    { id: "preferences", label: "偏好设置", group: "个人设置" },
    { id: "notifications", label: "通知设置", group: "个人设置" },
    { id: "privacy", label: "隐私与数据", group: "个人设置", badge: "3" },
    { id: "workspace", label: "工作区通用", group: "工作区" },
    { id: "members", label: "成员与角色", group: "工作区", badge: "12" },
    { id: "billing", label: "账单与配额", group: "工作区" },
  ],
  preferences: [
    {
      id: "usage-analytics",
      title: "匿名使用统计与性能诊断",
      description: "仅采集功能触发频次与响应延迟，帮助定位界面卡顿与异常报错。",
      enabled: true,
      impactNote: "不包含任何提示词、附件与回复正文",
      policyHref: "https://docs.nova.example/privacy/analytics",
    },
    {
      id: "conversation-training",
      title: "允许历史对话参与模型训练",
      description: "关闭后，你的所有对话内容与代码片段仅用于当前会话渲染，不进入训练语料。",
      enabled: false,
      impactNote: "变更将在 15 分钟内同步至全部设备",
      policyHref: "https://docs.nova.example/privacy/training",
    },
    {
      id: "crash-dumps",
      title: "脱敏错误堆栈自动上报",
      description: "出现渲染或连接异常时上传去标识化诊断堆栈，加快问题修复。",
      enabled: true,
    },
  ],
  sessions: [
    {
      id: "sess-workstation",
      device: "研发工作站 · 桌面客户端",
      platform: "桌面应用 v2.8",
      deviceKind: "desktop",
      location: "中国 · 上海",
      ipAddress: "198.51.100.12",
      lastActiveAt: "刚刚",
      current: true,
    },
    {
      id: "sess-mobile",
      device: "随身移动终端",
      platform: "移动客户端 v2.7",
      deviceKind: "mobile",
      location: "中国 · 杭州",
      ipAddress: "198.51.100.84",
      lastActiveAt: "3 小时前",
    },
    {
      id: "sess-browser",
      device: "会议室演示浏览器",
      platform: "网页端会话",
      deviceKind: "web",
      location: "中国 · 北京",
      ipAddress: "203.0.113.45",
      lastActiveAt: "2 天前",
    },
  ],
  sharedChats: [
    {
      id: "share-roadmap",
      title: "Q4 组件平台路线图与架构评审",
      shareUrl: "https://share.nova.example/threads/q4-roadmap",
      sharedAt: "2026-12-18",
      viewCount: 64,
      expiresAt: "30 天后过期",
    },
    {
      id: "share-audit",
      title: "无障碍对比度自查清单整理",
      shareUrl: "https://share.nova.example/threads/a11y-audit",
      sharedAt: "2026-12-12",
      viewCount: 19,
      expiresAt: "长期有效",
    },
  ],
  dangerZone: {
    exportDescription: "生成包含全部历史对话、附件索引与系统指令的加密归档包并发送下载通知。",
    lastExportAt: "上次导出于 2026-12-01",
    deleteDescription: "永久清除当前账户下的全部历史对话并自动吊销关联公开分享链接。",
    confirmPhrase: "DELETE ALL",
    totalChatsCount: 246,
  },
};

export interface RawPrivacyAuditPayload {
  title: string;
  nav: { key: string; label: string; section: string }[];
  toggles: { key: string; name: string; note: string; granted: boolean }[];
  activeLogins: {
    id: string;
    clientName: string;
    city: string;
    seenAt: string;
    isSelf?: boolean;
  }[];
  publicLinks: { id: string; subject: string; href: string; created: string; hits: number }[];
  chatTotal: number;
}

export const RAW_PRIVACY_AUDIT_PAYLOAD: RawPrivacyAuditPayload = {
  title: "合规与个人数据治理",
  nav: [
    { key: "pref", label: "偏好设置", section: "个人" },
    { key: "notify", label: "通知策略", section: "个人" },
    { key: "privacy", label: "数据与隐私", section: "安全" },
  ],
  toggles: [
    {
      key: "telemetry",
      name: "脱敏诊断遥测",
      note: "仅上报响应延迟与客户端版本信息。",
      granted: true,
    },
    {
      key: "training",
      name: "对话样本训练授权",
      note: "企业合规默认关闭，不留作训练样本。",
      granted: false,
    },
  ],
  activeLogins: [
    { id: "l1", clientName: "主工作台浏览器", city: "深圳", seenAt: "当前活跃", isSelf: true },
    { id: "l2", clientName: "差旅便携设备", city: "成都", seenAt: "昨天" },
  ],
  publicLinks: [
    {
      id: "p1",
      subject: "接口契约评审纪要",
      href: "https://share.atlas.example/doc/api-review",
      created: "3 天前",
      hits: 14,
    },
  ],
  chatTotal: 89,
};

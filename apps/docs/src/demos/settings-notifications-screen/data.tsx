/**
 * SettingsNotificationsScreen 展示站示例共用数据。
 */
import type {
  SettingsNotificationChannel,
  SettingsNotificationsScreenData,
} from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const SETTINGS_NOTIFICATIONS_SAMPLE_DATA: SettingsNotificationsScreenData = {
  title: "通知设置",
  subtitle: "按事件优先级精细配置每日摘要、投递渠道矩阵与夜间免打扰静默窗口。",
  settingsNavTitle: "系统设置",
  activeSettingsSection: "notifications",
  settingsSections: [
    { id: "preferences", label: "偏好设置", group: "个人设置" },
    { id: "notifications", label: "通知设置", group: "个人设置", badge: "5" },
    { id: "privacy", label: "隐私与数据", group: "个人设置" },
    { id: "workspace", label: "工作区通用", group: "工作区" },
    { id: "members", label: "成员与角色", group: "工作区", badge: "12" },
    { id: "billing", label: "账单与配额", group: "工作区" },
  ],
  digest: {
    enabled: true,
    sendTime: "09:00",
    timezone: "Asia/Shanghai (UTC+8)",
  },
  digestTimeOptions: ["07:00", "08:00", "09:00", "12:00", "18:00", "21:00"],
  categories: [
    {
      id: "mentions",
      title: "评论与 @提及",
      description: "协作者在共享文件夹、评审纪要或对话批注中提及你时触发。",
      channel: "both",
      helpHref: "https://docs.nova.example/notifications/mentions",
    },
    {
      id: "agent-runs",
      title: "后台代理任务完成",
      description: "长耗时检索、报告汇总或代码检查流程运行结束后的结果通知。",
      channel: "mobile",
    },
    {
      id: "approvals",
      title: "待你审批的变更请求",
      description: "成员提交外部连接器授权、共享权限升级或发布确认申请时触发。",
      channel: "both",
      critical: true,
    },
    {
      id: "workspace-updates",
      title: "工作区公告与配额预警",
      description: "月度用量达到 80% 阈值、成员加入或系统维护窗口公告。",
      channel: "email",
    },
    {
      id: "product-changelog",
      title: "功能更新与使用技巧",
      description: "版本迭代摘要、新模板上线与季度功能回顾。",
      channel: "inbox",
    },
  ],
  quietHours: {
    enabled: true,
    startTime: "22:00",
    endTime: "08:00",
    allowUrgent: true,
  },
};

export interface RawNotificationPolicy {
  pageTitle: string;
  menus: { key: string; label: string; group: string }[];
  dailySummary: { on: boolean; hour: string; tz: string };
  eventChannels: { key: string; name: string; desc: string; route: SettingsNotificationChannel }[];
  dnd: { on: boolean; from: string; to: string; bypassUrgent: boolean };
}

export const RAW_NOTIFICATION_POLICY: RawNotificationPolicy = {
  pageTitle: "值班与消息投递策略",
  menus: [
    { key: "pref", label: "偏好设置", group: "个人" },
    { key: "notify", label: "通知策略", group: "个人" },
    { key: "privacy", label: "隐私控制", group: "安全" },
  ],
  dailySummary: { on: true, hour: "08:00", tz: "Asia/Shanghai" },
  eventChannels: [
    {
      key: "incident",
      name: "线上异常与超时告警",
      desc: "任务失败率超过阈值或连接器探活中断时立即推送。",
      route: "both",
    },
    {
      key: "review",
      name: "文档复核指派",
      desc: "团队成员指派你审阅新版本规格书或分析报表。",
      route: "email",
    },
    {
      key: "weekly",
      name: "团队周度汇总",
      desc: "每周一早上发送工作区活跃与成本统计。",
      route: "inbox",
    },
  ],
  dnd: { on: true, from: "23:00", to: "07:00", bypassUrgent: true },
};

/**
 * NotificationStack 示例数据。正式组件不内置任何通知，这里的数据只服务于展示站示例。
 */
import type { NotificationStackItem } from "@matt-ui/ui";

export const PRODUCT_NOTIFICATIONS: NotificationStackItem[] = [
  {
    id: "dark-mode",
    badge: "NEW",
    title: "深色模式上线",
    description: "所有界面现在跟随系统主题，也可以在设置中手动选择。",
    actionLabel: "试一下",
  },
  {
    id: "maintenance",
    badge: "NOTICE",
    title: "计划内维护",
    description: "本周日将进行一小时的系统维护，请提前保存工作。",
    actionLabel: "查看状态",
    tone: "warning",
  },
  {
    id: "digest",
    badge: "NEW",
    title: "每周摘要已就绪",
    description: "本周智能体完成了 12 项任务，节省约 4.5 小时。",
    actionLabel: "阅读摘要",
    tone: "success",
  },
];

/** 模拟业务后端返回的原始结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface InboxApiResponse {
  unread: {
    notice_id: string;
    kind: "release" | "incident" | "billing";
    headline: string;
    body: string;
    created_label: string;
  }[];
}

export const INBOX_API_RESPONSE: InboxApiResponse = {
  unread: [
    {
      notice_id: "inc-311",
      kind: "incident",
      headline: "Elevated API latency",
      body: "p95 latency in us-east is above 800 ms. Engineers are investigating.",
      created_label: "2 min ago",
    },
    {
      notice_id: "rel-48",
      kind: "release",
      headline: "Workspace export is live",
      body: "Export any workspace as a portable archive from Settings.",
      created_label: "1 h ago",
    },
    {
      notice_id: "bill-7",
      kind: "billing",
      headline: "Invoice ready",
      body: "Your December invoice is available for download.",
      created_label: "Yesterday",
    },
  ],
};

const KIND_TONE = { release: "success", incident: "danger", billing: "default" } as const;

export const toNotificationItems = (response: InboxApiResponse): NotificationStackItem[] =>
  response.unread.map((row) => ({
    id: row.notice_id,
    badge: row.kind.toUpperCase(),
    title: row.headline,
    description: row.body,
    time: row.created_label,
    tone: KIND_TONE[row.kind],
  }));

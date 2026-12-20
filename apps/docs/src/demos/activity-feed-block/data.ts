/**
 * ActivityFeedBlock 示例数据。正式组件不内置任何动态数据，这里的数据只服务于展示站示例。
 */
import type { ActivityFeedBlockItem } from "@matt-ui/ui";

export const WORKSPACE_ACTIVITY: ActivityFeedBlockItem[] = [
  {
    id: "a1",
    actor: "林知远",
    initials: "林",
    title: "发布了 edge-gateway v2.4.1 至东京与新加坡节点",
    detail: "构建耗时 28s，双主题 axe 巡检 0 违规。",
    time: "3 分钟前",
    category: "deploy",
    unread: true,
  },
  {
    id: "a2",
    actor: "安全策略引擎",
    initials: "安",
    title: "检测到新的 SSH 公钥已添加到 CI 发布环境",
    detail: "指纹 SHA256:9f2a…4c8e，已通过 SSO 二次校验。",
    time: "24 分钟前",
    category: "security",
    unread: true,
  },
  {
    id: "a3",
    actor: "陈屿",
    initials: "陈",
    title: "更新了 Cobalt Blue 信号色对比度审计基线",
    detail: "主色对比度维持 4.95:1，焦点环对背景 3.4:1。",
    time: "2 小时前",
    category: "team",
  },
  {
    id: "a4",
    actor: "周宁",
    initials: "周",
    title: "同步了 71 个 Registry 条目至私有分发仓",
    detail: "全量 Registry 源码安装与独立构建验证通过。",
    time: "昨天 18:40",
    category: "deploy",
  },
];

export const SECURITY_EVENTS: ActivityFeedBlockItem[] = [
  {
    id: "s1",
    actor: "身份治理中心",
    initials: "身",
    title: "完成了季度 SAML 2.0 证书轮换",
    detail: "所有子工作区已无缝切换至新证书。",
    time: "10 分钟前",
    category: "security",
    unread: true,
  },
  {
    id: "s2",
    actor: "合规巡检",
    initials: "合",
    title: "发布锁已锁定交互底座版本",
    detail: "依赖哈希校验一致，允许进入生产流水线。",
    time: "1 小时前",
    category: "deploy",
  },
];

/** 模拟业务后端返回的原始审计事件：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface AuditEventResponse {
  event_id: string;
  operator: { name: string };
  action: string;
  summary: string;
  occurred_at: string;
  scope: "release" | "iam" | "member";
  acknowledged: boolean;
}

export const AUDIT_EVENTS: AuditEventResponse[] = [
  {
    event_id: "evt_9012",
    operator: { name: "Release Bot" },
    action: "Promoted build #4821 to production",
    summary: "Canary error rate stayed under 0.1% for 15 minutes.",
    occurred_at: "2026-12-20T09:12:00Z",
    scope: "release",
    acknowledged: false,
  },
  {
    event_id: "evt_9013",
    operator: { name: "Maya Chen" },
    action: "Rotated the production signing key",
    summary: "Previous key revoked; all runners re-authenticated.",
    occurred_at: "2026-12-20T08:47:00Z",
    scope: "iam",
    acknowledged: true,
  },
];

const SCOPE_TO_CATEGORY = {
  release: "deploy",
  iam: "security",
  member: "team",
} as const;

const clock = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "UTC",
});

export const toActivityItems = (events: AuditEventResponse[]): ActivityFeedBlockItem[] =>
  events.map((event) => ({
    id: event.event_id,
    actor: event.operator.name,
    initials: event.operator.name.slice(0, 1),
    title: event.action,
    detail: event.summary,
    time: `${clock.format(new Date(event.occurred_at))} UTC`,
    category: SCOPE_TO_CATEGORY[event.scope],
    unread: !event.acknowledged,
  }));

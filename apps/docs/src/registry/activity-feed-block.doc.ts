import type { ComponentDoc } from "./registry.types";

export const ACTIVITY_FEED_BLOCK_DOC: ComponentDoc = {
  slug: "activity-feed-block",
  name: "Activity Feed Block",
  description:
    "由 Card、Tabs、Badge 与 Button 组合的分类通知中心与审计动态流区块。动态数据由使用者提供并可经 adapter 从自有接口转换，支持受控分类页签、加载 / 空 / 错误状态与已读事件回调；组件不在内部伪造已读结果。",
  category: "blocks",
  registryName: "activity-feed-block",
  createdAt: "2026-11-22",
  usage: `import {
  ActivityFeedBlock,
  type ActivityFeedBlockItem,
} from "@/components/ui/activity-feed-block";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface AuditEvent {
  id: string;
  operator: string;
  action: string;
  summary: string;
  at: string;
  scope: "release" | "iam" | "member";
  acknowledged: boolean;
}

const toActivityItems = (events: AuditEvent[]): ActivityFeedBlockItem[] =>
  events.map((event) => ({
    id: event.id,
    actor: event.operator,
    initials: event.operator.slice(0, 1),
    title: event.action,
    detail: event.summary,
    time: event.at,
    category: event.scope === "release" ? "deploy" : event.scope === "iam" ? "security" : "team",
    unread: !event.acknowledged,
  }));

export function AuditFeed({ events, isLoading, error, refetch, markRead, markAllRead }: {
  events?: AuditEvent[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  markRead: (id: string) => void;
  markAllRead: (ids: string[]) => void;
}) {
  return (
    <ActivityFeedBlock
      title="通知中心与审计动态"
      data={events}
      adapter={toActivityItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onMarkRead={(item) => markRead(item.id)}
      onMarkAllRead={(items) => markAllRead(items.map((item) => item.id))}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "时间线通知中心与已读回调",
      description:
        "以垂直时间线串联全部 / 未读 / 分类动态；单条与批量已读只触发回调，示例在回调中更新自己的数据。",
      file: "activity-feed-block/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动动态区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "activity-feed-block/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有审计事件结构",
      description:
        "data 传入后端原始审计事件，adapter 转换为 ActivityFeedBlockItem[]，同时演示 labels 覆盖为英文。",
      file: "activity-feed-block/adapter.tsx",
      directory: false,
    },
    {
      slug: "security",
      name: "紧凑列表型安全合规审计流",
      description:
        '组合 variant="list"、compact 与 defaultTab，聚焦证书轮换与依赖锁事件；未提供回调时不渲染已读按钮。',
      file: "activity-feed-block/security.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "ActivityFeedBlockItem[] | TSource",
      defaultValue: "—",
      description: "动态条目；缺省或为空数组时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => ActivityFeedBlockItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为动态条目；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有条目为 success，否则为 empty。",
    },
    { name: "error", type: "ReactNode", defaultValue: "—", description: "错误态展示的错误信息。" },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    { name: "emptyState", type: "ReactNode", defaultValue: "空态", description: "替换默认空态。" },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "labels",
      type: "Partial<ActivityFeedBlockLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖页签名、分类名、已读按钮、未读计数、空态与状态文案。",
    },
    { name: "title", type: "ReactNode", defaultValue: "—", description: "区块主标题。" },
    { name: "description", type: "ReactNode", defaultValue: "—", description: "区块副标题说明。" },
    {
      name: "variant",
      type: '"timeline" | "list"',
      defaultValue: '"timeline"',
      description: "事件流视觉排布：时间线或平铺列表。",
    },
    {
      name: "compact",
      type: "boolean",
      defaultValue: "false",
      description: "是否启用紧凑行间距。",
    },
    {
      name: "tab",
      type: '"all" | "unread" | "deploy" | "security" | "team"',
      defaultValue: "—",
      description: "受控的当前分类页签。",
    },
    {
      name: "defaultTab",
      type: '"all" | "unread" | "deploy" | "security" | "team"',
      defaultValue: '"all"',
      description: "非受控的初始分类页签。",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点类名。" },
    {
      name: "onTabChange",
      type: "(tab: ActivityFeedTab) => void",
      defaultValue: "—",
      description: "切换分类页签时触发。",
    },
    {
      name: "onMarkRead",
      type: "(item: ActivityFeedBlockItem) => void",
      defaultValue: "—",
      description: "单条标为已读时触发；未提供时不渲染单条已读按钮。",
    },
    {
      name: "onMarkAllRead",
      type: "(items: ActivityFeedBlockItem[]) => void",
      defaultValue: "—",
      description: "点击全部已读时回调当前全部未读条目；未提供时不渲染该按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "顶部分类页签完整支持左右方向键切换与焦点同步。",
    "所有未读状态均同时配有徽章文字与视觉指示点，不单纯依赖颜色表达；单条已读按钮经 aria-describedby 关联动态标题。",
    "加载态在根节点标记 aria-busy 并提供读屏文案，错误态以 role=alert 播报。",
  ],
};

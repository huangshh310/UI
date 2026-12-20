import type { ComponentDoc } from "./registry.types";

export const NOTIFICATION_STACK_DOC: ComponentDoc = {
  slug: "notification-stack",
  name: "Notification Stack",
  description:
    "多张通知卡前后叠放：通知数据由使用者提供并可经 adapter 从自有接口转换，卡片列表始终跟随 data。后排卡片缩小并下移露出上下边缘；点关闭或操作按钮后首卡向右上滑出淡出，后排依次补位；已关闭列表支持受控与非受控，另支持加载 / 空 / 错误状态。",
  category: "ai",
  registryName: "notification-stack",
  createdAt: "2026-12-12",
  usage: `import { useState } from "react";
import { NotificationStack, type NotificationStackItem } from "@/components/ui/notification-stack";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface InboxResponse {
  unread: { id: string; subject: string; body: string; ago: string }[];
}

const toItems = (res: InboxResponse): NotificationStackItem[] =>
  res.unread.map((row) => ({
    id: row.id,
    title: row.subject,
    description: row.body,
    time: row.ago,
    actionLabel: "查看",
  }));

export function Inbox({ response, isLoading, error, refetch, markRead, open }: {
  response?: InboxResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  markRead: (id: string) => void;
  open: (id: string) => void;
}) {
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  return (
    <NotificationStack
      data={response}
      adapter={toItems}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      dismissedIds={dismissedIds}
      onDismissedIdsChange={setDismissedIds}
      onDismiss={markRead}
      onAction={open}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "产品通知叠放与滑出补位",
      description:
        "已关闭列表受控。首卡滑出后，点击「计划内维护」的「查看状态」，可在通知下方查看维护时段和影响范围。全部关闭后可「重新堆叠」。",
      file: "notification-stack/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动加载骨架、空态与带重试的错误态。",
      file: "notification-stack/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端原始响应，adapter 转换为 NotificationStackItem[]；同时演示 labels 覆盖。",
      file: "notification-stack/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "NotificationStackItem[] | TSource",
      defaultValue: "—",
      description:
        "通知数组，含 badge、title、description、time、actionLabel、actionHref 与 tone；第一项显示在最前，缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => NotificationStackItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为通知条目；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按数据推导",
      description: "数据状态；省略时有未关闭的通知为 success，否则为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "铃铛空态",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "maxVisible",
      type: "number",
      defaultValue: "3",
      description: "最多同时渲染的卡片数，限制在 1–4。",
    },
    {
      name: "dismissedIds",
      type: "string[]",
      defaultValue: "—",
      description: "受控的已关闭通知 id 列表。",
    },
    {
      name: "defaultDismissedIds",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控的初始已关闭通知 id 列表。",
    },
    {
      name: "labels",
      type: "Partial<NotificationStackLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案：空态、关闭按钮名称 dismiss(title) 与加载 / 错误 / 重试文案。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点附加类名。",
    },
    {
      name: "onDismissedIdsChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "卡片滑出动画结束、已关闭列表变化时触发。",
    },
    {
      name: "onDismiss",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "卡片开始滑出时触发。",
    },
    {
      name: "onAction",
      type: "(id: string) => void",
      defaultValue: "—",
      description:
        "点击卡片操作按钮时触发并滑出关闭该卡片；未提供且条目无 actionHref 时不渲染操作按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "最前一张使用 role=status 与 polite live region，滑出补位后下一张升到前排时会被播报。",
    "后排卡片设置 aria-hidden 与 inert，避免读屏与键盘进入不可见内容；滑出中的卡片同样脱离交互。",
    "关闭按钮带完整可访问名称（默认「关闭通知：标题」，可经 labels.dismiss 覆盖）；操作按钮是原生 button，带 actionHref 时渲染为链接。",
    "加载态标记 aria-busy，错误态以 role=alert 播报；滑出与补位过渡遵循 prefers-reduced-motion。",
  ],
};

import NotificationStackBasicDemo from "@/demos/notification-stack/basic";
import type { ComponentDoc } from "./registry.types";

export const NOTIFICATION_STACK_DOC: ComponentDoc = {
  slug: "notification-stack",
  name: "Notification Stack",
  description:
    "多张通知卡前后叠放：后排卡片缩小并下移露出上下边缘；点关闭或操作按钮后首卡向右上滑出淡出，后排依次补位，全部消除后可重置。",
  category: "ai",
  registryName: "notification-stack",
  dependencies: ["lucide-react"],
  createdAt: "2026-12-12",
  usage: `import { NotificationStack } from "@/components/ui/notification-stack";

export function Example() {
  return (
    <NotificationStack
      notifications={[
        {
          id: "dark-mode",
          badge: "NEW",
          title: "深色模式上线",
          description: "所有界面现在跟随系统主题。",
          actionLabel: "试一下",
        },
        { id: "maintenance", badge: "NOTICE", title: "计划内维护", tone: "warning" },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "产品通知叠放与滑出补位",
      description:
        "三张通知按顺序叠放，后排缩小露出边缘；点关闭或「试一下」首卡向右上滑出、下一张补位，全部消除后出现「重新堆叠」重置按钮。",
      file: "notification-stack/basic.tsx",
      Demo: NotificationStackBasicDemo,
    },
  ],
  api: [
    {
      name: "notifications",
      type: "NotificationStackItem[]",
      defaultValue: "必填",
      description:
        "通知数组，含 badge、title、description、actionLabel、actionHref 与 tone；第一项显示在最前",
    },
    {
      name: "maxVisible",
      type: "number",
      defaultValue: "3",
      description: "最多同时渲染的卡片数，限制在 1–4",
    },
    {
      name: "onDismiss",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "卡片开始滑出时触发",
    },
    {
      name: "onAction",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "点击卡片操作按钮时触发；按钮同时会滑出关闭该卡片",
    },
    {
      name: "emptyLabel",
      type: "string",
      defaultValue: '"没有新通知"',
      description: "全部关闭后的空状态文案",
    },
    { name: "className", type: "string", defaultValue: "—", description: "根节点附加类名" },
  ],
  accessibility: [
    "最前一张使用 role=status 与 polite live region，滑出补位后下一张升到前排时会被播报。",
    "后排卡片设置 aria-hidden 与 inert，避免读屏与键盘进入不可见内容；滑出中的卡片同样脱离交互。",
    "关闭按钮带完整可访问名称「关闭通知：标题」；操作按钮是原生 button，带 actionHref 时渲染为链接。",
    "滑出与补位过渡遵循 prefers-reduced-motion，取消位移动画。",
  ],
};

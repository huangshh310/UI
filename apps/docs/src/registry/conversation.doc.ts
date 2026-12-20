import type { ComponentDoc } from "./registry.types";

export const CONVERSATION_DOC: ComponentDoc = {
  slug: "conversation",
  name: "Conversation",
  description:
    "流式对话滚动视口原语，支持智能贴底锚定、方向性边缘渐变遮罩、固定头尾插槽、悬浮归位按钮与居中空状态。对话内容由使用者以 children 提供，组件不内置任何消息数据；内部文案可经 labels 覆盖。",
  category: "ai",
  registryName: "conversation",
  createdAt: "2026-11-23",
  usage: `import { useState } from "react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ui/conversation";

export function Example() {
  const [unread, setUnread] = useState(0);
  return (
    <Conversation
      variant="surface"
      fadeEdges
      unreadCount={unread}
      onAtBottomChange={(atBottom) => atBottom && setUnread(0)}
      labels={{ scrollToBottom: "Jump to latest" }}
      header={<div>会话标题</div>}
      footer={<div>输入栏</div>}
      className="h-[420px]"
    >
      <ConversationContent>{/* Messages */}</ConversationContent>
      <ConversationScrollButton />
    </Conversation>
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "实时流式对话与智能贴底",
      description:
        "支持真实流式逐字输出、输入提问与快捷追问；贴底时自动跟随，上滚阅读旧消息后自动停靠并浮现回到底部胶囊。",
      file: "conversation/basic.tsx",
    },
    {
      slug: "empty",
      name: "空态居中输入到流式对话过渡",
      description:
        "遵循主流 Agent 首屏范式：无外框极简问候、居中悬浮输入器、能力开关与意图胶囊，发送后平滑切入流式会话与底部停靠输入栏。",
      file: "conversation/empty.tsx",
      directory: false,
    },
    {
      slug: "variants",
      name: "圆形极简悬浮归位按钮",
      description: "通过 variant='icon' 呈现独立浮层的极简圆形向下箭头与主色未读角标。",
      file: "conversation/variants.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "variant",
      type: '"minimal" | "surface" | "glass"',
      defaultValue: '"minimal"',
      description: "视口容器材质风格：无框透明、抬升卡片画布或毛玻璃容器。",
    },
    {
      name: "fadeEdges",
      type: "boolean",
      defaultValue: "false",
      description: "按滚动方向智能显示上下边缘渐变遮罩，仅在对应方向存在溢出时显现。",
    },
    {
      name: "header",
      type: "ReactNode",
      defaultValue: "—",
      description: "固定在滚动视口顶部的插槽，适合放置会话标题与状态栏。",
    },
    {
      name: "footer",
      type: "ReactNode",
      defaultValue: "—",
      description: "固定在滚动视口底部的插槽，适合放置对话输入器或快捷追问条。",
    },
    {
      name: "bottomThreshold",
      type: "number",
      defaultValue: "36",
      description: "判定处于视口底部的像素容差。",
    },
    {
      name: "autoScrollOnMount",
      type: "boolean",
      defaultValue: "true",
      description: "初始挂载且内容溢出时自动滚动定位至最新消息。",
    },
    {
      name: "unreadCount",
      type: "number",
      defaultValue: "0",
      description: "用户上滚离开底部期间新增的未读回合数，透传给悬浮归位按钮角标。",
    },
    {
      name: "labels",
      type: "Partial<ConversationLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖内部文案：空态默认标题 emptyTitle、回到底部 scrollToBottom、含未读数的无障碍名称 scrollToBottomUnread；经上下文传给子组件。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名，与 style 等原生属性一并透传。",
    },
    {
      name: "onAtBottomChange",
      type: "(atBottom: boolean) => void",
      defaultValue: "—",
      description: "贴底状态切换回调，可用于暂停/恢复自动跟随与清零未读数。",
    },
    {
      name: "ConversationContent.size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "正文阅读栏宽与回合间距。",
    },
    {
      name: "ConversationEmptyState.title",
      type: "ReactNode",
      defaultValue: "labels.emptyTitle",
      description: "空态欢迎标题；另有 icon、badge、description 与 children 插槽。",
    },
    {
      name: "ConversationEmptyState.size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "空态留白与标题尺度。",
    },
    {
      name: "ConversationEmptyState.align",
      type: '"center" | "left"',
      defaultValue: '"center"',
      description: "空态对齐方式。",
    },
    {
      name: "ConversationScrollButton.variant",
      type: '"pill" | "icon"',
      defaultValue: '"pill"',
      description: "悬浮归位按钮形态：文案胶囊或极简圆形箭头。",
    },
    {
      name: "ConversationScrollButton.forceVisible",
      type: "boolean",
      defaultValue: "false",
      description: "强制常驻显示（受控预览）；默认仅在离开底部后显示。",
    },
    {
      name: "ConversationScrollButton.labels",
      type: 'Partial<Pick<ConversationLabels, "scrollToBottom" | "scrollToBottomUnread">>',
      defaultValue: "继承 Conversation",
      description: "单独覆盖按钮文案，优先于 Conversation 的 labels。",
    },
  ],
  accessibility: [
    "ConversationContent 采用 role='log' 与 aria-live='polite'，温和播报新增对话回合。",
    "ConversationScrollButton 携带包含未读条数的动态 aria-label（可经 labels.scrollToBottomUnread 本地化），支持键盘聚焦直达最新回复。",
  ],
};

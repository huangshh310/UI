"use client";

/**
 * SupportChatWidget：从右下角气泡原地展开的客服聊天窗，支持快捷提问自动回复帮助卡片及转接人工坐席。
 */
import { UxElement } from "../ux-element/index.js";
import { SUPPORT_CHAT_WIDGET_SPEC } from "./support-chat-widget.data.js";
import type { SupportChatWidgetProps } from "./support-chat-widget.types.js";

export const SupportChatWidget = (props: SupportChatWidgetProps) => (
  <UxElement spec={SUPPORT_CHAT_WIDGET_SPEC} {...props} />
);

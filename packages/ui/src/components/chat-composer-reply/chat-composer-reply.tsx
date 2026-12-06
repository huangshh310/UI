"use client";

/**
 * ChatComposerReply：支持右滑消息触发引用回复的聊天组件，发送气泡从输入框升起并伴随对方输入中动态回应。
 */
import { UxElement } from "../ux-element/index.js";
import { CHAT_COMPOSER_REPLY_SPEC } from "./chat-composer-reply.data.js";
import type { ChatComposerReplyProps } from "./chat-composer-reply.types.js";

export const ChatComposerReply = (props: ChatComposerReplyProps) => (
  <UxElement spec={CHAT_COMPOSER_REPLY_SPEC} {...props} />
);

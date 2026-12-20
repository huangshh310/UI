"use client";

/**
 * CommentThread 的组合状态：消息展示、回复、引用、明细与已解决态。
 */
import { useState } from "react";
import { useThreadInteractions } from "./comment-thread.interactions.js";
import { useThreadMessages } from "./comment-thread.messages.js";
import { quoteOf, useThreadReply } from "./comment-thread.reply.js";
import type {
  CommentThreadBaseProps,
  CommentThreadMessage,
  CommentThreadQuote,
} from "./comment-thread.types.js";

export interface CommentThreadState {
  isEntering: (id: string) => boolean;
  now: number;
  pending: boolean;
  replyError: boolean;
  submit: (body: string) => boolean;
  quote: CommentThreadQuote | null;
  startQuote: (message: CommentThreadMessage) => void;
  cancelQuote: () => void;
  openDetails: ReadonlySet<string>;
  toggleDetails: (id: string) => void;
  resolved: boolean;
  toggleResolved: () => void;
}

export const useCommentThreadState = (
  items: CommentThreadMessage[],
  props: Pick<
    CommentThreadBaseProps,
    "onReply" | "resolved" | "defaultResolved" | "onResolveChange"
  >,
): CommentThreadState => {
  const thread = useThreadMessages(items);
  const [quote, setQuote] = useState<CommentThreadQuote | null>(null);
  const reply = useThreadReply({
    onReply: props.onReply,
    onSent: () => {
      setQuote(null);
      thread.setNow(Date.now());
    },
  });
  const interactions = useThreadInteractions(props);

  return {
    isEntering: thread.isEntering,
    now: thread.now,
    pending: reply.pending,
    replyError: reply.replyError,
    submit: (body: string) => reply.submit(body, quote),
    quote,
    startQuote: (message: CommentThreadMessage) => setQuote(quoteOf(message)),
    cancelQuote: () => setQuote(null),
    ...interactions,
  };
};

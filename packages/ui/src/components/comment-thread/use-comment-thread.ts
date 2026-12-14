"use client";

/**
 * CommentThread 的组合状态：消息、回复、引用、明细、已解决态与表情回应。
 */
import { useState } from "react";
import { useThreadInteractions } from "./comment-thread.interactions.js";
import { useThreadMessages } from "./comment-thread.messages.js";
import { quoteOf, useThreadReply } from "./comment-thread.reply.js";
import type {
  CommentThreadMessage,
  CommentThreadProps,
  CommentThreadQuote,
  CommentThreadReaction,
} from "./comment-thread.types.js";

export interface CommentThreadState {
  items: CommentThreadMessage[];
  entering: ReadonlySet<string>;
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
  reactionFor: (
    message: CommentThreadMessage,
    reaction: CommentThreadReaction,
  ) => CommentThreadReaction;
  react: (message: CommentThreadMessage, reaction: CommentThreadReaction) => void;
}

interface CommentThreadStateArgs {
  messages?: CommentThreadMessage[];
  initialMessages?: CommentThreadMessage[];
  currentUser?: CommentThreadProps["currentUser"];
  onReply?: CommentThreadProps["onReply"];
  onReact?: CommentThreadProps["onReact"];
  onResolveChange?: (resolved: boolean) => void;
  defaultResolved: boolean;
}

export const useCommentThreadState = ({
  messages,
  initialMessages,
  currentUser,
  onReply,
  onReact,
  onResolveChange,
  defaultResolved,
}: CommentThreadStateArgs): CommentThreadState => {
  const thread = useThreadMessages({ messages, initialMessages });
  const [quote, setQuote] = useState<CommentThreadQuote | null>(null);
  const reply = useThreadReply({
    append: thread.append,
    setNow: thread.setNow,
    currentUser,
    onReply,
    quote,
    setQuote,
  });
  const interactions = useThreadInteractions({ onReact, onResolveChange, defaultResolved });

  return {
    items: thread.items,
    entering: thread.entering,
    now: thread.now,
    pending: reply.pending,
    replyError: reply.replyError,
    submit: reply.submit,
    quote,
    startQuote: (message: CommentThreadMessage) => setQuote(quoteOf(message)),
    cancelQuote: () => setQuote(null),
    ...interactions,
  };
};

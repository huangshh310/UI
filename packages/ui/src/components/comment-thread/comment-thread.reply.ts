"use client";

/**
 * 回复提交：把正文与引用交给 onReply，新消息由使用者追加到 data；
 * onReply 返回 Promise 时展示输入中状态，拒绝或抛错时保留输入区错误提示。
 */
import { useRef, useState } from "react";
import type {
  CommentThreadBaseProps,
  CommentThreadMessage,
  CommentThreadQuote,
} from "./comment-thread.types.js";

const isPromise = (value: unknown): value is Promise<void> => {
  if (typeof value !== "object" || value === null || !("then" in value)) return false;
  return typeof value.then === "function";
};

export const quoteOf = (message: CommentThreadMessage): CommentThreadQuote => {
  const text =
    typeof message.body === "string"
      ? message.body
          .replace(/`([^`]*)`/g, "$1")
          .replace(/\s+/g, " ")
          .trim()
      : "";
  return {
    messageId: message.id,
    author: message.author.name,
    excerpt: text ? `${text.slice(0, 72)}${text.length > 72 ? "…" : ""}` : undefined,
  };
};

export const useThreadReply = ({
  onReply,
  onSent,
}: {
  onReply?: CommentThreadBaseProps["onReply"];
  /** 回复已交给使用者后调用：清空引用并刷新相对时间 */
  onSent: () => void;
}) => {
  const [pending, setPending] = useState(false);
  const [replyError, setReplyError] = useState(false);
  const pendingRef = useRef(false);

  const settle = (failed: boolean) => {
    pendingRef.current = false;
    setPending(false);
    if (failed) setReplyError(true);
  };

  const submit = (body: string, quote: CommentThreadQuote | null) => {
    const text = body.trim();
    if (!onReply || !text || pendingRef.current) return false;
    setReplyError(false);
    try {
      const answer = onReply(text, quote);
      if (isPromise(answer)) {
        pendingRef.current = true;
        setPending(true);
        answer.then(
          () => settle(false),
          () => settle(true),
        );
      }
    } catch {
      setReplyError(true);
    }
    onSent();
    return true;
  };

  return { pending, replyError, submit };
};

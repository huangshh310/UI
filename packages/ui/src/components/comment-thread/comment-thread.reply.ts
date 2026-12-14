"use client";

/**
 * 回复提交：乐观追加用户消息，onReply 返回 Promise 时展示输入中状态，
 * 成功返回消息后追加智能体回复；失败保留输入区错误提示。
 */
import { useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";
import type {
  CommentThreadMessage,
  CommentThreadProps,
  CommentThreadQuote,
  CommentThreadReplyResult,
} from "./comment-thread.types.js";

const isPromise = (value: unknown): value is Promise<CommentThreadMessage | void> => {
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

interface PostReplyContext {
  quote: CommentThreadQuote | null;
  currentUser?: CommentThreadProps["currentUser"];
  onReply?: CommentThreadProps["onReply"];
  append: (message: CommentThreadMessage) => void;
  setQuote: Dispatch<SetStateAction<CommentThreadQuote | null>>;
  setNow: (time: number) => void;
  setPending: (pending: boolean) => void;
  setReplyError: (error: boolean) => void;
  pendingRef: { current: boolean };
  sequenceRef: { current: number };
}

const postUserMessage = (
  body: string,
  {
    quote,
    currentUser,
    append,
    setQuote,
    setNow,
    setReplyError,
    pendingRef,
    sequenceRef,
  }: PostReplyContext,
) => {
  const text = body.trim();
  if (!text || pendingRef.current) return null;
  setReplyError(false);
  append({
    id: `local-${Date.now()}-${sequenceRef.current++}`,
    author: currentUser ?? { name: "你", kind: "user" },
    createdAt: Date.now(),
    body: text,
    quote: quote ?? undefined,
  });
  setQuote(null);
  setNow(Date.now());
  return { text, quoted: quote };
};

const settleReply = (
  reply: CommentThreadMessage | void,
  {
    append,
    setNow,
    setPending,
    pendingRef,
  }: Pick<PostReplyContext, "append" | "setNow" | "setPending" | "pendingRef">,
) => {
  pendingRef.current = false;
  setPending(false);
  setNow(Date.now());
  if (reply) append({ ...reply, createdAt: reply.createdAt ?? Date.now() });
};

const answerReply = (answer: CommentThreadReplyResult, context: PostReplyContext) => {
  if (answer === undefined) return;
  if (isPromise(answer)) {
    context.pendingRef.current = true;
    context.setPending(true);
    void answer
      .then((reply) => settleReply(reply, context))
      .catch(() => context.setReplyError(true))
      .finally(() => {
        context.pendingRef.current = false;
        context.setPending(false);
      });
    return;
  }
  context.append({ ...answer, createdAt: answer.createdAt ?? Date.now() });
};

const postReply = (body: string, context: PostReplyContext) => {
  const posted = postUserMessage(body, context);
  if (!posted) return false;
  try {
    answerReply(context.onReply?.(posted.text, posted.quoted), context);
  } catch {
    context.setReplyError(true);
  }
  return true;
};

export const useThreadReply = ({
  append,
  setNow,
  currentUser,
  onReply,
  quote,
  setQuote,
}: {
  append: (message: CommentThreadMessage) => void;
  setNow: (time: number) => void;
  currentUser?: CommentThreadProps["currentUser"];
  onReply?: CommentThreadProps["onReply"];
  quote: CommentThreadQuote | null;
  setQuote: Dispatch<SetStateAction<CommentThreadQuote | null>>;
}) => {
  const [pending, setPending] = useState(false);
  const [replyError, setReplyError] = useState(false);
  const pendingRef = useRef(false);
  const sequenceRef = useRef(0);
  const submit = (body: string) =>
    postReply(body, {
      quote,
      currentUser,
      onReply,
      append,
      setQuote,
      setNow,
      setPending,
      setReplyError,
      pendingRef,
      sequenceRef,
    });

  return { pending, replyError, submit };
};

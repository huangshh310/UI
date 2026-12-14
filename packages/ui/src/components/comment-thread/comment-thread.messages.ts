"use client";

/**
 * 消息列表状态：受控消息直读，非受控模式在本地追加并记录新条目的进场动画。
 */
import { useEffect, useState } from "react";
import type { CommentThreadMessage } from "./comment-thread.types.js";

export const useThreadMessages = ({
  messages,
  initialMessages,
}: {
  messages?: CommentThreadMessage[];
  initialMessages?: CommentThreadMessage[];
}) => {
  const controlled = messages !== undefined;
  // 非受控模式只取首帧的初始消息；之后由组件本地追加
  const [seed] = useState<CommentThreadMessage[]>(() => messages ?? initialMessages ?? []);
  const [localMessages, setLocalMessages] = useState(seed);
  const [entering, setEntering] = useState<ReadonlySet<string>>(() => new Set());
  const [now, setNow] = useState(() => Date.now());
  const items = messages ?? localMessages;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const append = (message: CommentThreadMessage) => {
    if (controlled) return;
    setEntering((previous) => new Set(previous).add(message.id));
    setLocalMessages((previous) => [...previous, message]);
  };

  return { items, append, entering, now, setNow };
};

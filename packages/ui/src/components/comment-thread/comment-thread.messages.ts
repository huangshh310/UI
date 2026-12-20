"use client";

/**
 * 消息列表的展示状态：首批消息作为基线不播放进场动画，之后由使用者追加的消息播放；
 * 相对时间每 30 秒刷新一次。
 */
import { useEffect, useState } from "react";
import type { CommentThreadMessage } from "./comment-thread.types.js";

export const useThreadMessages = (items: CommentThreadMessage[]) => {
  const [baseline, setBaseline] = useState<ReadonlySet<string> | null>(null);
  const [now, setNow] = useState(() => Date.now());

  // 首次拿到消息时记录基线；派生状态在渲染期更新，React 会立即以新状态重渲染
  if (baseline === null && items.length > 0) {
    setBaseline(new Set(items.map((message) => message.id)));
  }

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const isEntering = (id: string) => baseline !== null && !baseline.has(id);
  return { isEntering, now, setNow };
};

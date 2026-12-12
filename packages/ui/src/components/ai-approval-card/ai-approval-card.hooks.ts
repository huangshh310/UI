"use client";

/**
 * AiApprovalCard 的状态 hook：倒计时与容器变形高度测量。
 */
import { useEffect, useRef, useState } from "react";
import type { AiApprovalDecision } from "./ai-approval-card.types.js";

/**
 * 倒计时：interval 回调里维护剩余秒数（每次减一并据此推算冻结/恢复语义），
 * hover 暂停即停止计时；归零触发 onExpire。
 * 重审或配置变化以渲染期比较重置，副作用里不做同步 setState。
 */
export const useCountdown = ({
  countdown,
  decision,
  paused,
  onExpire,
}: {
  countdown?: number;
  decision: AiApprovalDecision;
  paused: boolean;
  onExpire?: () => void;
}) => {
  const enabled = countdown !== undefined;
  const [session, setSession] = useState({
    countdown,
    decision,
    remaining: countdown ?? 0,
  });
  const expireRef = useRef(onExpire);
  useEffect(() => {
    expireRef.current = onExpire;
  }, [onExpire]);

  if (
    session.countdown !== countdown ||
    (decision === "pending" && session.decision !== "pending")
  ) {
    setSession({ countdown, decision, remaining: countdown ?? 0 });
  } else if (session.decision !== decision) {
    setSession({ ...session, decision });
  }
  const finished = session.remaining <= 0;

  useEffect(() => {
    if (!enabled || decision !== "pending" || finished || paused) return;
    let lastAt = Date.now();
    const timer = setInterval(() => {
      const nowAt = Date.now();
      const delta = Math.floor((nowAt - lastAt) / 1000);
      if (delta <= 0) return;
      lastAt = nowAt;
      setSession((prev) => {
        const next = Math.max(0, prev.remaining - delta);
        if (next === prev.remaining) return prev;
        if (next <= 0) expireRef.current?.();
        return { ...prev, remaining: next };
      });
    }, 250);
    return () => clearInterval(timer);
  }, [enabled, decision, paused, finished]);

  return { enabled, remaining: session.remaining, expired: enabled && finished };
};

/** 容器高度动画：ResizeObserver 跟随当前可见内容高度，切换时平滑变形 */
export const useMorphedHeight = (
  contentRef: React.RefObject<HTMLDivElement | null>,
  activeKey: string,
) => {
  const [measure, setMeasure] = useState<{ key: string; height?: number }>({ key: "" });
  useEffect(() => {
    const node = contentRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const read = () => {
      const next = node.getBoundingClientRect().height;
      setMeasure((prev) =>
        prev.key === activeKey && prev.height !== undefined && Math.abs(prev.height - next) < 0.5
          ? prev
          : { key: activeKey, height: next },
      );
    };
    read();
    const observer = new ResizeObserver(read);
    observer.observe(node);
    return () => observer.disconnect();
  }, [contentRef, activeKey]);
  // jsdom 等无布局环境下高度量出来为 0，此时回退 auto 不影响功能
  const height = measure.key === activeKey ? measure.height : undefined;
  return height !== undefined && height > 0 ? height : undefined;
};

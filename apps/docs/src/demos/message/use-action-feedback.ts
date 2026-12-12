"use client";

/**
 * Message 操作条示例的交互状态：候选版本重新生成、投票反馈原因行与模拟朗读。
 */
import { useCallback, useEffect, useRef, useState } from "react";

/** 同一回复的三个候选版本，切换版本或重新生成时反馈状态整体清空 */
export const DRAFTS = [
  "先改支付确认链路：把同步库存扣减改为事件驱动，峰值写放大预计下降 40%，上下游不需要一起发版。",
  "建议按仓库维度拆分库存热点行：分片后的写冲突能压掉一个数量级，改动集中在下单服务，回滚成本也低。",
  "两条路可以并行：支付侧先做最终一致性解耦，库存侧再拆热点行；先落地前者，第二周观察峰值再决定是否继续。",
];

export const REASONS = ["不准确", "太笼统", "没有遵循指令", "其他"] as const;

export type Vote = "up" | "down" | null;

export const useFeedbackPanel = () => {
  const [vote, setVote] = useState<Vote>(null);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<string | null>(null);
  const [other, setOther] = useState("");
  const [sent, setSent] = useState(false);
  const downWrapRef = useRef<HTMLSpanElement>(null);

  const reset = useCallback(() => {
    setVote(null);
    setOpen(false);
    setReason(null);
    setOther("");
    setSent(false);
  }, []);

  const toggleVote = (next: "up" | "down") => {
    const willActivate = vote !== next;
    setVote(willActivate ? next : null);
    setOpen(willActivate && next === "down");
    setReason(null);
    setOther("");
    setSent(false);
  };

  /** 收起原因行并返回本次反馈原因，供主组件播报 */
  const send = () => {
    const value = reason === "其他" ? other.trim() : (reason ?? "");
    setOpen(false);
    setSent(true);
    setReason(null);
    setOther("");
    return value;
  };

  const close = () => {
    setOpen(false);
    downWrapRef.current?.querySelector("button")?.focus();
  };

  return {
    vote,
    open,
    reason,
    other,
    sent,
    downWrapRef,
    reset,
    toggleVote,
    setReason,
    setOther,
    send,
    close,
  };
};

export type FeedbackState = ReturnType<typeof useFeedbackPanel>;

export const useRegeneration = (resetFeedback: () => void, announce: (text: string) => void) => {
  const [version, setVersion] = useState(0);
  const [regenerating, setRegenerating] = useState(false);

  // resetFeedback 由 useFeedbackPanel 以 useCallback 稳定提供，可直接作为依赖
  useEffect(() => {
    if (!regenerating) return;
    const timer = window.setTimeout(() => {
      setVersion((current) => (current + 1) % DRAFTS.length);
      setRegenerating(false);
      resetFeedback();
      announce("已生成新的候选版本");
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [regenerating, resetFeedback, announce]);

  const select = (next: number) => {
    setVersion(next);
    resetFeedback();
  };

  return { version, regenerating, select, regenerate: () => setRegenerating(true) };
};

export type RegenerationState = ReturnType<typeof useRegeneration>;

export const useReadAloud = (text: string) => {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (!speaking) return;
    const timer = window.setTimeout(() => setSpeaking(false), Math.max(2600, text.length * 90));
    return () => window.clearTimeout(timer);
  }, [speaking, text]);

  return { speaking, toggleSpeak: () => setSpeaking((current) => !current) };
};

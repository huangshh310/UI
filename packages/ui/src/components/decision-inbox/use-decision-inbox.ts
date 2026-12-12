"use client";

/**
 * DecisionInbox 的回答状态机：选择后进入确认态，倒计时结束后折叠并标记完成；
 * 确认与折叠期间可撤回，撤回会清理该行全部定时器。
 */
import { useEffect, useRef, useState } from "react";
import type { DecisionInboxProps } from "./decision-inbox.types.js";
import { DECISION_COLLAPSE_MS, DECISION_CONFIRM_MS } from "./decision-inbox.variants.js";

export type RowPhase = "open" | "confirming" | "collapsing" | "done";

export interface DecisionInboxAnswer {
  optionId: string;
  label: string;
  phase: RowPhase;
}

interface AnswersState {
  [decisionId: string]: DecisionInboxAnswer;
}

const patchEntryPhase = (prev: AnswersState, decisionId: string, phase: RowPhase): AnswersState => {
  const entry = prev[decisionId];
  if (!entry) return prev;
  return { ...prev, [decisionId]: { ...entry, phase } };
};

const useTimerCleanup = (timersRef: React.RefObject<Map<string, number[]>>) => {
  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const ids of timers.values()) {
        for (const id of ids) window.clearTimeout(id);
      }
      timers.clear();
    };
  }, [timersRef]);
};

export const useDecisionAnswers = ({
  onDecide,
  onAnswer,
  onUndo,
  onCustomAnswer,
}: Pick<DecisionInboxProps, "onDecide" | "onAnswer" | "onUndo" | "onCustomAnswer">) => {
  const [answers, setAnswers] = useState<AnswersState>({});
  const timersRef = useRef<Map<string, number[]>>(new Map());
  useTimerCleanup(timersRef);

  const patchPhase = (decisionId: string, phase: RowPhase) => {
    setAnswers((prev) => patchEntryPhase(prev, decisionId, phase));
  };

  const markDone = (decisionId: string) => {
    setAnswers((prev) => {
      const entry = prev[decisionId];
      if (!entry || entry.phase !== "collapsing") return prev;
      return { ...prev, [decisionId]: { ...entry, phase: "done" as RowPhase } };
    });
  };

  const schedule = (decisionId: string) => {
    const ids = [
      window.setTimeout(() => patchPhase(decisionId, "collapsing"), DECISION_CONFIRM_MS),
      window.setTimeout(() => markDone(decisionId), DECISION_CONFIRM_MS + DECISION_COLLAPSE_MS),
    ];
    timersRef.current.set(decisionId, ids);
  };

  const notify = (decisionId: string, optionId: string, customText?: string) => {
    onDecide?.(decisionId, optionId);
    onAnswer?.(decisionId, optionId);
    if (optionId === "custom" && customText !== undefined) {
      onCustomAnswer?.(decisionId, customText);
    }
  };

  const choose = (decisionId: string, optionId: string, label: string, customText?: string) => {
    setAnswers((prev) => ({ ...prev, [decisionId]: { optionId, label, phase: "confirming" } }));
    notify(decisionId, optionId, customText);
    schedule(decisionId);
  };

  const undo = (decisionId: string) => {
    for (const id of timersRef.current.get(decisionId) ?? []) window.clearTimeout(id);
    timersRef.current.delete(decisionId);
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[decisionId];
      return next;
    });
    onUndo?.(decisionId);
  };

  return { answers, choose, undo };
};

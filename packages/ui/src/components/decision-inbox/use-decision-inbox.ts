"use client";

/**
 * DecisionInbox 的回答状态机：选择后进入确认态，倒计时结束后折叠并标记完成；
 * 确认与折叠期间可撤回，撤回会清理该行全部定时器。回答集合支持受控（answers / onAnswersChange）。
 */
import { useEffect, useRef, useState, type RefObject } from "react";
import type {
  DecisionInboxAnswers,
  DecisionInboxBaseProps,
  DecisionInboxPhase,
} from "./decision-inbox.types.js";
import { DECISION_COLLAPSE_MS, DECISION_CONFIRM_MS } from "./decision-inbox.variants.js";

type Update = (prev: DecisionInboxAnswers) => DecisionInboxAnswers;

const EMPTY_ANSWERS: DecisionInboxAnswers = {};

const advance =
  (decisionId: string, from: DecisionInboxPhase, to: DecisionInboxPhase): Update =>
  (prev) => {
    const entry = prev[decisionId];
    if (!entry || entry.phase !== from) return prev;
    return { ...prev, [decisionId]: { ...entry, phase: to } };
  };

const useTimerCleanup = (timersRef: RefObject<Map<string, number[]>>) => {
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

/** 受控 / 非受控的回答集合；定时器回调经 latest 引用读取最新值，避免闭包读到旧集合 */
const useAnswersStore = ({
  answers,
  defaultAnswers,
  onAnswersChange,
}: Pick<DecisionInboxBaseProps, "answers" | "defaultAnswers" | "onAnswersChange">) => {
  const [inner, setInner] = useState(defaultAnswers ?? EMPTY_ANSWERS);
  const current = answers ?? inner;
  const latest = useRef(current);
  useEffect(() => {
    latest.current = current;
  }, [current]);
  const commit = (update: Update) => {
    const next = update(latest.current);
    if (next === latest.current) return;
    latest.current = next;
    if (answers === undefined) setInner(next);
    onAnswersChange?.(next);
  };
  return { current, commit };
};

export const useDecisionAnswers = (
  props: Pick<
    DecisionInboxBaseProps,
    "answers" | "defaultAnswers" | "onAnswersChange" | "onDecide" | "onUndo" | "onCustomAnswer"
  >,
) => {
  const { current, commit } = useAnswersStore(props);
  const timersRef = useRef<Map<string, number[]>>(new Map());
  useTimerCleanup(timersRef);

  const schedule = (decisionId: string) => {
    const ids = [
      window.setTimeout(
        () => commit(advance(decisionId, "confirming", "collapsing")),
        DECISION_CONFIRM_MS,
      ),
      window.setTimeout(
        () => commit(advance(decisionId, "collapsing", "done")),
        DECISION_CONFIRM_MS + DECISION_COLLAPSE_MS,
      ),
    ];
    timersRef.current.set(decisionId, ids);
  };

  const choose = (decisionId: string, optionId: string, label: string, customText?: string) => {
    commit((prev) => ({ ...prev, [decisionId]: { optionId, label, phase: "confirming" } }));
    if (customText === undefined) props.onDecide?.(decisionId, optionId);
    else props.onCustomAnswer?.(decisionId, customText);
    schedule(decisionId);
  };

  const undo = (decisionId: string) => {
    for (const id of timersRef.current.get(decisionId) ?? []) window.clearTimeout(id);
    timersRef.current.delete(decisionId);
    commit((prev) => {
      const next = { ...prev };
      delete next[decisionId];
      return next;
    });
    props.onUndo?.(decisionId);
  };

  return { answers: current, choose, undo };
};

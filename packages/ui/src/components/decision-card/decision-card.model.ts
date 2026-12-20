/**
 * DecisionCard 的默认文案与受控状态工具。
 */
import { useState } from "react";
import type { DecisionCardLabels } from "./decision-card.types.js";

export const DEFAULT_DECISION_CARD_LABELS: DecisionCardLabels = {
  loading: "Loading decisions",
  empty: "No decisions waiting",
  error: "Couldn't load decisions",
  retry: "Retry",
  needsYou: "Needs you",
  later: "Later",
  show: "Show",
  recommended: "Recommended",
  approve: "Approve",
  decline: "Decline",
  own: "Something else",
  send: "Send",
  previous: "Previous decision",
  next: "Next decision",
  waiting: (n) => `${n} ${n === 1 ? "decision" : "decisions"} waiting`,
  of: (i, n) => `${i} of ${n}`,
};

/** 受控 / 非受控二合一：传入 value 时以它为准，否则使用内部状态；变更总是回调 onChange */
export function useControlled<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined,
) {
  const [inner, setInner] = useState(defaultValue);
  const current = value === undefined ? inner : value;
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, set] as const;
}

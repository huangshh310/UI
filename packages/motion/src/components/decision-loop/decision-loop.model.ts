import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { DecisionLoopLabels, LoopAction, LoopEvent, LoopRule } from "./decision-loop.types.js";
export interface Outcome {
  event: LoopEvent;
  score: number;
  choice?: LoopAction;
  results: (boolean | null)[];
  target: string;
}
export function evaluateLoop(
  event: LoopEvent,
  actions: readonly LoopAction[],
  rules: readonly LoopRule[],
  threshold: number,
): Outcome {
  const { choice: id, scores } = event.decision;
  const choice = actions.find((action) => action.id === id);
  const score = Object.hasOwn(scores, id) ? scores[id]! : 0;
  let passed = !!choice && score >= threshold;
  const results: (boolean | null)[] = [passed];
  for (const rule of rules) {
    if (!passed) {
      results.push(null);
      continue;
    }
    passed = rule.test(event);
    results.push(passed);
  }
  return { event, score, choice, results, target: passed ? id : "review" };
}
export function scoreBound(score: number) {
  return Math.min(0.95, Math.max(0.5, Math.round(score * 100) / 100));
}
const loopCount = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const DEFAULT_DECISION_LOOP_LABELS: DecisionLoopLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  loading: "Loading events",
  empty: "Waiting for events",
  error: "Could not load events",
  retry: "Retry",
  model: "Model",
  review: "Human review",
  request: "Request",
  input: "Input",
  typedOutput: "Typed output",
  choice: "Choice",
  rules: "Rules",
  rulesHint: "Code, before anything happens",
  scoreRule: "score ≥",
  scoreWhy: "Below the threshold, ask a person.",
  thenLabel: "THEN",
  actAlone: "Act alone",
  elseLabel: "ELSE",
  askPerson: "Ask a person",
  notChecked: "Not checked",
  passed: "Passed",
  failed: "Failed",
  lower: "Lower",
  raise: "Raise",
  previous: "Previous",
  next: "Next",
  play: "Play",
  pause: "Pause",
  learn: "Learn",
  position: (index, total) => `${index} of ${total}`,
  eventCount: (count) => `${count} events`,
  routing: (event, choice, score, target) => `${event}: ${choice} at ${score} → ${target}`,
};

/** 默认计数格式：一万以上紧凑显示；可经 formatValue 覆盖 */
export function formatLoopCount(count: number) {
  return count >= 10000 ? loopCount.format(count) : count.toLocaleString("en-US");
}

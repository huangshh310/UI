import type { LoopAction, LoopEvent, LoopRule } from "./decision-loop.types.js";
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
export const loopCount = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/**
 * FeedbackMemory 的默认文案与派生模型：把反馈归并到规则，计算待审核数与读屏摘要。
 */
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { FeedbackMemoryLabels, MemoryFeedback, MemoryRule } from "./feedback-memory.types.js";
import { memoryColors } from "./feedback-memory.variants.js";

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export const DEFAULT_FEEDBACK_MEMORY_LABELS: FeedbackMemoryLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  loading: "Loading feedback memory",
  empty: "No feedback or rules yet",
  error: "Couldn't load feedback memory",
  retry: "Retry",
  title: "Feedback memory",
  feedbackHeading: "Your feedback",
  earlier: (count) => `+${count} earlier`,
  noFeedback: "No feedback yet",
  learnedHeading: (name) => (name ? `What ${name} learned` : "What was learned"),
  learningHeading: (name) => (name ? `${name} is learning` : "Learning"),
  newCount: (count) => `${count} new`,
  learningPlaceholder: "Learning from your feedback…",
  noRules: "No rules kept yet",
  becameRule: (rule) => `became the rule: ${rule}`,
  stillLearning: "still learning from it",
  notKept: "not kept",
  corrections: (count) => plural(count, "correction", "corrections"),
  newRule: "New",
  keep: "Keep",
  forget: "Forget",
  used: (count) => `Used ${count}×`,
  notUsed: "Not used yet",
  summaryKept: (count) => `${plural(count, "rule", "rules")} kept`,
  summaryLearning: (count) => `Learning from ${plural(count, "correction", "corrections")}`,
  summaryPending: (count) => `${count} new to review`,
};

export interface RuleRow {
  rule: MemoryRule;
  index: number;
  tone: string;
  count: number;
  pending: boolean;
}

function ruleRows(rules: readonly MemoryRule[]) {
  const lookup = new Map<string, RuleRow>();
  rules.forEach((rule, index) => {
    lookup.set(rule.id, {
      rule,
      index,
      tone: memoryColors[index % memoryColors.length]!,
      count: 0,
      pending: rule.state === "new",
    });
  });
  return lookup;
}

export function memoryModel(
  feedback: readonly MemoryFeedback[],
  rules: readonly MemoryRule[],
  limit: number,
  labels: FeedbackMemoryLabels,
) {
  const lookup = ruleRows(rules);
  let learning = 0;
  for (const item of feedback) {
    if (item.rule === undefined) {
      learning++;
      continue;
    }
    const row = lookup.get(item.rule);
    if (row) row.count++;
  }
  const rows = Array.from(lookup.values());
  const pending = rows.filter((row) => row.pending).length;
  const earlier = Math.max(0, feedback.length - Math.max(0, Math.floor(limit)));
  const notes = feedback
    .slice(earlier)
    .map((item) => ({ item, row: item.rule === undefined ? undefined : lookup.get(item.rule) }));
  const summary = [labels.summaryKept(rows.length - pending)];
  if (learning) summary.unshift(labels.summaryLearning(learning));
  if (pending) summary.push(labels.summaryPending(pending));
  return { notes, rows, earlier, learning, pending, summary: summary.join(", ") };
}
export type MemoryModel = ReturnType<typeof memoryModel>;

import type { MemoryFeedback, MemoryRule } from "./feedback-memory.types.js";
import { memoryColors } from "./feedback-memory.variants.js";

export type MemoryChoice = "kept" | "forgotten";
export interface RuleRow {
  rule: MemoryRule;
  index: number;
  tone: string;
  count: number;
  pending: boolean;
}

export function memoryModel(
  feedback: readonly MemoryFeedback[],
  rules: readonly MemoryRule[],
  limit: number,
  choices: ReadonlyMap<string, MemoryChoice>,
) {
  const lookup = new Map<string, RuleRow>();
  let pending = 0;
  rules.forEach((rule, index) => {
    const choice = choices.get(rule.id);
    if (choice === "forgotten") return;
    const review = rule.state === "new" && choice !== "kept";
    if (review) pending++;
    lookup.set(rule.id, {
      rule,
      index: lookup.size,
      tone: memoryColors[index % memoryColors.length]!,
      count: 0,
      pending: review,
    });
  });
  let learning = 0;
  for (const item of feedback) {
    if (item.rule === undefined) {
      learning++;
      continue;
    }
    const row = lookup.get(item.rule);
    if (row) row.count++;
  }
  const earlier = Math.max(0, feedback.length - Math.max(0, Math.floor(limit)));
  const notes = feedback
    .slice(earlier)
    .map((item) => ({ item, row: item.rule === undefined ? undefined : lookup.get(item.rule) }));
  const kept = lookup.size - pending;
  const summary = [`${kept} ${kept === 1 ? "rule" : "rules"} kept`];
  if (learning)
    summary.unshift(`Learning from ${learning} ${learning === 1 ? "correction" : "corrections"}`);
  if (pending) summary.push(`${pending} new to review`);
  return {
    notes,
    rows: Array.from(lookup.values()),
    earlier,
    learning,
    pending,
    summary: summary.join(", "),
  };
}
export type MemoryModel = ReturnType<typeof memoryModel>;

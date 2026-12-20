/**
 * DecisionTable 的默认文案与配置常量。
 */
import type { CSSProperties } from "react";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { RuleEvaluation } from "./decision-table.dmn.js";
import type { CheckSnapshot } from "./decision-table.state.js";
import type {
  DecisionHitPolicy,
  DecisionInput,
  DecisionOutput,
  DecisionRule,
  DecisionTableData,
  DecisionTableLabels,
} from "./decision-table.types.js";

const EMPTY_INPUTS: readonly DecisionInput[] = [];
const EMPTY_OUTPUTS: readonly DecisionOutput[] = [];
const EMPTY_RULES: readonly DecisionRule[] = [];

export const HIT_POLICY_LABELS: Record<DecisionHitPolicy, string> = {
  U: "Unique",
  F: "First",
  P: "Priority",
  A: "Any",
  C: "Collect",
};

export const DEFAULT_DECISION_TABLE_LABELS: DecisionTableLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "Decision table",
  noteColumn: "Note",
  hitPolicies: HIT_POLICY_LABELS,
  hitPolicyAria: (label) => `Hit policy ${label}`,
  hitPolicyTitle: (label) => `Hit policy: ${label}`,
  agentAria: (name) => `Agent: ${name}`,
  ruleCount: (count) => `${count} ${count === 1 ? "rule" : "rules"}`,
  unknownRequest: "Unknown request",
  ruleNumber: (index) => `Rule ${index}`,
  ruleMatched: (index) => `Rule ${index}, matched`,
  ruleMissed: (index) => `Rule ${index}, did not match`,
  ruleMatchesTag: "Matches",
  ruleMissesTag: "Doesn't match",
  anyCondition: "any",
  checkingRule: (current, total) => `Checking rule ${current} of ${total}…`,
  noRules: "No rules",
  noRequest: "No request",
  noRuleMatched: "No rule matched",
  matchedSingle: (index) => `Rule ${index}`,
  matchedMultiple: (indices) => `Rules ${indices.join(", ")}`,
  matchedAnnouncement: (ruleLabel) => `${ruleLabel} matched`,
  recent: "Recent",
  checkAgainAria: (name) => `Check ${name} again`,
  truthTrue: "true",
  truthFalse: "false",
  truthUnknown: "unknown",
};

export function mergeDecisionLabels(overrides?: Partial<DecisionTableLabels>): DecisionTableLabels {
  if (!overrides) return DEFAULT_DECISION_TABLE_LABELS;
  return {
    ...DEFAULT_DECISION_TABLE_LABELS,
    ...overrides,
    hitPolicies: {
      ...DEFAULT_DECISION_TABLE_LABELS.hitPolicies,
      ...overrides.hitPolicies,
    },
  };
}

export function resolvePolicy(policy: DecisionHitPolicy | undefined): DecisionHitPolicy {
  if (policy && Object.hasOwn(HIT_POLICY_LABELS, policy)) return policy;
  return "F";
}

function trackWeight(width: number | undefined): number {
  if (width === undefined) return 1;
  return Number.isFinite(width) && width > 0 ? Math.max(0.25, width) : 1;
}

export function buildDecisionGrid(
  inputs: readonly DecisionInput[],
  outputs: readonly DecisionOutput[],
): CSSProperties {
  const inputTracks = inputs.map((input) => `minmax(84px, ${trackWeight(input.width)}fr)`);
  const outputTracks = outputs.map((output) => `minmax(96px, ${trackWeight(output.width)}fr)`);
  const compact = ["34px", ...inputTracks, ...outputTracks];
  const full = [...compact, "minmax(140px, 1.25fr)"];
  const compactMin = 34 + inputs.length * 84 + outputs.length * 96;
  return {
    "--dt-cols": full.join(" "),
    "--dt-cols-compact": compact.join(" "),
    "--dt-min-full": `${compactMin + 140}px`,
    "--dt-min-compact": `${compactMin}px`,
  } as CSSProperties;
}

export function liveInputIndex(
  snapshot: CheckSnapshot,
  evaluations: readonly RuleEvaluation[],
): number | null {
  if (snapshot.phase !== "checking") return null;
  const index = snapshot.active ?? 0;
  const evaluation = evaluations[index];
  if (!evaluation || snapshot.rows[index] !== "now") return null;
  const revealed = snapshot.revealed[index] ?? 0;
  const stopAt = evaluation.matched
    ? evaluation.cells.length
    : Math.max(0, evaluation.firstFail + 1);
  return revealed < stopAt ? revealed : null;
}

const EMPTY_TABLE_DATA = {
  inputs: EMPTY_INPUTS,
  outputs: EMPTY_OUTPUTS,
  rules: EMPTY_RULES,
  request: undefined,
  history: undefined,
  hitPolicy: undefined,
  agent: undefined,
  version: undefined,
};

export function normalizeTableData(adapted: DecisionTableData | undefined) {
  if (!adapted) return EMPTY_TABLE_DATA;
  return {
    inputs: adapted.inputs,
    outputs: adapted.outputs,
    rules: adapted.rules,
    request: adapted.request,
    history: adapted.history,
    hitPolicy: adapted.hitPolicy,
    agent: adapted.agent,
    version: adapted.version,
  };
}

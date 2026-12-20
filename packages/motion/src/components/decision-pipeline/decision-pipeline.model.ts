import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  DecisionPipelineLabels,
  PipeActionStageId,
  PipeResult,
  PipeRun,
  PipeStep,
  PipeStepStatus,
} from "./decision-pipeline.types.js";

export const DEFAULT_DECISION_PIPELINE_LABELS: DecisionPipelineLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  loading: "Loading requests",
  empty: "No requests",
  error: "Could not load requests",
  retry: "Retry",
  kinds: { extract: "Extraction", check: "Fact check", infer: "Inference", route: "Decision" },
  statuses: { waiting: "waiting", working: "working", done: "done", skipped: "skipped" },
  request: "Request",
  input: "Input",
  inputWire: "text",
  received: "Received",
  passedOn: "Passed on",
  skipped: "Skipped",
  notInInput: "Not in input",
  result: "Result",
  asks: "Asks",
  calls: "Calls",
  answer: "Answer",
  working: "Working…",
  play: "Play",
  pause: "Pause",
  previous: "Previous",
  next: "Next",
  position: (index, total) => `${index} / ${total}`,
  summary: (calls, duration, cost) =>
    `${calls} ${calls === 1 ? "call" : "calls"} in ${duration} for ${cost}`,
  outcome: (title, action, status) => `${title}: ${action}, ${status} · `,
};

export const ACTION_STAGE: PipeActionStageId = "action";

export function pipeDuration(ms: number) {
  if (ms >= 60000) return (ms / 60000).toFixed(1) + " min";
  if (ms >= 1000) return (ms / 1000).toFixed(1) + " s";
  return ms.toFixed(2) + " ms";
}
export function pipeCost(value: number) {
  return (
    "$" +
    value.toLocaleString("en-US", {
      minimumFractionDigits: value >= 1 ? 2 : 5,
      maximumFractionDigits: value >= 1 ? 2 : 5,
    })
  );
}

/** 各部件共享的展示配置：文案与格式化 */
export interface PipeView {
  labels: DecisionPipelineLabels;
  formatDuration: (ms: number) => string;
  formatCost: (cost: number) => string;
}

export interface Stage {
  /** 步骤 id；最终动作节点为 "action" */
  id: string;
  label: string;
  kind: string;
  question?: string;
  value: string;
  wire: string;
  result?: PipeResult;
  status: PipeStepStatus;
  logo?: PipeRun["action"]["logo"];
}

function stageValues(
  result: PipeResult | undefined,
  progress: number,
  i: number,
  labels: DecisionPipelineLabels,
): Pick<Stage, "status" | "value" | "wire"> {
  if (!result) return { status: "skipped", value: labels.skipped, wire: labels.skipped };
  const status = progress > i ? "done" : progress === i ? "working" : "waiting";
  const value = result.missing ? labels.notInInput : result.value;
  return { status, value, wire: result.missing ? value : (result.wire ?? value) };
}

export function pipelineStages(
  run: PipeRun,
  steps: readonly PipeStep[],
  progress: number,
  labels: DecisionPipelineLabels,
) {
  const stages: Stage[] = steps.map((step, i) => {
    const result = Object.hasOwn(run.results, step.id) ? run.results[step.id] : undefined;
    return {
      id: step.id,
      label: step.label,
      kind: step.kind,
      question: result?.ask ?? step.ask,
      result,
      ...stageValues(result, progress, i, labels),
    };
  });
  const { action } = run;
  stages.push({
    id: ACTION_STAGE,
    label: action.label,
    kind: action.person ? "review" : "action",
    logo: action.logo,
    question: action.via,
    value: action.status,
    status: progress >= steps.length ? "done" : "waiting",
    wire: String(stages.filter((stage) => stage.result).length),
  });
  return stages;
}

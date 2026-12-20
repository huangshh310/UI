/**
 * TaintFlow 的默认文案与污染传播分析。
 */
import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { TaintFlowLabels, TaintMessage, TaintParticipant } from "./taint-flow.types.js";

export const DEFAULT_TAINT_FLOW_LABELS: TaintFlowLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无调用链路",
  title: "污染链路",
  region: "污染传播时序图",
  taintedFrom: (step) => `自第 ${step} 步起受污染`,
  stepSuffix: (step) => `，第 ${step} 步`,
  blockedSuffix: "，已被护栏拦截",
  taintedSuffix: "，受污染",
  badgeBlocked: "已拦截",
  badgeTainted: "受污染",
  badgeClean: "正常",
  detailHeading: (step, from, to) => `第 ${step} 步 · ${from} → ${to}`,
  taintSource: (step, source) => `污染源：第 ${step} 步 · ${source}`,
  guard: "安全护栏",
  blockedReason: "检测到外部注入指令试图越权执行，已拦截该调用。",
  closeDetail: "关闭步骤详情",
};

export interface AnalyzedStep {
  msg: TaintMessage;
  stepNum: number;
  tainted: boolean;
  blocked: boolean;
  blockReason: string | null;
}

export interface TaintAnalysis {
  steps: AnalyzedStep[];
  taintedActors: Set<string>;
  firstTaintStep: number | null;
  taintSourceName: string | null;
}

/** 按消息顺序传播污染：不可信来源或受污染参与方发出的消息会污染接收方，被拦截的消息不传播 */
export function analyzeTaintFlow(
  participants: readonly TaintParticipant[],
  messages: readonly TaintMessage[],
): TaintAnalysis {
  const actorMap = new Map(participants.map((p) => [p.id, p]));
  const taintedActors = new Set(participants.filter((p) => p.untrusted).map((p) => p.id));
  let firstTaintStep: number | null = null;
  let taintSourceName: string | null = null;
  const steps: AnalyzedStep[] = [];

  messages.forEach((msg, i) => {
    const stepNum = i + 1;
    const isTainted = Boolean(msg.tainted) || taintedActors.has(msg.from);
    if (isTainted) {
      if (firstTaintStep === null) {
        firstTaintStep = stepNum;
        taintSourceName = actorMap.get(msg.from)?.name ?? msg.from;
      }
      if (!msg.blocked) taintedActors.add(msg.to);
    }
    const blocked = Boolean(msg.blocked);
    const blockReason = typeof msg.blocked === "string" ? msg.blocked : null;
    steps.push({ msg, stepNum, tainted: isTainted, blocked, blockReason });
  });

  return { steps, taintedActors, firstTaintStep, taintSourceName };
}

import type { AgentTrailData, AgentTrailStep, AgentTrailSubstep } from "@matt-ui/motion";

const PATCH_SUBSTEPS: readonly Omit<AgentTrailSubstep, "state">[] = [
  { id: "sub-locate", title: "定位空购物车分支", detail: "cart.ts:142" },
  { id: "sub-guard", title: "补充空态守卫与单测", detail: "+18 −3" },
  { id: "sub-test", title: "运行结算回归测试", detail: "214/214" },
  { id: "sub-a11y", title: "核对无障碍焦点流", detail: "0 errors" },
];

const buildPatchSubsteps = (activeIdx: number): readonly AgentTrailSubstep[] =>
  PATCH_SUBSTEPS.map((item, idx) => ({
    ...item,
    state: idx < activeIdx ? "done" : idx === activeIdx ? "running" : "pending",
  }));

const DONE_PREFIX: readonly AgentTrailStep[] = [
  {
    id: "read-ticket",
    title: "读取缺陷工单",
    state: "done",
    tool: "工单系统",
    toolKind: "ticket",
    ms: 8000,
  },
  {
    id: "repro-crash",
    title: "在预览环境复现崩溃",
    state: "done",
    tool: "预览环境",
    toolKind: "preview",
    ms: 34000,
  },
];

const GATE_ASK =
  "将推送修复分支 fix/empty-cart-guard，向主干提交合并请求并关联 214 条通过的回归测试记录。";

export type TrailDecision = "none" | "approved" | "declined";

function buildGateStep(stage: number, decision: TrailDecision): AgentTrailStep {
  if (stage < 5) {
    return {
      id: "open-pr",
      title: "提交合并请求",
      state: "pending",
      tool: "代码仓库",
      toolKind: "repo",
      gate: true,
      ask: GATE_ASK,
    };
  }
  if (decision === "approved") {
    return {
      id: "open-pr",
      title: "提交合并请求",
      state: "done",
      tool: "代码仓库",
      toolKind: "repo",
      gate: true,
      ms: 6000,
    };
  }
  if (decision === "declined") {
    return {
      id: "open-pr",
      title: "提交合并请求",
      state: "declined",
      tool: "代码仓库",
      toolKind: "repo",
      gate: true,
    };
  }
  return {
    id: "open-pr",
    title: "提交合并请求",
    state: "waiting",
    tool: "代码仓库",
    toolKind: "repo",
    gate: true,
    ask: GATE_ASK,
  };
}

export function buildCheckoutTrailStage(
  stage: number,
  decision: TrailDecision = "none",
): AgentTrailData {
  const patchDone = stage >= 4;
  const noteDone = stage >= 5;
  const patchStep: AgentTrailStep = {
    id: "patch-checkout",
    title: "修复结算页表单",
    state: patchDone ? "done" : "running",
    tool: "代码仓库",
    toolKind: "repo",
    statusText: "编辑中",
    ms: patchDone ? 64000 : 12000 + stage * 8000,
    substeps: buildPatchSubsteps(patchDone ? PATCH_SUBSTEPS.length : Math.min(stage, 3)),
  };
  const noteStep: AgentTrailStep = {
    id: "write-note",
    title: "整理变更说明",
    state: noteDone ? "done" : stage === 4 ? "running" : "pending",
    tool: "知识库",
    toolKind: "docs",
    statusText: "撰写中",
    ms: noteDone ? 11000 : 4000,
  };

  return {
    title: "修复结算页空购物车崩溃",
    agent: { name: "代码助手" },
    steps: [...DONE_PREFIX, patchStep, noteStep, buildGateStep(stage, decision)],
  };
}

export const CHECKOUT_TRAIL_SAMPLE: AgentTrailData = buildCheckoutTrailStage(1);

export const FOLDED_SUBSTEPS_TRAIL: AgentTrailData = {
  title: "批处理回归验证",
  agent: { name: "代码助手" },
  live: false,
  steps: [
    {
      id: "prepare",
      title: "拉取基线依赖快照",
      state: "done",
      tool: "代码仓库",
      toolKind: "repo",
      ms: 5000,
    },
    {
      id: "suite",
      title: "执行跨包回归测试",
      state: "running",
      tool: "预览环境",
      toolKind: "preview",
      statusText: "校验中",
      ms: 48000,
      substeps: [
        { id: "f1", title: "tokens 对比度校验", detail: "42/42", state: "done" },
        { id: "f2", title: "utils 单元测试", detail: "18/18", state: "done" },
        { id: "f3", title: "表单组件无障碍校验", detail: "64/64", state: "done" },
        { id: "f4", title: "弹窗焦点陷阱检查", detail: "29/29", state: "done" },
        { id: "f5", title: "结算页空态回归用例", detail: "214/214", state: "running" },
        { id: "f6", title: "订单详情快照校验", detail: "待执行", state: "pending" },
        { id: "f7", title: "消费方构建体积校验", detail: "待执行", state: "pending" },
        { id: "f8", title: "Registry 清单一致性核对", detail: "待执行", state: "pending" },
      ],
    },
    {
      id: "publish-report",
      title: "归档质量报告",
      state: "pending",
      tool: "知识库",
      toolKind: "docs",
      gate: true,
    },
  ],
};

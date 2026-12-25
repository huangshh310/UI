import type { ExperimentCardData } from "@matt-ui/motion";

export const SIGNUP_EXPERIMENT_DATA: ExperimentCardData = {
  title: "注册主按钮文案实验",
  status: { label: "运行中", tone: "green" },
  note: "第 9 / 14 天",
  metrics: [
    { id: "conversion", label: "转化率", format: (value) => `${value.toFixed(1)}%` },
    { id: "revenue", label: "客单营收", format: (value) => `¥${value.toFixed(2)}` },
    {
      id: "bounce",
      label: "跳出率",
      lowerIsBetter: true,
      format: (value) => `${value.toFixed(1)}%`,
    },
  ],
  variants: [
    {
      id: "a",
      key: "A",
      name: "免费试用 14 天",
      control: true,
      visitors: 4790,
      values: { conversion: 4.2, revenue: 18.4, bounce: 41.3 },
    },
    {
      id: "b",
      key: "B",
      name: "立即免费体验",
      visitors: 4812,
      values: { conversion: 4.7, revenue: 19.1, bounce: 38.2 },
      confidence: { conversion: 96, revenue: 81, bounce: 93 },
    },
    {
      id: "c",
      key: "C",
      name: "零成本开启工作区",
      visitors: 4755,
      values: { conversion: 4.0, revenue: 21.6, bounce: 43.9 },
      confidence: { conversion: 62, revenue: 97, bounce: 71 },
    },
  ],
};

export interface ExperimentPlatformPayload {
  expTitle: string;
  phaseLabel: string;
  stage: "running" | "paused";
  arms: {
    code: string;
    label: string;
    isBaseline?: boolean;
    uv: number;
    activationPct: number;
    retentionPct: number;
    latencyMs: number;
    confidence?: { activation: number; retention: number; latency: number };
  }[];
}

export const REMOTE_EXPERIMENT_PAYLOAD: ExperimentPlatformPayload = {
  expTitle: "工作台新手引导路径实验",
  phaseLabel: "第 6 / 10 天",
  stage: "running",
  arms: [
    {
      code: "A",
      label: "分步表单引导",
      isBaseline: true,
      uv: 3120,
      activationPct: 34.5,
      retentionPct: 28.4,
      latencyMs: 620,
    },
    {
      code: "B",
      label: "模板一键起步",
      uv: 3185,
      activationPct: 41.2,
      retentionPct: 33.1,
      latencyMs: 540,
      confidence: { activation: 98, retention: 92, latency: 95 },
    },
    {
      code: "C",
      label: "对话式智能配置",
      uv: 3090,
      activationPct: 38.9,
      retentionPct: 35.6,
      latencyMs: 685,
      confidence: { activation: 87, retention: 96, latency: 74 },
    },
  ],
};

export function toExperimentCardData(source: ExperimentPlatformPayload): ExperimentCardData {
  return {
    title: source.expTitle,
    status: {
      label: source.stage === "running" ? "运行中" : "已暂停",
      tone: source.stage === "running" ? "green" : "amber",
    },
    note: source.phaseLabel,
    metrics: [
      { id: "activation", label: "激活率", format: (value) => `${value.toFixed(1)}%` },
      { id: "retention", label: "次周留存", format: (value) => `${value.toFixed(1)}%` },
      {
        id: "latency",
        label: "首屏耗时",
        lowerIsBetter: true,
        format: (value) => `${Math.round(value)}ms`,
      },
    ],
    variants: source.arms.map((arm) => ({
      id: arm.code.toLowerCase(),
      key: arm.code,
      name: arm.label,
      control: arm.isBaseline,
      visitors: arm.uv,
      values: {
        activation: arm.activationPct,
        retention: arm.retentionPct,
        latency: arm.latencyMs,
      },
      confidence: arm.confidence
        ? {
            activation: arm.confidence.activation,
            retention: arm.confidence.retention,
            latency: arm.confidence.latency,
          }
        : undefined,
    })),
  };
}

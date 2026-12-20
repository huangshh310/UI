"use client";

import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import type { AgentLoopData, LoopArtifact, LoopBack, LoopStep } from "@matt-ui/motion";
import {
  ChromeLogo,
  DesktopCheckoutMock,
  GitHubLogo,
  LinearLogo,
  MobileCheckoutMock,
  NotionLogo,
  SentryLogo,
  VercelLogo,
} from "./marks";

export const DEV_LOOP_STEPS: LoopStep[] = [
  {
    id: "plan",
    label: "Plan",
    status: "done",
    agent: { id: "planner", name: "规划助手" },
    model: "Opus 5.5",
    logo: <Claude size={12} />,
    summary: "将优惠券需求拆成 4 处改动",
    time: 66_000,
    tokens: 15_400,
    tools: [
      { name: "Linear", description: "需求工单", logo: <LinearLogo /> },
      { name: "Notion", description: "产品规格", logo: <NotionLogo /> },
    ],
  },
  {
    id: "build",
    label: "Build",
    status: "running",
    agent: { id: "builder", name: "开发助手" },
    model: "GPT-5.1 Codex",
    logo: <OpenAI size={12} />,
    summary: "补齐无效优惠码的错误提示状态",
    time: 59_000,
    tokens: 31_376,
    progress: 0.4,
    tools: [
      { name: "GitHub", description: "代码仓库", logo: <GitHubLogo /> },
      { name: "Vercel", description: "预览部署", logo: <VercelLogo /> },
    ],
  },
  {
    id: "qa",
    label: "QA",
    status: "queued",
    agent: { id: "qa", name: "测试助手" },
    model: "Gemini 3 Pro",
    logo: <Gemini size={12} />,
    summary: "6 项浏览器用例待复测",
    time: 177_000,
    tokens: 53_200,
    tools: [
      { name: "Chrome", description: "端到端回归", logo: <ChromeLogo /> },
      { name: "Vercel", description: "预览环境", logo: <VercelLogo /> },
    ],
  },
  {
    id: "review",
    label: "Review",
    status: "queued",
    agent: { id: "reviewer", name: "评审助手" },
    model: "Sonnet 5.5",
    logo: <Claude size={12} />,
    summary: "要求补全异常态与边界单测",
    time: 74_000,
    tokens: 13_100,
    tools: [{ name: "GitHub", description: "Pull Request", logo: <GitHubLogo /> }],
  },
  {
    id: "security",
    label: "Security",
    status: "queued",
    agent: { id: "security", name: "安全助手" },
    model: "Haiku 5.5",
    logo: <Claude size={12} />,
    tools: [
      { name: "Sentry", description: "近期报错", logo: <SentryLogo /> },
      { name: "GitHub", description: "依赖扫描", logo: <GitHubLogo /> },
    ],
  },
];

export const DEV_LOOP_BACKS: LoopBack[] = [
  {
    from: "qa",
    to: "build",
    label: "检查未通过",
    count: 2,
    reasons: ["375px 下支付按钮压住页脚", "合计金额差 1 分"],
  },
  {
    from: "review",
    to: "build",
    label: "修改意见",
    count: 1,
    reasons: ["无效优惠码缺少错误状态提示"],
  },
  {
    from: "security",
    to: "build",
    label: "安全漏洞",
    count: 0,
  },
];

export const DEV_LOOP_ARTIFACTS: LoopArtifact[] = [
  {
    id: "s1",
    kind: "screenshot",
    title: "Checkout · 375px",
    step: "qa",
    status: "pass",
    detail: "QA · iPhone 15 视口 · Chrome",
    logo: <ChromeLogo />,
    preview: <MobileCheckoutMock />,
  },
  {
    id: "s2",
    kind: "screenshot",
    title: "Checkout · 1440px",
    step: "qa",
    status: "pass",
    detail: "QA · 桌面端视口 · Chrome",
    logo: <ChromeLogo />,
    preview: <DesktopCheckoutMock />,
  },
  {
    id: "s3",
    kind: "screenshot",
    title: "Coupon applied",
    step: "qa",
    status: "fail",
    detail: "QA · 无效优惠码用例 · Chrome",
    logo: <ChromeLogo />,
    preview: <DesktopCheckoutMock error />,
  },
  {
    id: "l1",
    kind: "log",
    title: "Build log",
    step: "build",
    status: "pass",
    detail: "Build · Vite 生产构建 · Vercel",
    logo: <VercelLogo />,
    lines: [
      "vite v7.2 building for production…",
      "✓ 412 modules transformed",
      "dist/checkout.js   48.2 kB",
      "✓ built in 3.8s",
    ],
  },
  {
    id: "l2",
    kind: "log",
    title: "Security scan",
    step: "security",
    status: "pending",
    detail: "Security · 等待本轮构建完成",
    logo: <GitHubLogo />,
    lines: ["$ pnpm audit --prod", "等待安全扫描启动"],
  },
];

export const DEV_LOOP_DATA: AgentLoopData = {
  steps: DEV_LOOP_STEPS,
  loops: DEV_LOOP_BACKS,
  artifacts: DEV_LOOP_ARTIFACTS,
  activeLoop: "qa>build",
};

export interface PipelineRunResponse {
  runId: string;
  stages: {
    key: string;
    title: string;
    phase: "queued" | "running" | "done" | "failed";
    note: string;
    elapsedMs: number;
    tokenCount: number;
  }[];
  rollbacks: { fromKey: string; toKey: string; tag: string; attempts: number; notes: string[] }[];
}

export const PIPELINE_API_RESPONSE: PipelineRunResponse = {
  runId: "run_9021",
  stages: [
    {
      key: "spec",
      title: "Spec",
      phase: "done",
      note: "已确认接口契约与错误码",
      elapsedMs: 24_000,
      tokenCount: 8_400,
    },
    {
      key: "code",
      title: "Code",
      phase: "done",
      note: "完成支付回调幂等校验",
      elapsedMs: 42_000,
      tokenCount: 19_200,
    },
    {
      key: "verify",
      title: "Verify",
      phase: "running",
      note: "执行集成用例与契约检查",
      elapsedMs: 16_000,
      tokenCount: 6_100,
    },
  ],
  rollbacks: [
    {
      fromKey: "verify",
      toKey: "code",
      tag: "单测回归",
      attempts: 1,
      notes: ["重放请求未返回原交易号"],
    },
  ],
};

export const toAgentLoopData = (res: PipelineRunResponse): AgentLoopData => ({
  steps: res.stages.map((stage) => ({
    id: stage.key,
    label: stage.title,
    status: stage.phase,
    summary: stage.note,
    time: stage.elapsedMs,
    tokens: stage.tokenCount,
    progress: stage.phase === "running" ? 0.65 : undefined,
  })),
  loops: res.rollbacks.map((item) => ({
    from: item.fromKey,
    to: item.toKey,
    label: item.tag,
    count: item.attempts,
    reasons: item.notes,
  })),
  activeLoop: "verify>code",
});

"use client";
import { useEffect, useState } from "react";
import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import { AgentLoop, type LoopArtifact, type LoopBack, type LoopStep } from "@matt-ui/motion";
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

const baseSteps: LoopStep[] = [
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

const loops: LoopBack[] = [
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

const artifacts: LoopArtifact[] = [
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

export function AgentLoopBasic() {
  const [progress, setProgress] = useState(0.4);
  useEffect(() => {
    if (
      typeof matchMedia === "function" &&
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setProgress((value) => (value >= 0.92 ? 0.22 : Math.round((value + 0.08) * 100) / 100));
    }, 1400);
    return () => window.clearInterval(timer);
  }, []);

  const steps = baseSteps.map((step) => (step.id === "build" ? { ...step, progress } : step));

  return (
    <div className="w-full max-w-[860px] rounded-3xl bg-muted/45 p-4 sm:p-6">
      <AgentLoop
        title="Dev loop"
        subtitle="shop · feat/coupons"
        logo={<GitHubLogo />}
        steps={steps}
        loops={loops}
        activeLoop="qa>build"
        artifacts={artifacts}
      />
    </div>
  );
}

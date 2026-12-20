import type { PromptHistoryData, PromptTurn } from "@matt-ui/ui";

export const INITIAL_TURNS: PromptTurn[] = [
  {
    id: "t1",
    prompt: "起草新版发布公告邮件",
    status: "done",
    files: ["launch-email.docx"],
    cost: 0.03,
  },
  {
    id: "t2",
    parent: "t1",
    prompt: "改成偏技术产品经理的克制语气",
    status: "done",
    files: ["launch-email.docx", "changelog.md"],
    cost: 0.03,
  },
  {
    id: "t3",
    parent: "t2",
    prompt: "补充延迟与吞吐量基准表格",
    status: "done",
    files: ["benchmarks.xlsx"],
    cost: 0.02,
  },
  {
    id: "t4",
    parent: "t1",
    prompt: "语气更轻松活泼，附带首图设计建议",
    status: "done",
    files: ["launch-email.docx", "Email header.fig"],
    cost: 0.03,
  },
  {
    id: "t5",
    parent: "t4",
    prompt: "压缩正文至 150 字以内并突出免费试用",
    status: "done",
    files: ["launch-email.docx", "hero-copy.pdf", "assets/"],
    cost: 0.04,
  },
];

export const CLASSIC_TURNS: PromptTurn[] = [
  {
    id: "c1",
    prompt: "初始化结账服务集成测试脚手架",
    status: "done",
    files: ["checkout.spec.ts", "fixtures/"],
    cost: 0.04,
  },
  {
    id: "c2",
    parent: "c1",
    prompt: "使用固定等待时间重试失败用例",
    status: "stopped",
    files: ["checkout.spec.ts"],
    cost: 0.02,
  },
  {
    id: "c3",
    parent: "c1",
    prompt: "注入确定性支付接口桩并校验幂等性",
    status: "writing",
    files: ["payment-stub.ts", "checkout.spec.ts"],
    cost: 0.03,
  },
];

export const WORKSPACE_TURNS: PromptTurn[] = [
  {
    id: "w1",
    prompt: "重构模型路由器流光路径动画为逐帧驱动",
    status: "done",
    files: ["model-router.flow.tsx", "model-router.streaks.ts"],
    cost: 0.05,
    model: "Claude Opus 5.5",
  },
  {
    id: "w2",
    parent: "w1",
    prompt: "使用 CSS keyframes 驱动单条短线",
    status: "done",
    files: ["model-router.variants.ts"],
    cost: 0.02,
    model: "GPT-5.5",
  },
  {
    id: "w3",
    parent: "w1",
    prompt: "使用 12 层同心渐变流光与按占比加权生成脉冲",
    status: "done",
    files: ["model-router.streaks.ts", "model-router.variants.ts"],
    cost: 0.04,
    model: "Claude Opus 5.5",
  },
  {
    id: "w4",
    parent: "w3",
    prompt: "补充 360px 窄屏无横向溢出端到端断言",
    status: "failed",
    files: ["model-router.spec.ts"],
    cost: 0.02,
    model: "Gemini 3 Flash",
  },
];

export interface ThreadApiResponse {
  currentNodeId: string;
  entries: {
    key: string;
    previousKey?: string;
    message: string;
    state: "done" | "failed" | "stopped";
    artifacts?: string[];
    usd?: number;
  }[];
}

export const RAW_THREAD_RESPONSE: ThreadApiResponse = {
  currentNodeId: "r3",
  entries: [
    {
      key: "r1",
      message: "Draft the API changelog for v2.4",
      state: "done",
      artifacts: ["CHANGELOG.md"],
      usd: 0.03,
    },
    {
      key: "r2",
      previousKey: "r1",
      message: "Group breaking changes under migration notes",
      state: "stopped",
      artifacts: ["CHANGELOG.md"],
      usd: 0.01,
    },
    {
      key: "r3",
      previousKey: "r1",
      message: "Highlight SDK migration snippets and deprecation timelines",
      state: "done",
      artifacts: ["CHANGELOG.md", "docs/migration.mdx"],
      usd: 0.04,
    },
  ],
};

export const toPromptHistory = (res: ThreadApiResponse): PromptHistoryData => ({
  head: res.currentNodeId,
  turns: res.entries.map((entry) => ({
    id: entry.key,
    parent: entry.previousKey,
    prompt: entry.message,
    status: entry.state,
    files: entry.artifacts,
    cost: entry.usd,
  })),
});

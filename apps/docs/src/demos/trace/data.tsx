/**
 * Trace 示例数据：智能体运行、CI 流水线与并行子代理的步骤节点，以及 adapter 示例用的后端原始结构。
 */
import type { TraceNode, TraceStatus } from "@matt-ui/ui";

const DIFF_LINES = [
  { sign: "-", tone: "text-destructive", text: "  expect(total).toBe(1200)" },
  { sign: "+", tone: "text-success", text: "  expect(total).toBe(1280)" },
  { sign: " ", tone: "text-muted-foreground", text: "  // 含新版服务费 80 元" },
];

const DiffDetail = () => (
  <div className="overflow-hidden rounded-lg border border-solid border-border/70 bg-secondary/40 font-mono text-[11px] leading-relaxed">
    <div className="border-b border-solid border-border/60 px-2.5 py-1 text-muted-foreground">
      checkout.test.ts · 断言修正
    </div>
    {DIFF_LINES.map((line) => (
      <div key={line.text} className={`px-2.5 ${line.tone}`}>
        {line.sign} {line.text}
      </div>
    ))}
  </div>
);

const TEST_LOG = (
  <div className="rounded-lg border border-solid border-destructive/25 bg-destructive/6 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed">
    <p className="text-destructive">✕ 结算页 › 满减后合计金额 › 期望 1280 实得 1200</p>
    <p className="text-destructive">✕ 结算页 › 运费模板 › 期望免邮实收 12</p>
    <p className="text-muted-foreground">2 failed · 14 passed · 耗时 3.8s</p>
  </div>
);

const SEARCH_DETAIL = (
  <div className="flex flex-col gap-0.5 font-mono text-[11px]">
    <span className="text-muted-foreground">匹配「结算 / checkout」共 3 个文件：</span>
    <span>apps/shop/checkout.tsx · src/lib/pricing.ts · tests/checkout.test.ts</span>
  </div>
);

export const AGENT_RUN_NODES: TraceNode[] = [
  { id: "search", title: "语义搜索相关代码", status: "success", detail: SEARCH_DETAIL },
  { id: "read", title: "读取 pricing.ts 与 checkout.tsx", status: "success" },
  { id: "test-1", title: "运行 checkout 测试套件", status: "failed", detail: TEST_LOG },
  {
    id: "fix",
    title: "修正断言并加入服务费",
    status: "running",
    detail: <DiffDetail />,
    defaultExpanded: true,
  },
  { id: "test-2", title: "重新运行测试套件", status: "pending" },
  { id: "commit", title: "提交修复并生成摘要", status: "pending" },
];

export const BUILD_LOG = (
  <div className="rounded-lg border border-solid border-border/70 bg-secondary/40 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-muted-foreground">
    <p>▸ vite build --mode production</p>
    <p>✓ 1,284 modules transformed in 6.2s</p>
    <p>dist/assets/index-8f3a.js · 142.6 kB · gzip 46.1 kB</p>
  </div>
);

export const FAILED_LOG = (
  <div className="rounded-lg border border-solid border-destructive/25 bg-destructive/6 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed">
    <p className="text-destructive">✕ api-contract › 订单列表分页 › 响应缺少 total 字段</p>
    <p className="text-muted-foreground">at packages/api/tests/contract/orders.test.ts:42</p>
    <p className="text-muted-foreground">1 failed · 96 passed · 耗时 11.4s</p>
  </div>
);

export const PASS_LOG = (
  <div className="rounded-lg border border-solid border-success/25 bg-success/8 px-2.5 py-1.5 font-mono text-[11px] leading-relaxed text-muted-foreground">
    <p className="text-success">✓ 97 passed · 0 failed · 耗时 9.7s</p>
  </div>
);

const SUBAGENT_DETAIL = (
  <div className="flex flex-col gap-0.5 font-mono text-[11px] text-muted-foreground">
    <span>已读取 src/components/trace/trace.tsx（169 行）</span>
    <span>正在比对状态徽章与层级线的 Token 使用…</span>
  </div>
);

export const SUBAGENT_NODES: TraceNode[] = [
  { id: "plan", title: "拆解评审任务为三个维度", status: "success" },
  {
    id: "swarm",
    title: "并行调度 3 个评审子代理",
    status: "running",
    defaultExpanded: true,
    children: [
      {
        id: "agent-a11y",
        title: "子代理 · 无障碍审查",
        status: "running",
        detail: SUBAGENT_DETAIL,
      },
      { id: "agent-token", title: "子代理 · Token 合规审查", status: "success" },
      { id: "agent-perf", title: "子代理 · 渲染性能审查", status: "pending" },
    ],
  },
  { id: "merge", title: "汇总审查结论并分级", status: "pending" },
  { id: "report", title: "输出评审报告", status: "pending" },
];

/** 后端 CI 接口返回的原始结构：字段命名由后端决定 */
export interface PipelineResponse {
  pipeline: string;
  jobs: {
    key: string;
    name: string;
    state: "queued" | "in_progress" | "passed" | "failed";
    log?: string[];
    steps?: PipelineResponse["jobs"];
  }[];
}

export const PIPELINE_RESPONSE: PipelineResponse = {
  pipeline: "release · #212",
  jobs: [
    { key: "checkout", name: "Checkout", state: "passed" },
    {
      key: "matrix",
      name: "Test matrix",
      state: "failed",
      steps: [
        { key: "node-20", name: "Node 20", state: "passed" },
        {
          key: "node-22",
          name: "Node 22",
          state: "failed",
          log: ["✕ fetch polyfill missing in node:test", "1 failed · 212 passed"],
        },
      ],
    },
    { key: "publish", name: "Publish to npm", state: "queued" },
  ],
};

const STATE_TO_STATUS: Record<PipelineResponse["jobs"][number]["state"], TraceStatus> = {
  queued: "pending",
  in_progress: "running",
  passed: "success",
  failed: "failed",
};

/** adapter：把后端 jobs 递归转换为 TraceNode[]，日志行渲染为详情 */
export const toTraceNodes = (jobs: PipelineResponse["jobs"]): TraceNode[] =>
  jobs.map((job) => ({
    id: job.key,
    title: job.name,
    status: STATE_TO_STATUS[job.state],
    detail: job.log ? (
      <div className="font-mono text-[11px] leading-relaxed">
        {job.log.map((line) => (
          <p key={line} className="m-0">
            {line}
          </p>
        ))}
      </div>
    ) : undefined,
    children: job.steps ? toTraceNodes(job.steps) : undefined,
  }));

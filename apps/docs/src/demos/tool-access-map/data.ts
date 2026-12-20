import type { AccessTool, MapAgent, ToolAccessMapData } from "@matt-ui/motion";

export const DEMO_TOOLS: readonly AccessTool[] = [
  { id: "github", name: "GitHub", description: "仓库提交与 PR 审查" },
  { id: "terminal", name: "Terminal", description: "受控沙箱构建与测试命令" },
  { id: "stripe", name: "Stripe", description: "账单与支付接口查询" },
  { id: "db", name: "Database", description: "只读分析数据库检索" },
  { id: "search", name: "Web Search", description: "外部文档与公告检索" },
  { id: "notion", name: "Notion", description: "团队知识库与设计文档" },
  { id: "slack", name: "Slack", description: "频道告警与值守通知" },
  { id: "crm", name: "CRM", description: "企业客户记录同步" },
];

export const DEMO_AGENTS: readonly MapAgent[] = [
  {
    id: "coder",
    name: "编码代理",
    model: "Sonnet 4.5",
    status: "running",
    task: "重构计费页并串联结账回调校验",
    tools: [
      {
        id: "github",
        calls: [
          {
            id: "g1",
            status: "done",
            input: { repo: "billing-web", pr: 418 },
            output: { files: 6 },
            at: "10:12",
            durationMs: 520,
          },
        ],
      },
      {
        id: "terminal",
        calls: [
          {
            id: "t1",
            status: "failed",
            input: { cmd: "pnpm test:checkout" },
            error: "签名密钥环境变量缺失",
            at: "10:13",
            durationMs: 890,
          },
        ],
      },
      {
        id: "stripe",
        calls: [
          {
            id: "s1",
            status: "done",
            input: { api: "checkout.sessions.list" },
            output: { count: 12 },
            at: "10:14",
            durationMs: 730,
          },
        ],
      },
      {
        id: "db",
        calls: [
          {
            id: "d1",
            status: "done",
            input: { sql: "SELECT status FROM invoices LIMIT 5" },
            output: { rows: 5 },
            at: "10:15",
            durationMs: 280,
          },
        ],
      },
      { id: "search" },
    ],
  },
  {
    id: "research",
    name: "研究代理",
    model: "Opus 4.1",
    status: "done",
    task: "汇总近 30 天支付异常工单根因",
    tools: [
      {
        id: "search",
        calls: [
          {
            id: "r1",
            status: "done",
            input: { q: "webhook retry" },
            output: { hits: 9 },
            durationMs: 410,
          },
        ],
      },
      {
        id: "notion",
        calls: [
          {
            id: "r2",
            status: "done",
            input: { page: "incident-log" },
            output: { sections: 4 },
            durationMs: 360,
          },
        ],
      },
      {
        id: "slack",
        calls: [
          {
            id: "r3",
            status: "done",
            input: { channel: "#payments" },
            output: { messages: 24 },
            durationMs: 290,
          },
        ],
      },
      { id: "db" },
    ],
  },
];

export const TOOL_ACCESS_BASIC_DATA: ToolAccessMapData = {
  agents: DEMO_AGENTS,
  tools: DEMO_TOOLS,
};

export const TOOL_ACCESS_CLASSIC_DATA: ToolAccessMapData = {
  tools: [
    { id: "lint", name: "run_lint", description: "静态规则校验" },
    { id: "test", name: "run_tests", description: "执行集成测试套件" },
  ],
  agents: [
    {
      id: "qa",
      name: "质量代理",
      model: "Haiku 4.5",
      status: "done",
      task: "变更前自动化验收",
      tools: [
        {
          id: "lint",
          calls: [
            {
              id: "q1",
              status: "done",
              input: { target: "packages/motion" },
              output: { errors: 0 },
              durationMs: 210,
            },
          ],
        },
        {
          id: "test",
          calls: [
            {
              id: "q2",
              status: "done",
              input: { suite: "unit" },
              output: { passed: 42 },
              durationMs: 1450,
            },
          ],
        },
      ],
    },
  ],
};

export interface PolicyMatrixResponse {
  catalog: { key: string; displayName: string }[];
  principals: {
    uid: string;
    name: string;
    runtime: string;
    state: "running" | "done" | "waiting";
    goal: string;
    grants: {
      toolKey: string;
      traces?: { traceId: string; ok: boolean; args: Record<string, unknown>; ms: number }[];
    }[];
  }[];
}

export const POLICY_MATRIX_RESPONSE: PolicyMatrixResponse = {
  catalog: [
    { key: "git", displayName: "Git Repository" },
    { key: "sql", displayName: "Analytics SQL" },
    { key: "slack", displayName: "Slack Alerts" },
    { key: "cloud", displayName: "Cloud Deploy" },
  ],
  principals: [
    {
      uid: "ops-bot",
      name: "Release Bot",
      runtime: "Sonnet 4.5",
      state: "running",
      goal: "Verify release checklist and publish canary tag",
      grants: [
        {
          toolKey: "git",
          traces: [{ traceId: "tr-1", ok: true, args: { branch: "release/v2.4" }, ms: 340 }],
        },
        {
          toolKey: "slack",
          traces: [{ traceId: "tr-2", ok: true, args: { channel: "#releases" }, ms: 190 }],
        },
      ],
    },
  ],
};

export const toToolAccessMapData = (res: PolicyMatrixResponse): ToolAccessMapData => ({
  tools: res.catalog.map((t) => ({ id: t.key, name: t.displayName })),
  agents: res.principals.map((p) => ({
    id: p.uid,
    name: p.name,
    model: p.runtime,
    status: p.state,
    task: p.goal,
    tools: p.grants.map((g) => ({
      id: g.toolKey,
      calls: g.traces?.map((tr) => ({
        id: tr.traceId,
        status: tr.ok ? "done" : "failed",
        input: tr.args,
        output: tr.ok ? { status: "ok" } : undefined,
        durationMs: tr.ms,
      })),
    })),
  })),
});

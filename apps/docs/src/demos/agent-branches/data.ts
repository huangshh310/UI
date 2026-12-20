import type { AgentBranchesData } from "@matt-ui/ui";

export const Q4_REPORT_BRANCHES: AgentBranchesData = {
  duration: 64,
  agents: [
    { id: "lead", name: "报告主笔", base: 3000 },
    { id: "market", name: "市场调研", parent: "lead", start: 6.5, summary: 2400 },
    { id: "pricing", name: "竞品分析", parent: "lead", start: 6.5, summary: 3100 },
    { id: "voice", name: "客户反馈", parent: "lead", start: 6.5, summary: 1500 },
    { id: "verify", name: "事实核查", parent: "lead", start: 46, summary: 1600 },
    { id: "style", name: "文字校对", parent: "lead", start: 46, summary: 600 },
  ],
  tasks: [
    { id: "outline", agent: "lead", label: "拟定提纲", start: 0, end: 6, tokens: 4000 },
    { id: "search", agent: "market", label: "检索资料", start: 8, end: 14, tokens: 23000 },
    { id: "read", agent: "market", label: "阅读 12 份报告", start: 14, end: 22, tokens: 92000 },
    { id: "market-result", agent: "market", label: "总结", start: 22, end: 25, tokens: 4000 },
    { id: "crawl", agent: "pricing", label: "抓取 5 个站点", start: 8, end: 18, tokens: 57000 },
    { id: "price", agent: "pricing", label: "对比定价", start: 18, end: 28, tokens: 20000 },
    { id: "price-result", agent: "pricing", label: "总结", start: 28, end: 32, tokens: 4000 },
    { id: "query", agent: "voice", label: "查询工单", start: 8, end: 13, tokens: 21000 },
    {
      id: "tickets",
      agent: "voice",
      label: "归类 1,284 条反馈",
      start: 13,
      end: 23,
      tokens: 34000,
    },
    { id: "draft", agent: "lead", label: "撰写初稿", start: 34, end: 45, tokens: 14000 },
    { id: "check", agent: "verify", label: "核对 18 项数据", start: 48, end: 55, tokens: 29000 },
    { id: "tone", agent: "style", label: "润色", start: 48, end: 52, tokens: 11000 },
    { id: "final", agent: "lead", label: "定稿", start: 56, end: 62, tokens: 5000 },
  ],
};

export const INDEX_UPDATE_BRANCHES: AgentBranchesData = {
  agents: [
    { id: "main", name: "索引服务", base: 3000 },
    { id: "parse", parent: "main", name: "文档解析", start: 5, summary: 800 },
  ],
  tasks: [
    { id: "1", agent: "main", label: "扫描目录", start: 0, end: 4, tokens: 1000 },
    {
      id: "2",
      agent: "parse",
      label: "全文解析失败",
      start: 6,
      end: 14,
      failed: true,
      tokens: 31000,
    },
    { id: "3", agent: "parse", label: "分段重试", start: 15, end: 21, tokens: 5500 },
    { id: "4", agent: "main", label: "写入索引", start: 22, end: 30, tokens: 800 },
  ],
};

export interface TraceReplayResponse {
  duration_seconds: number;
  nodes: {
    node_id: string;
    label: string;
    spawned_by?: string;
    forked_at?: number;
    base_tokens?: number;
    summary_tokens?: number;
  }[];
  spans: {
    span_id: string;
    node_id: string;
    action: string;
    start_s: number;
    end_s: number;
    tokens_used: number;
  }[];
}

export const TRACE_REPLAY_RESPONSE: TraceReplayResponse = {
  duration_seconds: 26,
  nodes: [
    { node_id: "orch", label: "Orchestrator", base_tokens: 2200 },
    {
      node_id: "search",
      label: "Doc Search",
      spawned_by: "orch",
      forked_at: 4,
      summary_tokens: 1200,
    },
    { node_id: "bench", label: "Benchmark", spawned_by: "orch", forked_at: 4, summary_tokens: 900 },
  ],
  spans: [
    {
      span_id: "s1",
      node_id: "orch",
      action: "Plan queries",
      start_s: 0,
      end_s: 4,
      tokens_used: 1800,
    },
    {
      span_id: "s2",
      node_id: "search",
      action: "Scan RFC archive",
      start_s: 5,
      end_s: 15,
      tokens_used: 48000,
    },
    {
      span_id: "s3",
      node_id: "bench",
      action: "Run latency suite",
      start_s: 5,
      end_s: 18,
      tokens_used: 31000,
    },
    {
      span_id: "s4",
      node_id: "orch",
      action: "Synthesize report",
      start_s: 19,
      end_s: 26,
      tokens_used: 6500,
    },
  ],
};

export const toAgentBranchesData = (res: TraceReplayResponse): AgentBranchesData => ({
  duration: res.duration_seconds,
  agents: res.nodes.map((node) => ({
    id: node.node_id,
    name: node.label,
    parent: node.spawned_by,
    start: node.forked_at,
    base: node.base_tokens,
    summary: node.summary_tokens,
  })),
  tasks: res.spans.map((span) => ({
    id: span.span_id,
    agent: span.node_id,
    label: span.action,
    start: span.start_s,
    end: span.end_s,
    tokens: span.tokens_used,
  })),
});

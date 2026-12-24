import type { AgentOverviewData } from "@matt-ui/motion";

const TOOL_DAYS: AgentOverviewData["toolCalls"]["data"]["days"] = [
  { label: "13", counts: { search: 24, code: 14, browser: 10, mail: 8, vector: 16 } },
  { label: "14", counts: { search: 32, code: 18, browser: 12, mail: 11, vector: 22 } },
  { label: "15", counts: { search: 28, code: 22, browser: 15, mail: 9, vector: 18 } },
  { label: "16", counts: { search: 38, code: 24, browser: 14, mail: 14, vector: 25 } },
  { label: "17", counts: { search: 42, code: 27, browser: 18, mail: 12, vector: 21 } },
  { label: "18", counts: { search: 20, code: 12, browser: 8, mail: 6, vector: 13 } },
  { label: "19", counts: { search: 26, code: 16, browser: 11, mail: 10, vector: 19 } },
  { label: "20", counts: { search: 48, code: 34, browser: 22, mail: 16, vector: 29 } },
  { label: "21", counts: { search: 52, code: 31, browser: 25, mail: 18, vector: 32 } },
  { label: "22", counts: { search: 44, code: 36, browser: 21, mail: 19, vector: 28 } },
  { label: "23", counts: { search: 49, code: 29, browser: 19, mail: 15, vector: 26 } },
  { label: "24", counts: { search: 37, code: 24, browser: 16, mail: 13, vector: 23 } },
  { label: "25", counts: { search: 45, code: 31, browser: 20, mail: 17, vector: 30 } },
  { label: "26", counts: { search: 38, code: 26, browser: 18, mail: 14, vector: 24 } },
];

const BUDGET_MODELS: AgentOverviewData["tokenBudget"]["data"]["models"] = [
  { id: "flagship", name: "旗舰推理" },
  { id: "general", name: "通用主力" },
  { id: "longctx", name: "长上下文" },
  { id: "lite", name: "轻量极速" },
];

const BUDGET_RUNS: AgentOverviewData["tokenBudget"]["data"]["runs"] = [
  { id: "r01", tokens: 178_000, model: "general" },
  { id: "r02", tokens: 102_000, model: "lite" },
  { id: "r03", tokens: 126_000, model: "lite" },
  { id: "r04", tokens: 194_000, model: "flagship" },
  { id: "r05", tokens: 168_000, model: "flagship" },
  { id: "r06", tokens: 96_000, model: "lite" },
  { id: "r07", tokens: 138_000, model: "lite" },
  { id: "r08", tokens: 208_000, model: "flagship" },
  { id: "r09", tokens: 218_000, model: "flagship" },
  { id: "r10", tokens: 184_000, model: "longctx" },
  { id: "r11", tokens: 164_000, model: "general" },
  { id: "r12", tokens: 212_000, model: "flagship" },
  { id: "r13", tokens: 134_000, model: "lite" },
  { id: "r14", tokens: 176_000, model: "general" },
  { id: "r15", tokens: 162_000, model: "general" },
  { id: "r16", tokens: 148_000, model: "general" },
  { id: "r17", tokens: 216_000, model: "flagship" },
  { id: "r18", tokens: 188_000, model: "flagship" },
  { id: "r19", tokens: 160_000, model: "longctx" },
  { id: "r20", tokens: 132_000, model: "lite" },
  { id: "r21", tokens: 214_000, model: "flagship" },
  { id: "r22", tokens: 172_000, model: "flagship" },
  { id: "r23", tokens: 206_000, model: "longctx" },
  { id: "r24", tokens: 158_000, model: "general" },
  { id: "r25", tokens: 146_000, model: "general" },
  { id: "r26", tokens: 182_000, model: "general" },
];

const LATENCY_POINTS: AgentOverviewData["latencyRange"]["points"] = [
  { label: "20", p50: 660, p95: 1640, runs: 214 },
  { label: "21", p50: 710, p95: 1820, runs: 196 },
  { label: "22", p50: 650, p95: 1740, runs: 178 },
  { label: "23", p50: 690, p95: 1860, runs: 162 },
  { label: "00", p50: 620, p95: 1580, runs: 148 },
  { label: "01", p50: 640, p95: 1660, runs: 134 },
  { label: "02", p50: 700, p95: 1920, runs: 156 },
  { label: "03", p50: 680, p95: 1880, runs: 172 },
  { label: "04", p50: 740, p95: 2040, runs: 224 },
  { label: "05", p50: 760, p95: 2120, runs: 268 },
  { label: "06", p50: 790, p95: 2180, runs: 318 },
  { label: "07", p50: 770, p95: 2060, runs: 342 },
  { label: "08", p50: 750, p95: 2010, runs: 364 },
  { label: "09", p50: 780, p95: 2140, runs: 388 },
  { label: "10", p50: 730, p95: 1980, runs: 356 },
  { label: "11", p50: 720, p95: 1950, runs: 312 },
];

export const AGENT_OVERVIEW_SAMPLE_DATA: AgentOverviewData = {
  toolCalls: {
    title: "工具调用",
    unit: "次调用",
    data: {
      tools: [
        { id: "search", name: "网页检索" },
        { id: "code", name: "代码沙箱" },
        { id: "browser", name: "浏览器控制" },
        { id: "mail", name: "邮件网关" },
        { id: "vector", name: "向量检索" },
      ],
      days: TOOL_DAYS,
    },
  },
  timeSplit: {
    title: "本周耗时分布",
    live: true,
    slices: [
      { id: "work", label: "执行任务", ms: 88_080_000 },
      { id: "tools", label: "工具调用", ms: 25_920_000 },
      { id: "wait", label: "等待确认", ms: 35_640_000 },
      { id: "idle", label: "空闲", ms: 12_360_000 },
    ],
  },
  tokenBudget: {
    title: "单次运行 Token",
    data: {
      limit: 250_000,
      models: BUDGET_MODELS,
      runs: BUDGET_RUNS,
    },
  },
  latencyRange: {
    title: "响应耗时",
    target: 2500,
    points: LATENCY_POINTS,
  },
  runTransit: {
    title: "数据迁移任务",
    agent: { id: "migrator", name: "迁移助手" },
    from: { code: "主业务库", label: "prod-east-1" },
    to: { code: "分析数仓", label: "dw-central-1" },
    progress: 0.36,
    eta: 757_000,
    took: 846_000,
    status: "running",
  },
  runWindow: {
    title: "下次计划运行",
    taskLabel: "重建检索索引",
    agent: { id: "indexer", name: "索引器" },
    range: [510, 690],
    window: [540, 600],
    now: 527,
    step: 5,
  },
};

export const AGENT_OVERVIEW_CLASSIC_DATA: AgentOverviewData = {
  ...AGENT_OVERVIEW_SAMPLE_DATA,
  tokenBudget: {
    title: "单次运行 Token",
    data: {
      limit: 250_000,
      models: BUDGET_MODELS,
      runs: BUDGET_RUNS.map((run) =>
        run.id === "r12" ? { ...run, tokens: 342_000, label: "全量文档重排" } : run,
      ),
    },
  },
  latencyRange: {
    title: "响应耗时",
    target: 2200,
    points: LATENCY_POINTS.map((p, idx) =>
      idx === LATENCY_POINTS.length - 1 ? { ...p, p50: 1080, p95: 2860 } : p,
    ),
  },
  runWindow: {
    title: "下次计划运行",
    taskLabel: "全量索引回填",
    agent: { id: "indexer", name: "索引器" },
    range: [510, 690],
    window: [540, 615],
    now: 575,
    step: 5,
  },
};

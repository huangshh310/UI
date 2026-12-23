/**
 * AiChatSpendScreen 展示站示例数据。
 */
import type { AiChatSpendScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const SPEND_SCREEN_SAMPLE_DATA: AiChatSpendScreenData = {
  title: "AI 推理成本分析与预算沙盘",
  subtitle: "监控多供应商与模型算力开销，模拟三项核心优化策略的月度节省收益",
  billingPeriod: "2026 Q2 · 4 月账期",
  monthlyBudget: 185000,
  baselineMonthlySpend: 224000,
  defaultLevers: {
    routingRatio: 35,
    cacheHitRate: 45,
    batchEnabled: true,
    batchRatio: 20,
  },
  allocations: [
    {
      id: "prov-nova",
      name: "星云算力平台",
      provider: "星云算力平台",
      dimension: "provider",
      spend: 121000,
      share: 54.0,
      requestsLabel: "4.6M 次调用",
    },
    {
      id: "prov-atlas",
      name: "启明推理云",
      provider: "启明推理云",
      dimension: "provider",
      spend: 71600,
      share: 32.0,
      requestsLabel: "2.4M 次调用",
    },
    {
      id: "prov-vector",
      name: "玄微向量网关",
      provider: "玄微向量网关",
      dimension: "provider",
      spend: 31400,
      share: 14.0,
      requestsLabel: "8.1M 次调用",
    },
    {
      id: "mod-nova-pro",
      name: "Nova-Pro 旗舰推理",
      provider: "星云算力平台",
      dimension: "model",
      spend: 94200,
      share: 42.1,
      requestsLabel: "1.8M 次调用",
    },
    {
      id: "mod-atlas-reason",
      name: "Atlas-Reason 深度规划",
      provider: "启明推理云",
      dimension: "model",
      spend: 63800,
      share: 28.5,
      requestsLabel: "1.1M 次调用",
    },
    {
      id: "mod-nova-lite",
      name: "Nova-Lite 轻量路由",
      provider: "星云算力平台",
      dimension: "model",
      spend: 34600,
      share: 15.4,
      requestsLabel: "3.9M 次调用",
    },
    {
      id: "mod-embed-v3",
      name: "Vector-Embed-v3",
      provider: "玄微向量网关",
      dimension: "model",
      spend: 31400,
      share: 14.0,
      requestsLabel: "8.1M 次调用",
    },
  ],
  weeklyTrend: [
    { id: "w1", week: "W1", actual: 49200 },
    { id: "w2", week: "W2", actual: 52800 },
    { id: "w3", week: "W3", actual: 56400 },
    { id: "w4", week: "W4", actual: 59100 },
    { id: "w5", week: "W5", actual: 61800 },
    { id: "w6", week: "W6", actual: 63500 },
  ],
  messages: [
    {
      id: "sp-m1",
      role: "user",
      content:
        "本月推理费用预计超出 18.5 万预算红线，哪些模型最耗费预算，怎么在不影响核心问答质量下压回预算内？",
      timestamp: "14:20",
    },
    {
      id: "sp-m2",
      role: "assistant",
      content:
        "当前月度基准开销为 22.40 万元，其中 Nova-Pro 旗舰推理与 Atlas-Reason 合计占 70.6%。监测到约 38% 的工单分类与摘要请求无需旗舰推理，结合前缀缓存复用与离线评测批处理折扣，可在右侧沙盘将月度预计开销压回 16.3 万元以内。",
      timestamp: "14:20",
      highlights: [
        "轻量路由达 35% 时，工单分类与实体抽取 P95 延迟同时下降 42%。",
        "开启系统指令前缀缓存后，多轮客服对话平均节省 24% 输入计费。",
        "夜间评测集与日志归类切换至批处理队列后，享 50% 离线折算。",
      ],
    },
  ],
  followUps: [
    "对比开启批处理后的 SLA 延迟分布",
    "按业务线导出成本分摊明细",
    "给出下季度算力预留包采购建议",
  ],
};

export interface RawBillingSnapshot {
  tenant: string;
  monthLimit: number;
  currentRunRate: number;
  vendorItems: { code: string; vendor: string; cost: number; ratio: number }[];
  weeks: { label: string; cost: number }[];
}

export const RAW_BILLING_SNAPSHOT: RawBillingSnapshot = {
  tenant: "核心研发线 · 推理账单透视",
  monthLimit: 120000,
  currentRunRate: 138000,
  vendorItems: [
    { code: "v1", vendor: "自研 GPU 集群", cost: 82800, ratio: 60 },
    { code: "v2", vendor: "托管弹性算力池", cost: 55200, ratio: 40 },
  ],
  weeks: [
    { label: "W1", cost: 31000 },
    { label: "W2", cost: 34200 },
    { label: "W3", cost: 35800 },
    { label: "W4", cost: 37000 },
  ],
};

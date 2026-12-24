import { formatRcDollars, formatRcMoneyK } from "./revenue-chat.a-model.js";
import type {
  RevenueAssistantTurn,
  RevenueChatFocus,
  RevenueChatTurn,
  RevenueSplitChart,
  RevenueTrendChart,
} from "./revenue-chat.types.js";

const FORECAST_Q4_ANSWER: RevenueAssistantTurn = {
  role: "assistant",
  text: "按当前增速测算，Q4 预计收口在 $1.41M（置信区间 $1.33M – $1.49M），除非客户流失率翻倍，否则可顺利达成 $1.35M 季度目标。",
  kpis: [{ label: "Q4 预测营收", value: "$1.41M", change: "较上季度 +13.7%", positive: true }],
  caption: "月度营收与 Q4 预测 · 2026 年 7 月 – 12 月",
  chart: {
    kind: "forecast",
    labels: ["7月", "8月", "9月", "10月", "11月", "12月"],
    actual: [368, 402, 430, null, null, null],
    forecast: [null, null, 430, 452, 468, 490],
    target: [450, 450, 450, 450, 450, 450],
    actualLabel: "实际营收",
    forecastLabel: "预测走势",
    targetLabel: "月度目标",
  },
  sources: ["账单系统", "预测引擎"],
  next: ["若流失率翻倍会怎样？", "北美区哪些套餐增长最快？"],
};

const CHURN_STRESS_ANSWER: RevenueAssistantTurn = {
  role: "assistant",
  text: "若流失率由 2.1% 翻倍至 4.2%，Q4 预计回落至 $1.29M，较基准预测少 $120K，并将低于 $1.35M 季度目标。",
  kpis: [
    { label: "压力测试 Q4", value: "$1.29M", change: "较基准 -$120K", positive: false },
    { label: "假设流失率", value: "4.2%", change: "+2.1% 压力项", positive: false },
  ],
  caption: "高流失压力情景 · 2026 Q4 月度测算",
  chart: {
    kind: "forecast",
    labels: ["7月", "8月", "9月", "10月", "11月", "12月"],
    actual: [368, 402, 430, null, null, null],
    forecast: [null, null, 430, 432, 428, 430],
    target: [450, 450, 450, 450, 450, 450],
    actualLabel: "实际营收",
    forecastLabel: "压力测算",
    targetLabel: "月度目标",
  },
  sources: ["账单系统", "预测引擎"],
  next: ["预测 Q4 走势", "按大区拆分营收"],
};

const REGION_SPLIT_ANSWER: RevenueAssistantTurn = {
  role: "assistant",
  text: "欧洲区仍贡献近一半营收，但北美区环比增速最快（较 Q2 增长 31%）；亚太与拉美体量相对平稳。",
  caption: "按大区与套餐拆分 · 2026 Q3",
  chart: {
    kind: "split",
    title: "2026 Q3",
    total: "$1.24M",
    delta: "较 Q2 +18%",
    groups: [
      {
        name: "欧洲区",
        tone: "blue",
        parts: [
          { name: "企业版", value: 318_000 },
          { name: "专业版", value: 196_000 },
          { name: "基础版", value: 99_000 },
        ],
      },
      {
        name: "北美区",
        tone: "purple",
        parts: [
          { name: "企业版", value: 224_000 },
          { name: "专业版", value: 136_000 },
          { name: "基础版", value: 61_000 },
        ],
      },
      {
        name: "亚太区",
        tone: "teal",
        parts: [
          { name: "企业版", value: 68_000 },
          { name: "专业版", value: 57_000 },
          { name: "基础版", value: 36_000 },
        ],
      },
      {
        name: "拉美区",
        tone: "amber",
        parts: [
          { name: "企业版", value: 18_000 },
          { name: "专业版", value: 16_000 },
          { name: "基础版", value: 10_000 },
        ],
      },
    ],
  },
  sources: ["账单系统"],
  next: ["预测 Q4 走势", "北美区哪些套餐增长最快？"],
};

const W35_JUMP_ANSWER: RevenueAssistantTurn = {
  role: "assistant",
  text: "第 35 周（开学季年度续约窗口）单周营收跳涨至 $134K，较去年同期高出 59.5%，主要由 14 笔企业版年付续约集中入账带动，随后四周维持在 $104K 左右的高位平台。",
  kpis: [
    { label: "W35 单周营收", value: "$134K", change: "同比 +59.5%", positive: true },
    { label: "企业版年付入账", value: "14 笔", change: "占比 68%", positive: true },
    { label: "跳涨后周均", value: "$105K", change: "较 8 月均值 +12%", positive: true },
  ],
  sources: ["账单系统", "客户关系库"],
  next: ["按大区拆分营收", "预测 Q4 走势"],
};

function findLatestChart<K extends "trend" | "split">(
  turns: readonly RevenueChatTurn[],
  kind: K,
): (K extends "trend" ? RevenueTrendChart : RevenueSplitChart) | null {
  for (let i = turns.length - 1; i >= 0; i -= 1) {
    const t = turns[i];
    if (t?.role === "assistant" && t.chart?.kind === kind) {
      return t.chart as K extends "trend" ? RevenueTrendChart : RevenueSplitChart;
    }
  }
  return null;
}

function buildSplitFocusAnswer(
  focus: RevenueChatFocus,
  turns: readonly RevenueChatTurn[],
): RevenueAssistantTurn {
  const split = findLatestChart(turns, "split");
  const grp = split?.groups[focus.from];
  if (!grp) return REGION_SPLIT_ANSWER;

  const total = grp.parts.reduce((s, p) => s + p.value, 0);
  const top = grp.parts[0];
  const topPct = total > 0 && top ? Math.round((top.value / total) * 100) : 0;

  return {
    role: "assistant",
    text: `${grp.name}在 ${split.title} 共实现 ${formatRcDollars(total)} 营收。${top ? `${top.name}为第一大主力套餐（占比 ${topPct}%）` : ""}，整体客单结构健康。`,
    kpis: grp.parts.map((part) => ({
      label: part.name,
      value: formatRcDollars(part.value),
      change: total > 0 ? `占比 ${Math.round((part.value / total) * 100)}%` : undefined,
      positive: true,
    })),
    caption: `${grp.name} · ${split.title} 套餐拆解`,
    chart: {
      kind: "split",
      title: `${grp.name} · ${split.title}`,
      total: formatRcDollars(total),
      groups: grp.parts.map((part, idx) => ({
        name: part.name,
        tone: idx === 0 ? (grp.tone ?? "blue") : idx === 1 ? "purple" : "teal",
        parts: [{ name: part.name, value: part.value }],
      })),
    },
    sources: ["账单系统"],
    next: ["预测 Q4 走势", "按大区拆分营收"],
  };
}

function buildTrendFocusAnswer(
  focus: RevenueChatFocus,
  turns: readonly RevenueChatTurn[],
): RevenueAssistantTurn {
  const trend = findLatestChart(turns, "trend");
  if (!trend) return W35_JUMP_ANSWER;
  const from = Math.max(0, Math.min(focus.from, focus.to));
  const to = Math.min(trend.labels.length - 1, Math.max(focus.from, focus.to));
  const labels = trend.labels.slice(from, to + 1);
  const curSlice = trend.current.slice(from, to + 1);
  const prevSlice = trend.previous.slice(from, to + 1);
  const sumCur = curSlice.reduce((s, v) => s + v, 0);
  const sumPrev = prevSlice.reduce((s, v) => s + v, 0);
  const yoy = sumPrev > 0 ? (((sumCur - sumPrev) / sumPrev) * 100).toFixed(1) : "0.0";

  return {
    role: "assistant",
    text: `在 ${focus.label} 期间累计实现营收 ${formatRcMoneyK(sumCur)}，较去年同期（${formatRcMoneyK(sumPrev)}）增长 ${yoy}%，单周期均值达到 ${formatRcMoneyK(sumCur / Math.max(1, curSlice.length))}。`,
    kpis: [
      {
        label: `${focus.label} 累计`,
        value: formatRcMoneyK(sumCur),
        change: `同比 +${yoy}%`,
        positive: Number(yoy) >= 0,
      },
      { label: "单周期均值", value: formatRcMoneyK(sumCur / Math.max(1, curSlice.length)) },
      { label: "去年同期", value: formatRcMoneyK(sumPrev) },
    ],
    caption: `${focus.label} 区间营收对比`,
    chart: { kind: "trend", labels, current: curSlice, previous: prevSlice },
    sources: ["账单系统", "客户关系库"],
    next: ["按大区拆分营收", "预测 Q4 走势"],
  };
}

const KEYWORD_RULES: readonly {
  keys: readonly string[];
  answer: (turns: readonly RevenueChatTurn[]) => RevenueAssistantTurn;
}[] = [
  { keys: ["流失", "churn"], answer: () => CHURN_STRESS_ANSWER },
  { keys: ["预测", "q4", "forecast"], answer: () => FORECAST_Q4_ANSWER },
  { keys: ["35", "跳涨", "jump"], answer: () => W35_JUMP_ANSWER },
  { keys: ["大区", "拆分", "region"], answer: () => REGION_SPLIT_ANSWER },
  {
    keys: ["北美", "套餐"],
    answer: (turns) =>
      buildSplitFocusAnswer(
        { chart: "split", from: 1, to: 1, label: "北美区", detail: "$421k" },
        turns,
      ),
  },
];

export function deriveBuiltInRevenueAnswer(
  question: string,
  focus: RevenueChatFocus | undefined,
  turns: readonly RevenueChatTurn[],
): RevenueAssistantTurn {
  if (focus?.chart === "split") return buildSplitFocusAnswer(focus, turns);
  if (focus?.chart === "trend") return buildTrendFocusAnswer(focus, turns);
  const q = question.toLowerCase();
  const matched = KEYWORD_RULES.find((rule) => rule.keys.some((key) => q.includes(key)));
  return matched ? matched.answer(turns) : FORECAST_Q4_ANSWER;
}

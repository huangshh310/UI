import type {
  AgentOverviewData,
  AgentOverviewLabels,
  AgentOverviewTransitCard,
} from "./agent-overview.types.js";

export const DEFAULT_AGENT_OVERVIEW_LABELS: AgentOverviewLabels = {
  loading: "正在加载智能体运行概览…",
  empty: "暂无智能体遥测概览数据",
  error: "智能体运行概览加载失败",
  retry: "重新加载",
  regionLabel: "智能体运行概览",
  cardAction: "打开",
  toolCallsTitle: "工具调用",
  timeSplitTitle: "本周耗时分布",
  tokenBudgetTitle: "单次运行 Token",
  latencyRangeTitle: "响应耗时",
  runTransitTitle: "数据迁移任务",
  runWindowTitle: "下次计划运行",
};

const advanceToolDays = (data: AgentOverviewData["toolCalls"]["data"], tick: number) => {
  const { days, tools } = data;
  if (days.length === 0 || tools.length === 0) return data;
  const lastIndex = days.length - 1;
  const lastDay = days[lastIndex];
  if (!lastDay) return data;
  const firstId = tools[0]?.id;
  const secondId = tools[1]?.id;
  const nextCounts = { ...lastDay.counts };
  if (firstId) nextCounts[firstId] = (nextCounts[firstId] ?? 0) + tick * 2;
  if (secondId) nextCounts[secondId] = (nextCounts[secondId] ?? 0) + tick;
  return {
    tools,
    days: days.map((day, idx) => (idx === lastIndex ? { ...day, counts: nextCounts } : day)),
  };
};

const advanceTimeSlices = (slices: AgentOverviewData["timeSplit"]["slices"], tick: number) =>
  slices.map((slice, idx) => {
    if (idx === 0) return { ...slice, ms: slice.ms + tick * 180_000 };
    if (idx === 1) return { ...slice, ms: slice.ms + tick * 60_000 };
    return slice;
  });

const advanceTransit = (card: AgentOverviewTransitCard, tick: number): AgentOverviewTransitCard => {
  if (card.status && card.status !== "running") return card;
  const cycle = 20;
  const baseSteps = Math.round(Math.max(0, Math.min(1, card.progress)) * 16);
  const phase = (baseSteps + tick) % cycle;
  if (phase >= 17) {
    return { ...card, progress: 1, status: "done", eta: 0 };
  }
  const progress = Math.min(0.98, +(0.12 + (phase / 16) * 0.86).toFixed(3));
  const totalMs = card.took ?? 846_000;
  return {
    ...card,
    progress,
    status: "running",
    eta: Math.max(1_000, Math.round((1 - progress) * totalMs)),
  };
};

export const applyOverviewLiveStep = (data: AgentOverviewData, tick: number): AgentOverviewData => {
  if (tick <= 0) return data;
  return {
    ...data,
    toolCalls: {
      ...data.toolCalls,
      data: advanceToolDays(data.toolCalls.data, tick),
    },
    timeSplit: {
      ...data.timeSplit,
      slices: advanceTimeSlices(data.timeSplit.slices, tick),
    },
    runTransit: advanceTransit(data.runTransit, tick),
  };
};

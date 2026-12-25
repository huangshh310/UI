import type {
  ToolCallLensData,
  ToolCallLensEvent,
  ToolCallLensOutcome,
  ToolCallLensRange,
} from "@matt-ui/motion";

const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;
const WEEK_START = Date.UTC(2026, 11, 17, 0, 0);
const WEEK_END = WEEK_START + 7 * DAY_MS;
const INCIDENT_START = Date.UTC(2026, 11, 18, 3, 0);
const INCIDENT_END = Date.UTC(2026, 11, 18, 18, 0);

const TOOL_NAMES = [
  "ticket.lookup",
  "order.status",
  "gateway.notify",
  "kb.search",
  "billing.quote",
] as const;

const createPrng = (seed: number) => {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
};

const sampleLogLatency = (rand: () => number, minMs: number, maxMs: number) => {
  const u = (rand() + rand()) / 2;
  return Math.round(Math.exp(Math.log(minMs) + u * (Math.log(maxMs) - Math.log(minMs))));
};

const pickEvent = (
  prefix: string,
  index: number,
  at: number,
  latencyMs: number,
  outcome: ToolCallLensOutcome,
): ToolCallLensEvent => ({
  id: `${prefix}-${index}`,
  at,
  latencyMs,
  outcome,
  tool: TOOL_NAMES[index % TOOL_NAMES.length],
});

const build7dDataset = (): ToolCallLensData => {
  const rand = createPrng(20261218);
  const events: ToolCallLensEvent[] = [];
  let idx = 0;

  // 常规背景调用分布（周四至周三）
  for (let i = 0; i < 1480; i += 1) {
    const at = Math.round(WEEK_START + rand() * (WEEK_END - WEEK_START));
    if (at >= INCIDENT_START && at <= INCIDENT_END) continue;
    const isBump = at >= Date.UTC(2026, 11, 23, 2, 0) && at <= Date.UTC(2026, 11, 23, 14, 0);
    const latencyMs = isBump ? sampleLogLatency(rand, 55, 440) : sampleLogLatency(rand, 22, 265);
    const outcome: ToolCallLensOutcome = rand() < 0.004 ? "error" : "ok";
    events.push(pickEvent("w7", idx++, at, latencyMs, outcome));
  }

  // 周五 03:00–18:00 消息网关限流尖峰簇（约 350 次调用，p95 约 580ms，含少量异常）
  for (let i = 0; i < 354; i += 1) {
    const at = Math.round(INCIDENT_START + rand() * (INCIDENT_END - INCIDENT_START));
    const roll = rand();
    if (i < 5) {
      events.push(pickEvent("w7", idx++, at, sampleLogLatency(rand, 320, 980), "error"));
      continue;
    }
    if (roll < 0.26) {
      events.push(pickEvent("w7", idx++, at, sampleLogLatency(rand, 505, 1120), "slow"));
      continue;
    }
    events.push(pickEvent("w7", idx++, at, sampleLogLatency(rand, 42, 460), "ok"));
  }

  return {
    title: "工具调用透视",
    subtitle: "客户支持智能体",
    domain: { start: WEEK_START, end: WEEK_END },
    intro: { start: INCIDENT_START, end: INCIDENT_END },
    notes: [
      {
        id: "gateway-rate-limit",
        start: INCIDENT_START,
        end: INCIDENT_END,
        text: "消息网关自 03:12 触发限流 — 累计重试 41 次，退避延迟峰值达 2.4s",
      },
    ],
    events,
  };
};

const build24hDataset = (): ToolCallLensData => {
  const rand = createPrng(20261224);
  const start = Date.UTC(2026, 11, 23, 0, 0);
  const end = start + DAY_MS;
  const spikeStart = start + 13 * HOUR_MS;
  const spikeEnd = start + 17 * HOUR_MS;
  const events: ToolCallLensEvent[] = [];

  for (let i = 0; i < 620; i += 1) {
    const at = Math.round(start + rand() * DAY_MS);
    const inSpike = at >= spikeStart && at <= spikeEnd;
    const latencyMs = inSpike ? sampleLogLatency(rand, 95, 780) : sampleLogLatency(rand, 25, 220);
    const outcome: ToolCallLensOutcome =
      inSpike && rand() < 0.035 ? "error" : latencyMs >= 500 ? "slow" : "ok";
    events.push(pickEvent("d1", i, at, latencyMs, outcome));
  }

  return {
    title: "工具调用透视",
    subtitle: "客户支持智能体",
    domain: { start, end },
    intro: { start: spikeStart, end: spikeEnd },
    notes: [
      {
        id: "kb-reindex",
        start: spikeStart,
        end: spikeEnd,
        text: "知识库检索索引重建期间查询排队 — p95 延迟短暂抬升并触发 4 次超时重试",
      },
    ],
    events,
  };
};

const build30dDataset = (): ToolCallLensData => {
  const rand = createPrng(20261124);
  const end = WEEK_END;
  const start = end - 30 * DAY_MS;
  const spikeStart = start + 11 * DAY_MS;
  const spikeEnd = start + 14 * DAY_MS;
  const events: ToolCallLensEvent[] = [];

  for (let i = 0; i < 1650; i += 1) {
    const at = Math.round(start + rand() * 30 * DAY_MS);
    const inSpike = at >= spikeStart && at <= spikeEnd;
    const latencyMs = inSpike ? sampleLogLatency(rand, 110, 920) : sampleLogLatency(rand, 24, 245);
    const outcome: ToolCallLensOutcome =
      inSpike && rand() < 0.03 ? "error" : latencyMs >= 500 ? "slow" : "ok";
    events.push(pickEvent("m1", i, at, latencyMs, outcome));
  }

  return {
    title: "工具调用透视",
    subtitle: "客户支持智能体",
    domain: { start, end },
    intro: { start: spikeStart, end: spikeEnd },
    notes: [
      {
        id: "region-failover",
        start: spikeStart,
        end: spikeEnd,
        text: "华东区上游结算接口主备切换 — 期间跨区转发导致退避延迟明显升高",
      },
    ],
    events,
  };
};

export const TOOL_CALL_LENS_DATASETS: Record<ToolCallLensRange, ToolCallLensData> = {
  "24h": build24hDataset(),
  "7d": build7dDataset(),
  "30d": build30dDataset(),
};

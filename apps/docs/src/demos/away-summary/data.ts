/**
 * AwaySummary 示例数据。正式组件不内置任何动态数据，这里的数据只服务于展示站示例。
 */
import type { AwaySummaryData, AwaySummaryItem } from "@matt-ui/ui";

export const DEMO_NOW = new Date("2026-12-13T11:54:00Z");
export const DEMO_SINCE = new Date("2026-12-13T09:40:00Z");

export const INITIAL_AWAY_ITEMS: AwaySummaryItem[] = [
  {
    id: "ingest",
    title: "数据接入管道",
    kind: "needs-you",
    detail: "等待确认：使用 Kafka 还是 SQS？",
  },
  {
    id: "weekly",
    title: "周报发送",
    kind: "needs-you",
    detail: "等待确认：仅发给负责人还是同步全员？",
  },
  {
    id: "billing",
    title: "账单同步",
    kind: "failed",
    detail: "失败：处理 1,284 张发票后触发 Stripe 限流",
  },
  {
    id: "auth",
    title: "鉴权模块重构",
    kind: "done",
    detail: "已提交 PR #482 · 预发环境运行中",
  },
  {
    id: "usage",
    title: "用量统计页",
    kind: "done",
    detail: "已发布至生产环境",
  },
  {
    id: "eval-docs",
    title: "评测套件文档",
    kind: "done",
    detail: "已更新 14 篇接口说明",
  },
  {
    id: "load-test",
    title: "峰值压测",
    kind: "done",
    detail: "通过每分钟 2 万事件吞吐校验",
  },
  {
    id: "flaky",
    title: "不稳定用例治理",
    kind: "done",
    detail: "已隔离结算模块 3 条偶发失败用例",
  },
];

export const RESOLVED_AWAY_DETAILS: Record<string, string> = {
  ingest: "已回复：选用 Kafka · 正在部署至预发环境",
  weekly: "已回复：发送给全员 · 已排队推送",
  billing: "已重试 · 全部 3,900 张发票同步完成",
};

export const CLOCK_SINCE = new Date("2026-12-13T09:40:00");
export const CLOCK_NOW = new Date("2026-12-13T11:54:00");

export const CLOCK_AWAY_DATA: AwaySummaryData = {
  since: CLOCK_SINCE,
  items: [
    {
      id: "release",
      title: "生产灰度发布确认",
      kind: "needs-you",
      action: "查看完整变更并确认上线",
    },
    {
      id: "backup",
      title: "每日冷备归档完成",
      kind: "done",
      action: false,
    },
    {
      id: "lint",
      title: "依赖安全扫描",
      kind: "done",
      detail: "未发现高危漏洞",
    },
  ],
};

/** 模拟后端返回的离席动态接口响应，由 adapter 转换为 AwaySummaryData */
export interface AwayDigestApiResponse {
  last_seen_at: string;
  runs: {
    run_id: string;
    name: string;
    state: "waiting_approval" | "errored" | "completed";
    summary?: string;
  }[];
}

export const AWAY_DIGEST_API_RESPONSE: AwayDigestApiResponse = {
  last_seen_at: "2026-12-13T09:40:00Z",
  runs: [
    {
      run_id: "deploy-prod",
      name: "Production rollout",
      state: "waiting_approval",
      summary: "Awaiting sign-off for canary promotion to 100%",
    },
    {
      run_id: "sync-crm",
      name: "CRM contact sync",
      state: "errored",
      summary: "Rate limited after 940 records",
    },
    {
      run_id: "nightly-index",
      name: "Search index rebuild",
      state: "completed",
      summary: "Indexed 42,800 documents",
    },
  ],
};

const API_KIND_MAP = {
  waiting_approval: "needs-you",
  errored: "failed",
  completed: "done",
} as const;

export const toAwaySummaryData = (response: AwayDigestApiResponse): AwaySummaryData => ({
  since: response.last_seen_at,
  items: response.runs.map((run) => ({
    id: run.run_id,
    title: run.name,
    kind: API_KIND_MAP[run.state],
    detail: run.summary,
  })),
});

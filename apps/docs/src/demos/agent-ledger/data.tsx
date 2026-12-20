import type { AgentLedgerData, LedgerEntry } from "@matt-ui/motion";
import { GithubMark, HubSpotMark, SlackMark, StripeMark, VercelMark } from "./brand-marks";

export const LEDGER_BASE_TIME = 1_800_000_000_000;
const MINUTE = 60_000;

export const DEMO_LEDGER_ENTRIES: LedgerEntry[] = [
  {
    id: "email",
    action: "发送通知邮件",
    target: "3,812 位客户",
    system: "HubSpot",
    icon: <HubSpotMark />,
    at: LEDGER_BASE_TIME - 22 * 1000,
    detail: "新价格与优惠码 LAUNCH20",
    dependsOn: ["price"],
    reversible: false,
  },
  {
    id: "post",
    action: "发布到 #launch",
    target: "新价格已上线",
    system: "Slack",
    icon: <SlackMark />,
    at: LEDGER_BASE_TIME - 35 * 1000,
    detail: "附定价页链接",
    dependsOn: ["price"],
    reversible: false,
  },
  {
    id: "deals",
    action: "更新 212 笔交易",
    target: "第四季度续约",
    system: "HubSpot",
    icon: <HubSpotMark />,
    at: LEDGER_BASE_TIME - MINUTE,
    change: ["每个席位 $29", "每个席位 $34"],
    dependsOn: ["price"],
  },
  {
    id: "coupon",
    action: "创建优惠码",
    target: "LAUNCH20",
    system: "Stripe",
    icon: <StripeMark />,
    at: LEDGER_BASE_TIME - MINUTE,
    detail: "首年 8 折 · 7 天后截止",
    dependsOn: ["price"],
  },
  {
    id: "price",
    action: "修改价格",
    target: "专业版",
    system: "Stripe",
    icon: <StripeMark />,
    at: LEDGER_BASE_TIME - 2 * MINUTE,
    change: ["$29 / 月", "$34 / 月"],
    dependsOn: ["deploy"],
  },
  {
    id: "deploy",
    action: "部署上线",
    target: "matt-ui.com",
    system: "Vercel",
    icon: <VercelMark />,
    at: LEDGER_BASE_TIME - 2 * MINUTE,
    change: ["#481", "#483 已在生产环境"],
    dependsOn: ["merge"],
  },
  {
    id: "merge",
    action: "合并 PR #482",
    target: "定价页 v2",
    system: "GitHub",
    icon: <GithubMark />,
    at: LEDGER_BASE_TIME - 2 * MINUTE - 20 * 1000,
    change: ["pricing-v2", "main"],
  },
];

export interface AuditMutationResponse {
  actor: string;
  records: {
    mutationId: string;
    operation: string;
    subject?: string;
    provider: string;
    executedAt: number;
    before?: string;
    after?: string;
    summary?: string;
    canRollback?: boolean;
    parentIds?: string[];
  }[];
}

export const AUDIT_API_RESPONSE: AuditMutationResponse = {
  actor: "Release Bot",
  records: [
    {
      mutationId: "m-flag",
      operation: "Enable feature flag",
      subject: "billing_v3",
      provider: "LaunchDarkly",
      executedAt: LEDGER_BASE_TIME - 45_000,
      before: "0%",
      after: "25%",
      parentIds: ["m-deploy"],
    },
    {
      mutationId: "m-notify",
      operation: "Send status webhook",
      subject: "#ops-releases",
      provider: "Slack",
      executedAt: LEDGER_BASE_TIME - 15_000,
      summary: "Published rollout notice",
      canRollback: false,
      parentIds: ["m-flag"],
    },
    {
      mutationId: "m-deploy",
      operation: "Promote release",
      subject: "v3.1.0",
      provider: "Vercel",
      executedAt: LEDGER_BASE_TIME - 2 * MINUTE,
      before: "v3.0.4",
      after: "v3.1.0",
    },
  ],
};

export function toAgentLedgerData(source: AuditMutationResponse): AgentLedgerData {
  return source.records.map((record) => ({
    id: record.mutationId,
    action: record.operation,
    target: record.subject,
    system: record.provider,
    at: record.executedAt,
    change:
      record.before !== undefined && record.after !== undefined
        ? ([record.before, record.after] as const)
        : undefined,
    detail: record.summary,
    reversible: record.canRollback,
    dependsOn: record.parentIds,
  }));
}

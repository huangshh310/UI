/**
 * ThreatModel 示例数据。正式组件不内置任何拓扑数据，这里的数据只服务于展示站示例。
 */
import type { ThreatModelData } from "@matt-ui/motion";

export const SUPPORT_AGENT_THREAT_DATA: ThreatModelData = {
  nodes: [
    {
      id: "user",
      name: "客户终端",
      detail: "Web Chat",
      kind: "person",
      col: 0,
      row: 1,
      tags: ["已登录"],
    },
    {
      id: "docs",
      name: "帮助文档库",
      detail: "向量索引",
      kind: "store",
      col: 1,
      row: 0,
      tags: ["公开"],
    },
    {
      id: "agent",
      name: "客服智能体",
      detail: "核心代理",
      kind: "agent",
      col: 1,
      row: 1,
      tags: ["eu-west-1"],
    },
    {
      id: "db",
      name: "客户数据库",
      detail: "PostgreSQL",
      kind: "store",
      col: 1,
      row: 2,
      tags: ["已加密"],
    },
    {
      id: "llm",
      name: "推理模型 API",
      detail: "外部模型商",
      kind: "service",
      col: 2,
      row: 0,
      tags: ["30 天留存"],
    },
    {
      id: "stripe",
      name: "支付网关",
      detail: "结算服务",
      kind: "service",
      col: 2,
      row: 1,
      tags: ["PCI DSS"],
    },
    {
      id: "slack",
      name: "告警频道",
      detail: "#support",
      kind: "service",
      col: 2,
      row: 2,
      tags: ["共享频道"],
    },
  ],
  boundaries: [
    { id: "cloud", label: "自有云信任边界", nodes: ["docs", "agent", "db"] },
    { id: "third", label: "第三方外部服务", nodes: ["llm", "stripe", "slack"] },
  ],
  flows: [
    { id: "f1", from: "user", to: "agent", label: "提交售后咨询", data: "pii", encrypted: true },
    { id: "f2", from: "docs", to: "agent", label: "检索公开 FAQ", data: "public", encrypted: true },
    {
      id: "f3",
      from: "db",
      to: "agent",
      label: "读取客户订单与邮箱",
      data: "pii",
      encrypted: true,
    },
    {
      id: "f4",
      from: "agent",
      to: "llm",
      label: "发送完整对话上下文",
      data: "pii",
      encrypted: true,
      risk: {
        level: "high",
        title: "未脱敏 PII 传入外部模型日志",
        fix: "调用推理前对邮箱与手机号执行占位脱敏",
      },
    },
    {
      id: "f5",
      from: "agent",
      to: "stripe",
      label: "查询退款凭证",
      data: "internal",
      encrypted: true,
      redacted: true,
    },
    {
      id: "f6",
      from: "agent",
      to: "slack",
      label: "同步升级工单摘要",
      data: "pii",
      encrypted: true,
      risk: { level: "medium", title: "共享频道暴露客户联系方式", fix: "仅发送工单号与脱敏后摘要" },
    },
  ],
  trace: ["f1", "f3", "f4", "f5", "f6"],
};

export const CI_SANDBOX_THREAT_DATA: ThreatModelData = {
  nodes: [
    { id: "dev", name: "开发者", kind: "person", col: 0, row: 0 },
    { id: "bot", name: "代码审查代理", kind: "agent", col: 1, row: 0 },
    { id: "vault", name: "密钥库", kind: "store", col: 2, row: 0 },
  ],
  boundaries: [{ id: "ci", label: "CI 沙箱边界", nodes: ["bot", "vault"] }],
  flows: [
    { id: "c1", from: "dev", to: "bot", label: "提交 PR 差异", data: "internal", encrypted: true },
    {
      id: "c2",
      from: "bot",
      to: "vault",
      label: "读取部署 Token",
      data: "secret",
      risk: { level: "medium", title: "只读代理持有写权限凭据", fix: "收敛为只读临时凭据" },
    },
  ],
};

export interface SecurityAuditApiResponse {
  actors: {
    key: string;
    title: string;
    role: "person" | "agent" | "store" | "service";
    grid: [number, number];
  }[];
  trust_zones: { zone_id: string; zone_name: string; actor_keys: string[] }[];
  channels: {
    channel_id: string;
    source: string;
    target: string;
    summary: string;
    contains_pii?: boolean;
    finding?: { severity: "high" | "medium"; headline: string; remediation: string };
  }[];
}

export const SECURITY_AUDIT_API_RESPONSE: SecurityAuditApiResponse = {
  actors: [
    { key: "client", title: "Browser client", role: "person", grid: [0, 0] },
    { key: "copilot", title: "Billing copilot", role: "agent", grid: [1, 0] },
    { key: "crm", title: "External CRM", role: "service", grid: [2, 0] },
  ],
  trust_zones: [{ zone_id: "vpc", zone_name: "Private VPC", actor_keys: ["copilot"] }],
  channels: [
    {
      channel_id: "ch1",
      source: "client",
      target: "copilot",
      summary: "Submit invoice query",
      contains_pii: true,
    },
    {
      channel_id: "ch2",
      source: "copilot",
      target: "crm",
      summary: "Sync customer profile",
      contains_pii: true,
      finding: {
        severity: "high",
        headline: "Unredacted PII synced to external CRM",
        remediation: "Hash email and phone fields before dispatch",
      },
    },
  ],
};

export const toThreatModelData = (res: SecurityAuditApiResponse): ThreatModelData => ({
  nodes: res.actors.map((a) => ({
    id: a.key,
    name: a.title,
    kind: a.role,
    col: a.grid[0],
    row: a.grid[1],
  })),
  boundaries: res.trust_zones.map((z) => ({
    id: z.zone_id,
    label: z.zone_name,
    nodes: z.actor_keys,
  })),
  flows: res.channels.map((ch) => ({
    id: ch.channel_id,
    from: ch.source,
    to: ch.target,
    label: ch.summary,
    data: ch.contains_pii ? "pii" : "internal",
    encrypted: true,
    risk: ch.finding
      ? {
          level: ch.finding.severity,
          title: ch.finding.headline,
          fix: ch.finding.remediation,
        }
      : undefined,
  })),
});

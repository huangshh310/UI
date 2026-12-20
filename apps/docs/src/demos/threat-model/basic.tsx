"use client";

import {
  ThreatModel,
  type ThreatBoundary,
  type ThreatFlow,
  type ThreatNode,
} from "@matt-ui/motion";
import { useState } from "react";

const NODES: readonly ThreatNode[] = [
  { id: "user", name: "客户终端", detail: "Web App", kind: "person", col: 0, row: 0 },
  {
    id: "agent",
    name: "客服智能体",
    detail: "LLM Runtime",
    kind: "agent",
    col: 1,
    row: 0,
    tags: ["RAG"],
  },
  {
    id: "db",
    name: "订单数据库",
    detail: "PostgreSQL",
    kind: "store",
    col: 2,
    row: 0,
    tags: ["PII"],
  },
  { id: "webhook", name: "第三方通知", detail: "External API", kind: "service", col: 2, row: 1 },
];

const BOUNDARIES: readonly ThreatBoundary[] = [
  { id: "vpc", label: "生产 VPC 信任边界", nodes: ["agent", "db"] },
];

const FLOWS: readonly ThreatFlow[] = [
  { id: "f1", from: "user", to: "agent", label: "查询订单状态", data: "pii", encrypted: true },
  {
    id: "f2",
    from: "agent",
    to: "db",
    label: "SELECT order_info",
    data: "pii",
    encrypted: true,
    redacted: true,
  },
  {
    id: "f3",
    from: "agent",
    to: "webhook",
    label: "推送完整客户手机号",
    data: "pii",
    encrypted: true,
    risk: {
      level: "high",
      title: "未脱敏 PII 跨边界外发",
      fix: "外发前对手机号与地址执行掩码脱敏",
    },
  },
];

export function ThreatModelBasic() {
  const [resolved, setResolved] = useState<string[]>([]);

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-2">
      <ThreatModel
        boundaries={BOUNDARIES}
        flows={FLOWS}
        name="客服智能体数据流威胁模型"
        nodes={NODES}
        onResolve={(flowId: string) =>
          setResolved((prev) => (prev.includes(flowId) ? prev : [...prev, flowId]))
        }
        trace={["f1", "f2", "f3"]}
      />
      {resolved.length > 0 ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          已标记处置的风险流：{resolved.join(", ")}
        </p>
      ) : null}
    </div>
  );
}

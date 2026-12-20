"use client";

import {
  ThreatModel,
  type ThreatBoundary,
  type ThreatFlow,
  type ThreatNode,
} from "@matt-ui/motion";
import { useState } from "react";

const NODES: readonly ThreatNode[] = [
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
];

const BOUNDARIES: readonly ThreatBoundary[] = [
  { id: "cloud", label: "自有云信任边界", nodes: ["docs", "agent", "db"] },
  { id: "third", label: "第三方外部服务", nodes: ["llm", "stripe", "slack"] },
];

const FLOWS: readonly ThreatFlow[] = [
  { id: "f1", from: "user", to: "agent", label: "提交售后咨询", data: "pii", encrypted: true },
  { id: "f2", from: "docs", to: "agent", label: "检索公开 FAQ", data: "public", encrypted: true },
  { id: "f3", from: "db", to: "agent", label: "读取客户订单与邮箱", data: "pii", encrypted: true },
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
];

export function ThreatModelBasic() {
  const [resolved, setResolved] = useState<string[]>([]);

  return (
    <div className="mx-auto flex w-full max-w-[48rem] flex-col gap-2">
      <ThreatModel
        boundaries={BOUNDARIES}
        flows={FLOWS}
        name="客服智能体数据流威胁模型"
        nodes={NODES}
        onResolve={(flowId: string) =>
          setResolved((prev) => (prev.includes(flowId) ? prev : [...prev, flowId]))
        }
        trace={["f1", "f3", "f4", "f5", "f6"]}
      />
      {resolved.length > 0 ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          已标记处置的风险流：{resolved.join(", ")}
        </p>
      ) : null}
    </div>
  );
}

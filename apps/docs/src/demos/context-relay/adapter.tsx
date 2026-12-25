"use client";

import {
  ContextRelay,
  type ContextRelayData,
  type RelayInstanceStatus,
  type RelaySourceKind,
  type RelayTaskStatus,
} from "@matt-ui/motion";

interface ExternalRunPayload {
  sessions: readonly {
    sessionId: string;
    displayName: string;
    modelName: string;
    state: RelayInstanceStatus;
    message: string;
    used: number;
    capacity: number;
    footnote: string;
  }[];
  workItems: readonly {
    key: string;
    headline: string;
    origin: string;
    kind: RelaySourceKind;
    stage: RelayTaskStatus;
    sessionId: string;
    category: string;
    estimatedTokens: number;
  }[];
  transfers: readonly {
    transferId: string;
    sourceSession: string;
    targetSession: string;
    digest: string;
    digestTokens: number;
  }[];
}

const EXTERNAL_RUN: ExternalRunPayload = {
  sessions: [
    {
      sessionId: "sess-01",
      displayName: "合规审计 #1",
      modelName: "长上下文模型",
      state: "retired",
      message: "已归档前序条款核查记录",
      used: 162_000,
      capacity: 200_000,
      footnote: "超过 75% 阈值后自动交接",
    },
    {
      sessionId: "sess-02",
      displayName: "合规审计 #2",
      modelName: "长上下文模型",
      state: "working",
      message: "正在校对跨境传输附件清单",
      used: 34_000,
      capacity: 200_000,
      footnote: "已继承 2.8k 浓缩交接摘要",
    },
  ],
  workItems: [
    {
      key: "wk-1",
      headline: "核验服务条款更新差异",
      origin: "terms.policy.example",
      kind: "file",
      stage: "done",
      sessionId: "sess-01",
      category: "条款",
      estimatedTokens: 24_000,
    },
    {
      key: "wk-2",
      headline: "整理安全评测问卷答复",
      origin: "security.portal.example",
      kind: "reviews",
      stage: "done",
      sessionId: "sess-01",
      category: "评测",
      estimatedTokens: 29_000,
    },
    {
      key: "wk-3",
      headline: "校对数据处理附录明细表",
      origin: "dpa-matrix.sheet.example",
      kind: "table",
      stage: "working",
      sessionId: "sess-02",
      category: "附录",
      estimatedTokens: 21_000,
    },
    {
      key: "wk-4",
      headline: "生成合规复核结论简报",
      origin: "audit-brief.doc.example",
      kind: "file",
      stage: "queued",
      sessionId: "sess-02",
      category: "简报",
      estimatedTokens: 16_000,
    },
  ],
  transfers: [
    {
      transferId: "tr-1",
      sourceSession: "sess-01",
      targetSession: "sess-02",
      digest: "条款差异与安全问卷复核无阻塞项，已标记 3 处待确认的附录字段移交后续核对。",
      digestTokens: 2_800,
    },
  ],
};

const adaptRunPayload = (raw: ExternalRunPayload): ContextRelayData => ({
  instances: raw.sessions.map((s) => ({
    id: s.sessionId,
    name: s.displayName,
    model: s.modelName,
    status: s.state,
    activity: s.message,
    contextUsed: s.used,
    contextLimit: s.capacity,
    lastNote: s.footnote,
  })),
  tasks: raw.workItems.map((item) => ({
    id: item.key,
    title: item.headline,
    source: item.origin,
    sourceKind: item.kind,
    status: item.stage,
    assignee: item.sessionId,
    tags: [{ label: item.category }],
    tokens: item.estimatedTokens,
  })),
  handoffs: raw.transfers.map((tr) => ({
    id: tr.transferId,
    from: tr.sourceSession,
    to: tr.targetSession,
    summary: tr.digest,
    tokens: tr.digestTokens,
  })),
});

export default function ContextRelayAdapterDemo() {
  return (
    <div className="flex w-full items-center justify-center p-2">
      <ContextRelay data={EXTERNAL_RUN} adapter={adaptRunPayload} warnAt={0.75} />
    </div>
  );
}

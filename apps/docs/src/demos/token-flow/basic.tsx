"use client";

import {
  TokenFlow,
  type TokenLink,
  type TokenModel,
  type TokenOutcome,
  type TokenSource,
} from "@matt-ui/motion";

const SOURCES: readonly TokenSource[] = [
  { id: "sys", label: "系统提示词", kind: "system" },
  { id: "user", label: "用户输入", kind: "user" },
  { id: "tool", label: "工具返回", kind: "tool" },
  { id: "file", label: "文档检索", kind: "file" },
];

const MODELS: readonly TokenModel[] = [
  { id: "sonnet", label: "Sonnet 4.5", price: 3 },
  { id: "haiku", label: "Haiku 4.5", price: 0.8 },
];

const OUTCOMES: readonly TokenOutcome[] = [
  { id: "delivered", label: "有效交付", tone: "delivered" },
  { id: "retried", label: "重试消耗", tone: "retried" },
  { id: "wasted", label: "截断浪费", tone: "wasted" },
];

const LINKS: readonly TokenLink[] = [
  { from: "sys", to: "sonnet", tokens: 12_000, cost: 0.036 },
  { from: "user", to: "sonnet", tokens: 18_500, cost: 0.056 },
  { from: "tool", to: "sonnet", tokens: 34_000, cost: 0.102 },
  { from: "file", to: "haiku", tokens: 26_000, cost: 0.021 },
  { from: "sonnet", to: "delivered", tokens: 52_000, cost: 0.156 },
  { from: "sonnet", to: "retried", tokens: 8_500, cost: 0.026 },
  { from: "sonnet", to: "wasted", tokens: 4_000, cost: 0.012 },
  { from: "haiku", to: "delivered", tokens: 23_000, cost: 0.018 },
  { from: "haiku", to: "wasted", tokens: 3_000, cost: 0.003 },
];

export function TokenFlowBasic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <TokenFlow
        defaultUnit="tokens"
        links={LINKS}
        models={MODELS}
        outcomes={OUTCOMES}
        previous={{ tokens: 82_000, cost: 0.19 }}
        sources={SOURCES}
        streaming
        title="上下文 Token 流向分析"
      />
    </div>
  );
}

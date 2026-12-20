"use client";

import {
  TokenFlow,
  type TokenLink,
  type TokenModel,
  type TokenOutcome,
  type TokenSource,
} from "@matt-ui/motion";
import { useEffect, useState } from "react";

const SOURCES: readonly TokenSource[] = [
  { id: "sys", label: "系统提示词", kind: "system" },
  { id: "user", label: "用户输入", kind: "user" },
  { id: "agent", label: "代理轮次", kind: "agent" },
  { id: "tool", label: "工具返回", kind: "tool" },
  { id: "file", label: "文档检索", kind: "file" },
  { id: "mem", label: "长期记忆", kind: "memory" },
];

const MODELS: readonly TokenModel[] = [
  { id: "sonnet", label: "Sonnet 4.5", price: 6 },
  { id: "gpt", label: "GPT-5.5", price: 5 },
  { id: "flash", label: "Flash 3", price: 0.6 },
];

const OUTCOMES: readonly TokenOutcome[] = [
  { id: "delivered", label: "有效交付", tone: "delivered" },
  { id: "retried", label: "重试消耗", tone: "retried" },
  { id: "wasted", label: "取消浪费", tone: "wasted" },
];

const BASE_LINKS: readonly TokenLink[] = [
  { from: "sys", to: "sonnet", tokens: 14_000, cost: 0.07 },
  { from: "user", to: "sonnet", tokens: 6_000, cost: 0.03 },
  { from: "agent", to: "sonnet", tokens: 13_600, cost: 0.06 },
  { from: "tool", to: "sonnet", tokens: 112_000, cost: 0.62 },
  { from: "tool", to: "gpt", tokens: 38_000, cost: 0.19 },
  { from: "tool", to: "flash", tokens: 20_000, cost: 0.01 },
  { from: "file", to: "sonnet", tokens: 48_000, cost: 0.28 },
  { from: "file", to: "flash", tokens: 48_000, cost: 0.03 },
  { from: "mem", to: "gpt", tokens: 18_600, cost: 0.09 },
  { from: "mem", to: "flash", tokens: 4_000, cost: 0.01 },
  { from: "sonnet", to: "delivered", tokens: 148_000, cost: 0.72 },
  { from: "sonnet", to: "retried", tokens: 40_000, cost: 0.21 },
  { from: "sonnet", to: "wasted", tokens: 5_600, cost: 0.03 },
  { from: "gpt", to: "delivered", tokens: 38_000, cost: 0.19 },
  { from: "gpt", to: "retried", tokens: 17_200, cost: 0.08 },
  { from: "gpt", to: "wasted", tokens: 1_400, cost: 0.01 },
  { from: "flash", to: "delivered", tokens: 68_000, cost: 0.04 },
  { from: "flash", to: "wasted", tokens: 4_000, cost: 0.01 },
];

export function TokenFlowBasic() {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setScale((prev) => (prev >= 1.18 ? 0.94 : +(prev + 0.04).toFixed(2)));
    }, 1400);
    return () => window.clearInterval(timer);
  }, []);

  const links = BASE_LINKS.map((l) => ({
    ...l,
    tokens: Math.round(l.tokens * scale),
    cost: Number(((l.cost ?? 0) * scale).toFixed(3)),
  }));

  return (
    <div className="mx-auto w-full max-w-[46rem]">
      <TokenFlow
        defaultUnit="tokens"
        links={links}
        models={MODELS}
        outcomes={OUTCOMES}
        previous={{ tokens: 381_000, cost: 1.72 }}
        sources={SOURCES}
        streaming
        title="上下文 Token 流向分析"
      />
    </div>
  );
}

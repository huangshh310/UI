"use client";

import {
  TokenFlow,
  type TokenLink,
  type TokenModel,
  type TokenOutcome,
  type TokenSource,
} from "@matt-ui/motion";

const SOURCES: readonly TokenSource[] = [
  { id: "agent", label: "代理历史", kind: "agent" },
  { id: "mem", label: "长期记忆", kind: "memory" },
];

const MODELS: readonly TokenModel[] = [{ id: "pro", label: "Pro 推理模型", price: 5 }];

const OUTCOMES: readonly TokenOutcome[] = [
  { id: "ok", label: "有效交付", tone: "delivered" },
  { id: "retry", label: "重试消耗", tone: "retried" },
];

const LINKS: readonly TokenLink[] = [
  { from: "agent", to: "pro", tokens: 42_000, cost: 0.21 },
  { from: "mem", to: "pro", tokens: 18_000, cost: 0.09 },
  { from: "pro", to: "ok", tokens: 52_000, cost: 0.26 },
  { from: "pro", to: "retry", tokens: 8_000, cost: 0.04 },
];

export function TokenFlowClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <TokenFlow
        defaultUnit="cost"
        links={LINKS}
        models={MODELS}
        outcomes={OUTCOMES}
        sources={SOURCES}
        surface="classic"
        title="费用流向托盘视图"
      />
    </div>
  );
}

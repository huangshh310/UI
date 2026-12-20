"use client";

import { ToolCallsNetwork, type NetworkAgent, type NetworkCall } from "@matt-ui/motion";

const AGENTS: readonly NetworkAgent[] = [{ id: "bot", name: "值守代理" }];

const CALLS: readonly NetworkCall[] = [
  {
    id: "c1",
    name: "gpt-4.1-mini",
    kind: "llm",
    status: "done",
    agent: "bot",
    start: 0,
    end: 820,
    tokensIn: 1400,
    tokensOut: 320,
    request: { prompt: "检查队列积压状态" },
    response: { action: "inspect_queue" },
  },
  {
    id: "c2",
    name: "inspect_queue",
    kind: "tool",
    status: "running",
    agent: "bot",
    start: 850,
    end: 1450,
    bytes: 4096,
    request: { queue: "billing-events" },
  },
];

export function ToolCallsNetworkClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <ToolCallsNetwork
        agents={AGENTS}
        calls={CALLS}
        live
        surface="classic"
        title="Classic 网络检查器"
      />
    </div>
  );
}

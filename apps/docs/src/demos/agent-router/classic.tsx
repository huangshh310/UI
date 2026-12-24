"use client";

import { AgentRouter } from "@matt-ui/motion";
import { AGENT_ROUTER_SAMPLE_DATA } from "./data";

export default function AgentRouterClassicDemo() {
  return (
    <div className="flex w-full items-center justify-center p-2">
      <AgentRouter data={AGENT_ROUTER_SAMPLE_DATA} layout="columns" surface="classic" />
    </div>
  );
}

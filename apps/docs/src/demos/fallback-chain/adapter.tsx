"use client";

import { FallbackChain } from "@matt-ui/motion";
import { GATEWAY_TRACE_RESPONSE, toFallbackChainData } from "./data";

export default function FallbackChainAdapterDemo() {
  return (
    <div className="w-full min-w-0">
      <FallbackChain
        title="网关路由追踪"
        data={GATEWAY_TRACE_RESPONSE}
        adapter={toFallbackChainData}
        formatValue={(cost) => `¥${(cost * 7.2).toFixed(4)}`}
        labels={{
          request: "入口",
          response: "出口",
          summaryAnswered: "路由完成",
        }}
      />
    </div>
  );
}

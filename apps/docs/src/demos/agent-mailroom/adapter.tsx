"use client";

import { AgentMailroom } from "@matt-ui/motion";
import { HELPDESK_FEED_RESPONSE, toAgentMailroomData } from "./data";

export default function AgentMailroomAdapterDemo() {
  return (
    <div className="w-full max-w-[920px]">
      <AgentMailroom
        title="运维与安全分拣台"
        data={HELPDESK_FEED_RESPONSE}
        adapter={toAgentMailroomData}
        labels={{
          inboxTitle: "待接入队列",
          youTitle: "人工复核",
          dispatcherName: "路由引擎",
        }}
      />
    </div>
  );
}

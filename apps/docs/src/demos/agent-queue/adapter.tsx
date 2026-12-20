"use client";

import { AgentQueue } from "@matt-ui/motion";
import { BROKER_QUEUE_RESPONSE, toAgentQueueData } from "./data";

export default function AgentQueueAdapterDemo() {
  return (
    <div className="w-full max-w-[920px]">
      <AgentQueue
        title="异步作业调度"
        name="broker-main"
        data={BROKER_QUEUE_RESPONSE}
        adapter={toAgentQueueData}
        backpressure={8}
        labels={{
          metricWaiting: "待执行",
          metricRunning: "并发中",
          chartTitle: "积压趋势",
        }}
      />
    </div>
  );
}

"use client";

import { AgentSequence } from "@matt-ui/ui";
import { SPAN_TRACE_RESPONSE, toAgentSequenceData } from "./data";

export default function AgentSequenceAdapterDemo() {
  return (
    <AgentSequence
      className="mx-auto w-full max-w-[760px]"
      title="Incident Triage Trace"
      data={SPAN_TRACE_RESPONSE}
      adapter={toAgentSequenceData}
      running={false}
      labels={{
        messageCount: (count) => `${count} messages`,
        typeCall: "Call",
        typeReply: "Reply",
        sentAt: (time) => `Sent at ${time}`,
        durationReply: (duration) => `Duration ${duration}`,
        durationCall: (duration) => `Replied in ${duration}`,
        durationSeconds: (minutes, seconds) => `${minutes > 0 ? `${minutes}m ` : ""}${seconds}s`,
        closeDetail: "Close",
      }}
    />
  );
}

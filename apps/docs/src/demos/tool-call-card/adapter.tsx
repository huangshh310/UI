"use client";

import { ToolCallCard, ToolCallGroup } from "@matt-ui/motion";
import { useState } from "react";
import { AGENT_TOOL_EVENTS, toToolCall } from "./data";

export default function ToolCallCardAdapter() {
  const [message, setMessage] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[29rem] gap-2">
      <ToolCallGroup
        defaultOpen
        labels={{
          title: (count) => `${count} tool calls`,
          running: "Calling tools…",
          failed: (count) => `${count} failed`,
        }}
      >
        {AGENT_TOOL_EVENTS.map((event) => (
          <ToolCallCard
            key={event.tool_name}
            data={event}
            adapter={toToolCall}
            labels={{ retryCall: "Retry", failed: "Failed", copied: "Copied" }}
            onRetryCall={(call) => setMessage(`Re-dispatched ${call.name}`)}
          />
        ))}
      </ToolCallGroup>
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}

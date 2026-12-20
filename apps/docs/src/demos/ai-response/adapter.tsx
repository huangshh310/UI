"use client";

import { AiResponse } from "@matt-ui/motion";
import { CHAT_API_PAYLOAD, toAiResponseData } from "./data";

export default function AiResponseAdapterDemo() {
  return (
    <div className="w-full max-w-2xl">
      <AiResponse
        model={CHAT_API_PAYLOAD.model_id}
        timestamp={`${(CHAT_API_PAYLOAD.latency_ms / 1000).toFixed(2)}s`}
        data={CHAT_API_PAYLOAD}
        adapter={toAiResponseData}
        defaultToolsOpen
        onRegenerate={() => {}}
        onFeedbackChange={() => {}}
        labels={{
          toolsSummary: (count) => `Used ${count} tool`,
          sourcesSummary: (count) => `References (${count})`,
          copy: "Copy response",
          copyCode: "Copy code block",
          regenerate: "Regenerate",
          feedbackUp: "Helpful",
          feedbackDown: "Needs work",
        }}
      />
    </div>
  );
}

"use client";

import { InferenceTrace } from "@matt-ui/motion";
import { OLLAMA_TRACE_RESPONSE, toInferenceTrace } from "./data";

export default function InferenceTraceAdapterDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <InferenceTrace
        data={OLLAMA_TRACE_RESPONSE}
        adapter={toInferenceTrace}
        formatDuration={(ms) => `${(ms / 1000).toFixed(2)}s`}
        labels={{
          title: "Inference trace",
          done: "Done in",
          running: "Running",
          firstToken: "TTFT",
          tokens: "Output tokens",
          speed: (value) => `${value} tokens/s`,
        }}
      />
    </div>
  );
}

"use client";

import { InferenceTrace } from "@matt-ui/motion";
import { buildLlamaTrace, LLAMA_TOTAL_MS } from "./data";

const TRACE = buildLlamaTrace(LLAMA_TOTAL_MS);

export default function InferenceTraceClassicDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <InferenceTrace surface="classic" data={TRACE} now={LLAMA_TOTAL_MS} span={6000} />
    </div>
  );
}

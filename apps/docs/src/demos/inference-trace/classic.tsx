"use client";

import { InferenceTrace } from "@matt-ui/motion";
import {
  buildLlamaSteps,
  LLAMA_FIRST_TOKEN_MS,
  LLAMA_TOTAL_MS,
  LLAMA_TOTAL_TOKENS,
  LlamaMark,
} from "./data";

export default function InferenceTraceClassicDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <InferenceTrace
        surface="classic"
        model={{
          name: "Llama 3.1 8B",
          detail: "Q4_K_M · MacBook Pro M3 Max",
          icon: <LlamaMark />,
        }}
        steps={buildLlamaSteps(LLAMA_TOTAL_MS)}
        now={LLAMA_TOTAL_MS}
        span={6000}
        firstToken={LLAMA_FIRST_TOKEN_MS}
        tokens={LLAMA_TOTAL_TOKENS}
        speed={43.1}
      />
    </div>
  );
}

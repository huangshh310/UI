"use client";

import { RerankList } from "@matt-ui/motion";
import { RETRIEVAL_API_RESPONSE, toRerankQueries } from "./data";

export default function RerankListAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[480px]">
      <RerankList
        autoPlay={false}
        topK={2}
        model={{ id: "cross-en", name: "Cross-Encoder", subtitle: "Semantic rerank" }}
        data={RETRIEVAL_API_RESPONSE}
        adapter={toRerankQueries}
        formatValue={(score) => `${Math.round(score * 100)}%`}
        labels={{
          chunkCount: (count) => `${count} chunks`,
          similarity: "Vector",
          relevance: "Relevance",
          intoPrompt: "→ Prompt",
          cutoffSelected: "Included in prompt",
          cutoffEmpty: "No chunks selected",
          reason: "Reason",
        }}
      />
    </div>
  );
}

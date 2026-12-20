"use client";

import { AiCitation, type AiCitationSource } from "@matt-ui/ui";
import { useState } from "react";
import { RAG_SEARCH_RESPONSE, toCitationData } from "./data";

export default function AiCitationAdapterDemo() {
  const [activeId, setActiveId] = useState(RAG_SEARCH_RESPONSE.hits[0]?.chunkId);
  const [picked, setPicked] = useState<AiCitationSource | null>(null);
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-2">
      <AiCitation
        title="Knowledge Retrieval"
        data={RAG_SEARCH_RESPONSE}
        adapter={toCitationData}
        activeId={activeId}
        onActiveIdChange={setActiveId}
        onSelect={setPicked}
        formatValue={(score) => `${score}%`}
        labels={{
          sourcesHeading: "Sources",
          citationBadge: (index) => `Citation ${index}`,
          relevance: (score) => `Score ${score}`,
          openSource: (domain) => `Open ${domain}`,
          updatedAt: (date) => `Indexed ${date}`,
        }}
      />
      <output className="min-h-4 text-right text-xs text-muted-foreground">
        {picked ? `Selected: [${picked.index}] ${picked.title}` : ""}
      </output>
    </div>
  );
}

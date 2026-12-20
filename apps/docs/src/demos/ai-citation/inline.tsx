"use client";

import { AiCitation } from "@matt-ui/ui";
import { COFFEE_CITATION_DATA } from "./data";

export default function AiCitationInlineDemo() {
  return (
    <div className="w-full max-w-2xl rounded-2xl border border-solid border-border/80 bg-card p-5 shadow-xs dark:border-white/10">
      <AiCitation variant="inline" data={COFFEE_CITATION_DATA} />
    </div>
  );
}

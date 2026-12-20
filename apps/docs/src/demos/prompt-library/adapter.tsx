"use client";

import { PromptLibrary } from "@matt-ui/motion";
import { PROMPT_CATALOG_API_RESPONSE, toPromptLibraryData } from "./data";

export default function PromptLibraryAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[620px]">
      <PromptLibrary
        title="Prompts"
        data={PROMPT_CATALOG_API_RESPONSE}
        adapter={toPromptLibraryData}
        labels={{
          searchPlaceholder: "Filter prompts…",
          searchAria: "Filter prompt templates",
          noMatches: "No matching prompts",
          preview: "Preview",
          filledProgress: (filled, total) => `${filled}/${total} filled`,
          tokenEstimate: (tokens) => `~${tokens} tokens`,
          copy: "Copy",
          copied: "Copied",
          useAction: "Insert prompt",
        }}
        onCopy={() => {}}
        onUse={() => {}}
      />
    </div>
  );
}

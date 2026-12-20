"use client";

import { PromptHistory } from "@matt-ui/ui";
import { RAW_THREAD_RESPONSE, toPromptHistory } from "./data";

export default function PromptHistoryAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[600px]">
      <PromptHistory
        chat="Release v2.4 Changelog"
        data={RAW_THREAD_RESPONSE}
        adapter={toPromptHistory}
        formatCost={(amount) => `US$${amount.toFixed(2)}`}
        labels={{
          title: "Prompt History",
          turnCount: (count) => `${count} prompts`,
          versionCount: (count) => `${count} versions`,
          stopped: "Stopped",
        }}
      />
    </div>
  );
}

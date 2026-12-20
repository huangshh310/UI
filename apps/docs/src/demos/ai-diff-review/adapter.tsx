"use client";

import { AiDiffReview } from "@matt-ui/ui";
import { useState } from "react";
import { GIT_PATCH_RESPONSE, toDiffReviewData } from "./data";

export default function AiDiffReviewAdapterDemo() {
  const [selectedIds, setSelectedIds] = useState<string[]>(["p2", "p3", "p4"]);
  const [applied, setApplied] = useState(false);
  const [notice, setNotice] = useState("");
  return (
    <div className="mx-auto grid w-full max-w-2xl gap-2">
      <AiDiffReview
        data={GIT_PATCH_RESPONSE}
        adapter={toDiffReviewData}
        selectedIds={selectedIds}
        onSelectedIdsChange={setSelectedIds}
        applied={applied}
        onApply={(ids) => {
          setApplied(true);
          setNotice(`Applied lines: ${ids.join(", ")}`);
        }}
        onRejectAll={() => {
          setApplied(false);
          setNotice("All changes discarded");
        }}
        onReset={() => {
          setApplied(false);
          setNotice("");
        }}
        labels={{
          selectAll: "Select all",
          deselectAll: "Clear all",
          acceptLine: (ln) => `Accept line ${ln}`,
          selectedCount: (s, t) => `${s} / ${t} changes selected`,
          appliedStatus: "Changes applied",
          apply: (n) => `Apply ${n} changes`,
          rejectAll: "Discard",
          reset: "Review again",
        }}
      />
      <output className="min-h-4 text-right text-xs text-muted-foreground">{notice}</output>
    </div>
  );
}

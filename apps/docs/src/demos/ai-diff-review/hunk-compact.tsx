"use client";

import { HunkDiffReview } from "@matt-ui/ui";
import { SINGLE_HUNK_DIFF } from "./hunk-diff.data";

export default function HunkDiffCompactDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <HunkDiffReview
        data={SINGLE_HUNK_DIFF}
        defaultView="split"
        bodyHeight={200}
        onApply={() => undefined}
      />
    </div>
  );
}

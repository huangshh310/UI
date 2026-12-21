"use client";

import { HunkDiffReview } from "@matt-ui/ui";
import { RETRY_BACKOFF_DIFF } from "./hunk-diff.data";

export default function HunkDiffStreamingDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <HunkDiffReview data={RETRY_BACKOFF_DIFF} shown={7} bodyHeight={320} />
    </div>
  );
}

"use client";

import { AiDiffReview } from "@matt-ui/ui";
import { useState } from "react";
import { COPY_REWRITE_DIFF_DATA } from "./data";

export default function AiDiffReviewCopyRewriteDemo() {
  const [applied, setApplied] = useState(false);
  return (
    <div className="w-full max-w-2xl">
      <AiDiffReview
        theme="adaptive"
        data={COPY_REWRITE_DIFF_DATA}
        applied={applied}
        onApply={() => setApplied(true)}
        onRejectAll={() => setApplied(false)}
        onReset={() => setApplied(false)}
      />
    </div>
  );
}

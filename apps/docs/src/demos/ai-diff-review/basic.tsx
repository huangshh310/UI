"use client";

import { AiDiffReview } from "@matt-ui/ui";
import { useState } from "react";
import { SHADOWS_DIFF_DATA } from "./data";

export default function AiDiffReviewBasicDemo() {
  const [applied, setApplied] = useState(false);
  return (
    <AiDiffReview
      className="max-w-2xl"
      theme="obsidian"
      data={SHADOWS_DIFF_DATA}
      applied={applied}
      onApply={() => setApplied(true)}
      onRejectAll={() => setApplied(false)}
      onReset={() => setApplied(false)}
    />
  );
}

"use client";

import { AiDiffReview } from "@matt-ui/ui";
import { useState } from "react";
import { REGISTRY_CONFIG_DIFF_DATA } from "./data";

export default function AiDiffReviewConfigDemo() {
  const [applied, setApplied] = useState(false);
  return (
    <AiDiffReview
      className="max-w-2xl"
      theme="adaptive"
      data={REGISTRY_CONFIG_DIFF_DATA}
      applied={applied}
      onApply={() => setApplied(true)}
      onReset={() => setApplied(false)}
    />
  );
}

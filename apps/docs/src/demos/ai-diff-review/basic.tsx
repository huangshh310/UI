"use client";

import { AiDiffReview } from "@matt-ui/ui";

export default function AiDiffReviewBasicDemo() {
  return (
    <AiDiffReview
      className="max-w-2xl"
      summary="补充 1px 顶部内高光与微斜切阴影层次"
      language="css"
      theme="obsidian"
    />
  );
}

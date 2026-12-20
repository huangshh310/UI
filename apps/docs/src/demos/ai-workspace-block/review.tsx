"use client";

import { AiWorkspaceBlock } from "@matt-ui/ui";
import { REVIEW_THREADS, WORKSPACE_MODELS } from "./data";

export default function AiWorkspaceBlockReviewDemo() {
  return (
    <AiWorkspaceBlock
      className="max-w-2xl"
      data={REVIEW_THREADS}
      title="PR 审查副驾驶"
      variant="compact"
      models={WORKSPACE_MODELS}
      defaultModel="matt-flash"
      onSend={() => {}}
    />
  );
}

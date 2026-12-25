"use client";

import { AiReasoning } from "@matt-ui/motion";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { AUTH_SOURCE_DELAYS, AUTH_SOURCE_STEPS } from "./data";

export default function AiReasoningSourcesDemo() {
  const [runId, setRunId] = useState(0);

  return (
    <div className="mx-auto flex w-full max-w-[360px] flex-col gap-3">
      <div className="flex items-center justify-end">
        <button
          type="button"
          aria-label="重播检索来源"
          title="重播检索来源"
          onClick={() => setRunId((n) => n + 1)}
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-solid border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
        </button>
      </div>
      <AiReasoning
        key={runId}
        variant="sources"
        data={AUTH_SOURCE_STEPS}
        delays={AUTH_SOURCE_DELAYS}
      />
    </div>
  );
}

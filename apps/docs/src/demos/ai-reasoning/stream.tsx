"use client";

import { AiReasoning } from "@matt-ui/motion";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { AUTH_AUDIT_DELAYS, AUTH_AUDIT_STREAM_STEPS } from "./data";

export default function AiReasoningStreamDemo() {
  const [runId, setRunId] = useState(0);

  return (
    <div className="mx-auto flex w-full max-w-[360px] flex-col gap-3">
      <div className="flex items-center justify-end">
        <button
          type="button"
          aria-label="重播流式推演"
          title="重播流式推演"
          onClick={() => setRunId((n) => n + 1)}
          className="inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-solid border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <RotateCcw aria-hidden="true" className="size-3.5" />
        </button>
      </div>
      <AiReasoning
        key={runId}
        variant="collapsible"
        data={AUTH_AUDIT_STREAM_STEPS}
        delays={AUTH_AUDIT_DELAYS}
        collapseOnDone
        maxHeight={180}
      />
    </div>
  );
}

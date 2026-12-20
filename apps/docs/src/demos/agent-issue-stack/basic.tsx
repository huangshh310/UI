"use client";

import { AgentIssueStack } from "@matt-ui/motion";
import { useState } from "react";
import { DEMO_ISSUES } from "./data";

export default function AgentIssueStackBasic() {
  const [variant, setVariant] = useState<"stack" | "cycle">("stack");
  return (
    <div className="mx-auto flex w-full max-w-[360px] min-w-0 flex-col items-center gap-6">
      <div className="inline-flex rounded-lg bg-foreground/5 p-0.5 text-xs text-muted-foreground">
        {(["stack", "cycle"] as const).map((mode) => (
          <button
            key={mode}
            type="button"
            aria-pressed={variant === mode}
            onClick={() => setVariant(mode)}
            className="h-6 cursor-pointer rounded-md px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring aria-pressed:bg-card aria-pressed:text-card-foreground aria-pressed:shadow-xs"
          >
            {mode === "stack" ? "堆叠" : "循环"}
          </button>
        ))}
      </div>
      <div className="flex h-[268px] w-full items-center">
        <AgentIssueStack data={DEMO_ISSUES} variant={variant} label="智能体发现的问题" />
      </div>
    </div>
  );
}

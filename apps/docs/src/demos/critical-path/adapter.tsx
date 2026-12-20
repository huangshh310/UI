"use client";

import { CriticalPath } from "@matt-ui/motion";
import { useState } from "react";
import { toCriticalPath, TRACE_API_RESPONSE } from "./data";

export default function CriticalPathAdapterDemo() {
  const [message, setMessage] = useState("");

  return (
    <div className="grid w-full gap-2">
      <CriticalPath
        title="Fix flaky checkout test"
        data={TRACE_API_RESPONSE}
        adapter={toCriticalPath}
        step={1000}
        formatDuration={(ms) => `${(ms / 1000).toFixed(1)}s`}
        onEditsChange={(whatIf) =>
          setMessage(
            `What-if: run ends at ${(whatIf.end / 1000).toFixed(1)}s (was ${(whatIf.baseEnd / 1000).toFixed(1)}s)`,
          )
        }
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}

"use client";

import { RootCauseTree } from "@matt-ui/motion";
import { useState } from "react";
import { INCIDENT_API_RESPONSE, toRootCauseData } from "./data";

export default function RootCauseTreeAdapterDemo() {
  const [notice, setNotice] = useState("Click a confirmed root cause action to inspect payload.");

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-2">
      <RootCauseTree
        title="Root Cause Analysis"
        data={INCIDENT_API_RESPONSE}
        adapter={toRootCauseData}
        labels={{
          hideRuledOut: "Hide ruled out",
          filter: "Filter",
          rootCause: "Root cause",
          confirmed: "Confirmed",
          ruledOut: "Ruled out",
          open: "Pending",
          failure: "Failed",
          locatedRootCause: "Located",
          retryAction: "Re-run",
          fixAction: "Apply fix",
          copy: "Copy",
          copied: "Copied",
          summaryDesktop: (total, ruled) => `${total} hypotheses · ${ruled} ruled out`,
          summaryCompact: (total, ruled) => `${ruled}/${total} ruled out`,
        }}
        onAction={(cause, action) => setNotice(`${action.toUpperCase()} → ${cause.title}`)}
      />
      <span className="font-mono text-xs text-muted-foreground">{notice}</span>
    </div>
  );
}

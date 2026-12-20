"use client";

import { AwaySummary } from "@matt-ui/ui";
import { useState } from "react";
import { AWAY_DIGEST_API_RESPONSE, DEMO_NOW, toAwaySummaryData } from "./data";

export default function AwaySummaryAdapterDemo() {
  const [message, setMessage] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[600px] gap-2">
      <AwaySummary
        now={DEMO_NOW}
        data={AWAY_DIGEST_API_RESPONSE}
        adapter={toAwaySummaryData}
        formatDate={(since, now) => {
          const mins = Math.max(0, Math.floor((now.getTime() - since.getTime()) / 60_000));
          return `${Math.floor(mins / 60)}h ${mins % 60}m`;
        }}
        labels={{
          title: "While you were away",
          needsYou: (n) => `${n} needs input`,
          failed: (n) => `${n} failed`,
          done: (n) => `${n} completed`,
          kindNeedsYou: "Needs input",
          kindFailed: "Failed",
          kindDone: "Completed",
          actionNeedsYou: "Review",
          actionFailed: "Retry",
          actionDone: "Inspect",
          dismiss: "Got it",
          divider: (when, total) => `Away ${when} · ${total} updates`,
        }}
        onAction={(_id, item) => setMessage(`Triggered action for "${item.title}"`)}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}

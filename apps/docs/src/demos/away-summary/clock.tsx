"use client";

import { AwaySummary } from "@matt-ui/ui";
import { useState } from "react";
import { CLOCK_AWAY_DATA, CLOCK_NOW } from "./data";

export default function AwaySummaryClock() {
  const [message, setMessage] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[600px] gap-2">
      <AwaySummary
        now={CLOCK_NOW}
        timeStyle="clock"
        data={CLOCK_AWAY_DATA}
        onAction={(_id, item) => setMessage(`打开「${item.title}」详情`)}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}

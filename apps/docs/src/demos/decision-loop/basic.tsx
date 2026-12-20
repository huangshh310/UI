"use client";

import { DecisionLoop } from "@matt-ui/motion";
import { useState } from "react";
import { SUPPORT_REVIEW, TRIAGE_DATA, TRIAGE_RULES } from "./data";

export default function DecisionLoopBasic() {
  const [threshold, setThreshold] = useState(0.85);
  const [route, setRoute] = useState("");
  return (
    <div className="grid w-full gap-2">
      <DecisionLoop
        data={TRIAGE_DATA}
        rules={TRIAGE_RULES}
        review={SUPPORT_REVIEW}
        threshold={threshold}
        onThresholdChange={setThreshold}
        onRoute={(event, to) => setRoute(`${event.title} → ${to}`)}
      />
      <output className="mx-auto min-h-4 text-xs text-muted-foreground">{route}</output>
    </div>
  );
}

"use client";

import { AgentLedger } from "@matt-ui/motion";
import { useEffect, useState } from "react";
import { DEMO_LEDGER_ENTRIES, LEDGER_BASE_TIME } from "./data";

export default function AgentLedgerBasic() {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setElapsed((time) => time + 4000), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const [log, setLog] = useState<string[]>([]);
  return (
    <div className="flex w-full max-w-[760px] flex-col gap-3">
      <div className="rounded-3xl bg-muted/40 p-4 sm:p-6">
        <AgentLedger
          data={DEMO_LEDGER_ENTRIES}
          agent="发布助手"
          now={LEDGER_BASE_TIME - 20 * 1000 + elapsed}
          onUndo={(ids) => setLog((prev) => [`撤销 ${ids.join("、")}`, ...prev].slice(0, 4))}
          onRedo={(ids) => setLog((prev) => [`重做 ${ids.join("、")}`, ...prev].slice(0, 4))}
        />
      </div>
      <div aria-live="polite" className="min-h-5 text-xs text-muted-foreground" data-ledger-log="">
        {log.length > 0 ? log.join("；") : "悬停撤销可预览受影响的变更"}
      </div>
    </div>
  );
}

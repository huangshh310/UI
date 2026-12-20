"use client";

import { AgentLedger } from "@matt-ui/motion";
import { useState } from "react";
import { AUDIT_API_RESPONSE, LEDGER_BASE_TIME, toAgentLedgerData } from "./data";

export default function AgentLedgerAdapterDemo() {
  const [undone, setUndone] = useState<string[]>([]);

  return (
    <AgentLedger
      title="Audit Ledger"
      agent={AUDIT_API_RESPONSE.actor}
      data={AUDIT_API_RESPONSE}
      adapter={toAgentLedgerData}
      now={LEDGER_BASE_TIME}
      undone={undone}
      onUndoneChange={setUndone}
      onUndo={() => {}}
      onRedo={() => {}}
      formatDate={(at, now) => `${Math.max(0, Math.round((now - at) / 1000))}s ago`}
      labels={{
        totalCount: (count) => `${count} changes`,
        undoneCount: (count) => `· ${count} undone`,
        undo: "Undo",
        redo: "Redo",
        badgeUndone: "Undone",
        badgeIrreversible: "Irreversible",
        badgeCascadeUndo: "Also undone",
      }}
    />
  );
}

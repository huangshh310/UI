"use client";

/**
 * 示例：DecisionInbox 的 adapter。data 直接传入后端请求结构，adapter 转换为 DecisionInboxItem[]；
 * labels 覆盖为英文文案。
 */
import { DecisionInbox } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_REQUESTS, toInboxItems } from "./data";

export default function DecisionInboxAdapterDemo() {
  const [log, setLog] = useState("");

  return (
    <div className="grid w-full max-w-xl gap-2">
      <DecisionInbox
        title="Agent requests"
        data={AGENT_REQUESTS}
        adapter={toInboxItems}
        onDecide={(id, optionId) => setLog(`${id} → ${optionId}`)}
        onUndo={(id) => setLog(`${id} → undone`)}
        labels={{
          waiting: (count) => `${count} waiting for you`,
          none: "Nothing waiting",
          selected: (label) => `Selected: ${label}`,
          undo: "Undo",
          empty: "All caught up",
          emptyHint: "New requests will show up here.",
        }}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{log}</output>
    </div>
  );
}

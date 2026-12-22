"use client";

import { AgentHandoffsScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_HANDOFFS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentHandoffsScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentHandoffsScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_HANDOFFS_SAMPLE_DATA}
        onSelectHandoff={(handoffId) => setLastEvent(`已选中交接节点 ${handoffId}`)}
        onApproveHandoff={(handoff, note) =>
          setLastEvent(`已批准继续交接 ${handoff.id}${note ? `（意见：${note}）` : ""}`)
        }
        onRejectHandoff={(handoff, note) =>
          setLastEvent(`已退回修改交接 ${handoff.id}${note ? `（意见：${note}）` : ""}`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}

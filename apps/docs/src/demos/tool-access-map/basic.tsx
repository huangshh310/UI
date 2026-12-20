"use client";

import { ToolAccessMap, type ToolAccessReplayPayload } from "@matt-ui/motion";
import { useState } from "react";
import { TOOL_ACCESS_BASIC_DATA } from "./data";

export default function ToolAccessMapBasic() {
  const [replayNote, setReplayNote] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[46rem] flex-col gap-2">
      <ToolAccessMap
        data={TOOL_ACCESS_BASIC_DATA}
        onReplay={({ call, tool, agent }: ToolAccessReplayPayload) =>
          setReplayNote(`已触发重放：${agent.name} -> ${tool.name}（调用 ${call.id}）`)
        }
        title="多智能体工具授权地图"
      />
      {replayNote ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          {replayNote}
        </p>
      ) : null}
    </div>
  );
}

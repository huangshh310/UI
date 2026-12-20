"use client";

/**
 * 示例：AiSurfaceAgent 在主区域与侧栏组合生成产物画布、知识引用溯源与层级拓扑树。
 */
import { AiSurfaceAgent } from "@matt-ui/ui";
import { useState } from "react";
import { WORKSPACE_VIEW } from "./data";

const AiSurfaceAgentKnowledge = () => {
  const [selected, setSelected] = useState<string>("limiter.ts");

  return (
    <div className="flex w-full flex-col gap-2.5">
      <AiSurfaceAgent
        uischema={WORKSPACE_VIEW}
        onAction={(ev) => {
          if (ev.payload?.selectedId) setSelected(String(ev.payload.selectedId));
        }}
      />
      <p className="m-0 font-mono text-xs text-muted-foreground">{`当前聚焦模块：${selected}`}</p>
    </div>
  );
};

export default AiSurfaceAgentKnowledge;

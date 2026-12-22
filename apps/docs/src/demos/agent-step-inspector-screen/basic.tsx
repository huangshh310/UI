"use client";

import { AgentStepInspectorScreen } from "@matt-ui/ui";
import { useState } from "react";
import { AGENT_STEP_INSPECTOR_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

export default function AgentStepInspectorScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AgentStepInspectorScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={AGENT_STEP_INSPECTOR_SAMPLE_DATA}
        onAskWhy={(item) => setLastEvent(`已展开异常原因分析：${item.label}`)}
        onRerunItem={(item) => setLastEvent(`已触发单条重跑修复：${item.label}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}

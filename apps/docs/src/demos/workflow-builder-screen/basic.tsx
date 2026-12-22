"use client";

import { WorkflowBuilderScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, WORKFLOW_BUILDER_SAMPLE_DATA } from "./data";

export default function WorkflowBuilderScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <WorkflowBuilderScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={WORKFLOW_BUILDER_SAMPLE_DATA}
        onSelectNode={(id) => setLastEvent(`已选中画布节点：${id}`)}
        onAddNode={(node) => setLastEvent(`已追加节点：${node.name}（${node.kind}）`)}
        onUpdateNode={(node) => setLastEvent(`已保存节点配置：${node.name}`)}
        onRunWorkflow={(traces) => setLastEvent(`已启动工作流试运行，共 ${traces.length} 步`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}

"use client";

import { AgentMonitor } from "@matt-ui/motion";
import { buildReleaseStageData } from "./data";

const CLASSIC_RUNNING = buildReleaseStageData(1);
const CLASSIC_FINISHED = buildReleaseStageData(4);

export default function AgentMonitorClassicDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-wrap items-start justify-center gap-8 p-4">
      <div className="flex flex-col items-start gap-2.5">
        <span className="text-xs font-medium text-muted-foreground">
          Classic 展开卡片（点击任意步骤展开命令详情）
        </span>
        <AgentMonitor
          data={CLASSIC_RUNNING}
          surface="classic"
          defaultSelectedStepId="build-notes"
        />
      </div>
      <div className="flex flex-col items-start gap-2.5">
        <span className="text-xs font-medium text-muted-foreground">
          折叠态 44px 工具栈条（悬停图标预览步骤）
        </span>
        <AgentMonitor data={CLASSIC_FINISHED} surface="classic" defaultFolded />
      </div>
    </div>
  );
}

"use client";

import { AutomationSidebar } from "@matt-ui/motion";
import { AUTOMATION_SIDEBAR_HIGH_USAGE_DATA } from "./data";

export default function AutomationSidebarClassicDemo() {
  return (
    <div className="mx-auto flex h-[648px] w-full max-w-[780px] items-stretch justify-center rounded-2xl border border-border/70 bg-secondary/35 p-3">
      <AutomationSidebar
        surface="classic"
        data={AUTOMATION_SIDEBAR_HIGH_USAGE_DATA}
        defaultCurrent="flow-triage"
        onSearch={() => {}}
        label="自动化工作流侧边栏（Classic 高水位示例）"
      />
    </div>
  );
}

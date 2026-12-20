"use client";

import { DashboardShellBlock } from "@matt-ui/ui";
import { useState } from "react";
import { CUSTOM_INSET_KPIS, DASHBOARD_SAMPLE_DATA } from "./data";

export default function DashboardShellBlockInsetDemo() {
  const [notice, setNotice] = useState("");

  return (
    <div className="flex w-full flex-col gap-2.5">
      <DashboardShellBlock
        workspaceName="Studio Ops"
        workspaceTier="Enterprise · Multi-Region"
        variant="inset"
        primaryActionLabel="触发生产发布"
        data={{ ...DASHBOARD_SAMPLE_DATA, kpis: CUSTOM_INSET_KPIS }}
        onNavChange={(navId) => setNotice(`已切换至分组：${navId}`)}
        onPrimaryAction={() => setNotice("已创建发布任务 #rel-2048")}
      />
      {notice && <output className="font-mono text-xs text-muted-foreground">{notice}</output>}
    </div>
  );
}

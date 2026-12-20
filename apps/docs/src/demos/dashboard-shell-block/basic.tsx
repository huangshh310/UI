"use client";

import { DashboardShellBlock } from "@matt-ui/ui";
import { useState } from "react";
import { DASHBOARD_SAMPLE_DATA } from "./data";

export default function DashboardShellBlockBasicDemo() {
  const [notice, setNotice] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <DashboardShellBlock
        workspaceName="matt-ui Cloud"
        workspaceTier="Production"
        data={DASHBOARD_SAMPLE_DATA}
        primaryActionLabel="新建发布"
        onPrimaryAction={() => setNotice("已触发新建发布流程")}
        onRefresh={() => setNotice("已刷新服务实例列表")}
      />
      {notice && <output className="font-mono text-xs text-muted-foreground">{notice}</output>}
    </div>
  );
}

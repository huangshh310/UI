"use client";

import { AppShellFlat } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA } from "./data";

export default function AppShellFlatBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AppShellFlat
        data={APP_SHELL_SAMPLE_DATA}
        onHeaderTitleClick={() => setLastEvent("点击顶栏视图切换器")}
        onShare={() => setLastEvent("触发分享操作")}
        onMore={() => setLastEvent("打开更多操作")}
        onNavChange={(id) => setLastEvent(`已切换导航：${id}`)}
        onCommandSelect={(id) => setLastEvent(`执行命令：${id}`)}
        onToolSelect={(id) => setLastEvent(`打开工具：${id}`)}
        onToolMore={(id) => setLastEvent(`工具选项：${id}`)}
        onAnnouncementAction={(id) => setLastEvent(`查看更新日志：${id}`)}
        onGettingStartedClick={() => setLastEvent("打开快速开始清单")}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}

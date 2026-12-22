"use client";

import { AppShellFloating } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA } from "./data";

export default function AppShellFloatingBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AppShellFloating
        data={APP_SHELL_SAMPLE_DATA}
        onNavChange={(id) => setLastEvent(`已切换导航：${id}`)}
        onToolSelect={(id) => setLastEvent(`打开工具：${id}`)}
        onAnnouncementAction={(id) => setLastEvent(`查看更新日志：${id}`)}
        onGettingStartedClick={() => setLastEvent("打开快速开始清单")}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}

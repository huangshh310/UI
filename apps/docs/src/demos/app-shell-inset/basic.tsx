"use client";

import { AppShellInset } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA } from "./data";

export default function AppShellInsetBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AppShellInset
        data={APP_SHELL_SAMPLE_DATA}
        onNavChange={(id) => setLastEvent(`已切换导航：${id}`)}
        onCommandSelect={(id, query) =>
          setLastEvent(`执行命令：${id}${query ? ` (${query})` : ""}`)
        }
        onToolSelect={(id) => setLastEvent(`打开工具：${id}`)}
        onToolMore={(id) => setLastEvent(`查看工具选项：${id}`)}
        onAnnouncementAction={(id) => setLastEvent(`查看更新日志：${id}`)}
        onGettingStartedClick={() => setLastEvent("打开快速开始清单")}
        onWorkspaceMenuAction={(id) => setLastEvent(`工作区菜单：${id}`)}
        onUserMenuAction={(id) => setLastEvent(`账户菜单：${id}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}

"use client";

import { PlatformSidebar } from "@matt-ui/motion";
import { PLATFORM_SIDEBAR_HIGH_LOAD_DATA } from "./data";

export default function PlatformSidebarClassicDemo() {
  return (
    <div className="mx-auto flex h-[680px] w-full max-w-[780px] items-stretch justify-center rounded-2xl border border-border/70 bg-secondary/35 p-3">
      <PlatformSidebar
        surface="classic"
        data={PLATFORM_SIDEBAR_HIGH_LOAD_DATA}
        defaultCurrent="env-canary"
        onSearch={() => {}}
        label="AI 平台侧边栏（Classic 高负载示例）"
      />
    </div>
  );
}

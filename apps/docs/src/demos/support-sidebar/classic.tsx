"use client";

import { SupportSidebar } from "@matt-ui/motion";
import { SUPPORT_SIDEBAR_SAMPLE_DATA } from "./data";

export default function SupportSidebarClassicDemo() {
  return (
    <div className="mx-auto flex h-[690px] w-full max-w-[780px] items-stretch justify-center rounded-2xl border border-border/70 bg-secondary/45 p-3">
      <SupportSidebar
        surface="classic"
        data={SUPPORT_SIDEBAR_SAMPLE_DATA}
        defaultCurrent="drafts"
        onSearch={() => {}}
        label="客服收件箱侧边栏（Classic 表面示例）"
      />
    </div>
  );
}

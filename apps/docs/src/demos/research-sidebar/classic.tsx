"use client";

import { ResearchSidebar } from "@matt-ui/motion";
import { RESEARCH_SIDEBAR_SAMPLE_DATA } from "./data";

export default function ResearchSidebarClassicDemo() {
  return (
    <div className="mx-auto flex h-[690px] w-full max-w-[780px] items-stretch justify-center rounded-2xl border border-border/70 bg-secondary/35 p-3">
      <ResearchSidebar
        surface="classic"
        data={RESEARCH_SIDEBAR_SAMPLE_DATA}
        defaultCurrent="nb-ask"
        defaultDeepResearch={false}
        onSearch={() => {}}
        label="研究知识库侧边栏（Classic 表面示例）"
      />
    </div>
  );
}

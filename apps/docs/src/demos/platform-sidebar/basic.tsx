"use client";

import { PlatformSidebar, type PlatformActiveMeta } from "@matt-ui/motion";
import { useState } from "react";
import { PLATFORM_SIDEBAR_SAMPLE_DATA } from "./data";

const SKELETON_A = ["w-[90%]", "w-[82%]", "w-[86%]", "w-[58%]"] as const;
const SKELETON_B = ["w-[88%]", "w-[74%]", "w-[80%]", "w-[46%]"] as const;

export default function PlatformSidebarBasicDemo() {
  const [mode, setMode] = useState("home");
  const [activeMeta, setActiveMeta] = useState<PlatformActiveMeta>({
    kind: "space",
    label: "生产环境",
  });

  const crumb =
    activeMeta.kind === "space"
      ? "运行环境"
      : activeMeta.kind === "link"
        ? "帮助中心"
        : "智算云平台";

  return (
    <div className="mx-auto flex h-[680px] w-full max-w-[780px] gap-2 rounded-2xl border border-border/70 bg-card p-2 shadow-xs">
      <PlatformSidebar
        data={PLATFORM_SIDEBAR_SAMPLE_DATA}
        defaultCurrent="env-prod"
        mode={mode}
        onModeChange={setMode}
        onSearch={() => {}}
        label="AI 平台侧边栏（默认预览）"
        onSelect={(_, meta) => setActiveMeta(meta)}
      />
      <div
        aria-hidden="true"
        data-platform-preview-main=""
        className="flex min-w-0 flex-1 flex-col px-7 py-6"
      >
        <p className="m-0 text-xs leading-4 text-muted-foreground">
          {mode === "ask" ? "智能问答模式" : crumb}
        </p>
        <h3
          data-platform-preview-title=""
          className="m-0 mt-1 text-lg leading-6 font-semibold tracking-tight text-foreground"
        >
          {mode === "ask" ? "平台助手对话" : activeMeta.label}
        </h3>
        <div className="mt-6 flex flex-col gap-3">
          {SKELETON_A.map((widthClass, idx) => (
            <span key={idx} className={`block h-2.5 rounded-full bg-secondary ${widthClass}`} />
          ))}
          <span className="block h-3" />
          {SKELETON_B.map((widthClass, idx) => (
            <span key={idx} className={`block h-2.5 rounded-full bg-secondary ${widthClass}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

"use client";

import { SupportSidebar, type SupportActiveMeta } from "@matt-ui/motion";
import { useState } from "react";
import { SUPPORT_SIDEBAR_SAMPLE_DATA } from "./data";

const SKELETON_A = ["w-[90%]", "w-[82%]", "w-[86%]", "w-[56%]"] as const;
const SKELETON_B = ["w-[88%]", "w-[74%]", "w-[80%]", "w-[48%]"] as const;

export default function SupportSidebarBasicDemo() {
  const [activeMeta, setActiveMeta] = useState<SupportActiveMeta>({
    kind: "nav",
    label: "收件箱",
  });

  return (
    <div className="mx-auto flex h-[690px] w-full max-w-[780px] gap-2 rounded-2xl border border-border/70 bg-secondary/45 p-2.5 shadow-xs">
      <SupportSidebar
        data={SUPPORT_SIDEBAR_SAMPLE_DATA}
        defaultCurrent="inbox"
        onSearch={() => {}}
        label="客服收件箱侧边栏（默认预览）"
        onSelect={(_, meta) => setActiveMeta(meta)}
      />
      <div
        key={activeMeta.label}
        aria-hidden="true"
        data-support-preview-main=""
        className="flex min-w-0 flex-1 flex-col rounded-xl bg-card/75 px-7 py-6 transition-opacity duration-200"
      >
        <p className="m-0 text-xs leading-4 text-muted-foreground">客服中心</p>
        <h3
          data-support-preview-title=""
          className="m-0 mt-1 text-lg leading-6 font-semibold tracking-tight text-foreground"
        >
          {activeMeta.label}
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

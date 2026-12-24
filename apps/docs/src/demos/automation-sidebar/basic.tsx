"use client";

import { AutomationSidebar, type AutomationActiveMeta } from "@matt-ui/motion";
import { useState } from "react";
import { AUTOMATION_SIDEBAR_SAMPLE_DATA } from "./data";

const SKELETON_A = ["w-[92%]", "w-[84%]", "w-[88%]", "w-[60%]"] as const;
const SKELETON_B = ["w-[90%]", "w-[74%]", "w-[82%]", "w-[52%]"] as const;

export default function AutomationSidebarBasicDemo() {
  const [activeMeta, setActiveMeta] = useState<AutomationActiveMeta>({
    kind: "flow",
    label: "线索同步至客户库",
  });

  return (
    <div className="mx-auto flex h-[648px] w-full max-w-[780px] gap-2 rounded-2xl border border-border/70 bg-card p-2 shadow-xs">
      <AutomationSidebar
        data={AUTOMATION_SIDEBAR_SAMPLE_DATA}
        defaultCurrent="flow-lead-crm"
        onSearch={() => {}}
        label="自动化工作流侧边栏（默认预览）"
        onSelect={(_, meta) => setActiveMeta(meta)}
      />
      <div
        aria-hidden="true"
        data-automation-preview-main=""
        className="flex min-w-0 flex-1 flex-col px-7 py-6"
      >
        <p className="m-0 text-xs leading-4 text-muted-foreground">
          {activeMeta.kind === "flow" ? "置顶工作流" : "星流自动化"}
        </p>
        <h3
          data-automation-preview-title=""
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

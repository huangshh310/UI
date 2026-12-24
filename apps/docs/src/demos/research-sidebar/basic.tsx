"use client";

import { ResearchSidebar, type ResearchActiveMeta } from "@matt-ui/motion";
import { useState } from "react";
import { RESEARCH_SIDEBAR_SAMPLE_DATA } from "./data";

const SKELETON_A = ["w-[90%]", "w-[82%]", "w-[86%]", "w-[56%]"] as const;
const SKELETON_B = ["w-[88%]", "w-[74%]", "w-[80%]", "w-[48%]"] as const;

function ResearchPreviewPane({ title }: { title: string }) {
  return (
    <div
      key={title}
      aria-hidden="true"
      data-research-preview-main=""
      className="flex min-w-0 flex-1 flex-col px-7 py-6 transition-opacity duration-200"
    >
      <p className="m-0 text-xs leading-4 text-muted-foreground">城市出行专题</p>
      <h3
        data-research-preview-title=""
        className="m-0 mt-1 text-lg leading-6 font-semibold tracking-tight text-foreground"
      >
        {title}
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
  );
}

export default function ResearchSidebarBasicDemo() {
  const [activeMeta, setActiveMeta] = useState<ResearchActiveMeta>({
    kind: "notebook",
    label: "访谈纪要",
  });
  const [primaryBusy, setPrimaryBusy] = useState(false);
  const [askBusy, setAskBusy] = useState(true);

  const notebook = RESEARCH_SIDEBAR_SAMPLE_DATA.notebook
    ? {
        ...RESEARCH_SIDEBAR_SAMPLE_DATA.notebook,
        items: RESEARCH_SIDEBAR_SAMPLE_DATA.notebook.items.map((item) =>
          item.id === "nb-ask" ? { ...item, busy: askBusy } : item,
        ),
      }
    : undefined;

  return (
    <div className="mx-auto flex h-[690px] w-full max-w-[780px] gap-2 rounded-2xl border border-border/70 bg-card p-2 shadow-xs">
      <ResearchSidebar
        data={RESEARCH_SIDEBAR_SAMPLE_DATA}
        primary={{
          label: "新建研究简报",
          shortcut: "⌘N",
          busy: primaryBusy,
          onClick: () => {
            setPrimaryBusy((v) => !v);
            setAskBusy(false);
          },
        }}
        notebook={notebook}
        defaultCurrent="nb-notes"
        defaultDeepResearch
        onSearch={() => {}}
        label="研究知识库侧边栏（默认预览）"
        onSelect={(id, meta) => {
          setActiveMeta(meta);
          if (id === "nb-ask") {
            setAskBusy(true);
            setPrimaryBusy(false);
          }
        }}
      />
      <ResearchPreviewPane title={activeMeta.label} />
    </div>
  );
}

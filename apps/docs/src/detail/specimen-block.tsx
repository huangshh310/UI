"use client";

/**
 * 详情页中的单个示例卡片：支持直接传入 files 或通过 specimensUrl 按需拉取代码，
 * 对已打开过的面板启用 keepMounted，避免预览与代码来回切换时重挂载交互状态或大块高亮 DOM。
 */
import { Tabs } from "@base-ui/react/tabs";
import { useState, type ReactNode } from "react";
import { SpecimenStage } from "@/gallery/specimen-stage";
import type { SpecimenFile } from "@/registry/source";
import { CodeTabs } from "./code-tabs";
import { TAB_CLASSES, TAB_LIST_CLASSES } from "./panel-tabs";
import { useLazySpecimens, type LazySourceStatus } from "./use-lazy-source";
import { type PreviewViewport, ViewportFrame, ViewportSwitcher } from "./viewport-preview";

type SpecimenTab = "preview" | "code";

interface SpecimenBlockProps {
  id: string;
  name: string;
  description: string;
  preview: ReactNode;
  files?: SpecimenFile[];
  specimensUrl?: string;
  responsive?: boolean;
  compact?: boolean;
}

const SpecimenHeader = ({
  id,
  name,
  responsive,
  viewport,
  onViewportChange,
  onCodeIntent,
}: {
  id: string;
  name: string;
  responsive: boolean;
  viewport: PreviewViewport;
  onViewportChange: (next: PreviewViewport) => void;
  onCodeIntent: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-4 px-3 pt-1.5 pb-3">
    <h3 id={`${id}-title`} className="text-[15px] font-semibold tracking-tight">
      {name}
    </h3>
    <div className="flex items-center gap-2">
      {responsive && <ViewportSwitcher value={viewport} onChange={onViewportChange} />}
      <Tabs.List className={TAB_LIST_CLASSES}>
        <Tabs.Tab value="preview" className={TAB_CLASSES}>
          预览
        </Tabs.Tab>
        <Tabs.Tab
          value="code"
          className={TAB_CLASSES}
          onPointerEnter={onCodeIntent}
          onFocus={onCodeIntent}
        >
          代码
        </Tabs.Tab>
      </Tabs.List>
    </div>
  </div>
);

const SpecimenCodeBody = ({
  files,
  status,
  onRetry,
}: {
  files: SpecimenFile[] | null;
  status: LazySourceStatus;
  onRetry: () => void;
}) => {
  if (files && files.length > 0) {
    return <CodeTabs files={files} maxHeightClass="max-h-[540px]" minHeightClass="min-h-68" />;
  }
  if (status === "error") {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-xl bg-(--site-stage) py-16 text-sm"
      >
        <p className="m-0 text-muted-foreground">示例代码加载失败</p>
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer rounded-full bg-(--site-surface) px-3.5 py-1.5 text-xs font-medium text-foreground shadow-xs outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          重试
        </button>
      </div>
    );
  }
  return (
    <output className="block rounded-xl bg-(--site-stage) py-16 text-center text-sm text-muted-foreground">
      正在加载示例代码…
    </output>
  );
};

export const SpecimenBlock = (p: SpecimenBlockProps) => {
  const { id, name, preview, files, specimensUrl, responsive = false, compact = false } = p;
  const [viewport, setViewport] = useState<PreviewViewport>("full");
  const [tab, setTab] = useState<SpecimenTab>("preview");
  const lazy = useLazySpecimens(files ? undefined : specimensUrl, id);

  const handleTabChange = (next: SpecimenTab) => {
    setTab(next);
    if (next === "code" && !files) lazy.load();
  };

  const stageClass = `${responsive ? "min-h-72 p-4 sm:p-7" : compact ? "min-h-36" : "min-h-52 py-6"} rounded-[10px]`;

  return (
    <section id={id} data-testid="specimen-block" aria-labelledby={`${id}-title`}>
      <Tabs.Root value={tab} onValueChange={handleTabChange}>
        <div className="overflow-hidden rounded-[16px] bg-(--site-surface) p-2 shadow-xs">
          <SpecimenHeader
            id={id}
            name={name}
            responsive={responsive}
            viewport={viewport}
            onViewportChange={setViewport}
            onCodeIntent={lazy.load}
          />
          <Tabs.Panel value="preview" keepMounted className="outline-none">
            <SpecimenStage className={stageClass}>
              {responsive ? <ViewportFrame viewport={viewport}>{preview}</ViewportFrame> : preview}
            </SpecimenStage>
          </Tabs.Panel>
          <Tabs.Panel value="code" className="outline-none">
            <SpecimenCodeBody
              files={files ?? lazy.files}
              status={files ? "ready" : lazy.status}
              onRetry={lazy.load}
            />
          </Tabs.Panel>
        </div>
      </Tabs.Root>
    </section>
  );
};

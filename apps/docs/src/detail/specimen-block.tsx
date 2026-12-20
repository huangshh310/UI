"use client";

/**
 * 详情页中的一个示例：无框线卡片承载标题、视口宽度切换与「预览 / 代码」面板；
 * 代码面板按文件分段（示例主文件、Demo 数据文件），每段可单独复制。
 */
import { Tabs } from "@base-ui/react/tabs";
import { useState, type ReactNode } from "react";
import { SpecimenStage } from "@/gallery/specimen-stage";
import type { SpecimenFile } from "@/registry/source";
import { CopyButton } from "./copy-button";
import { CODE_PANEL_CLASSES, TAB_CLASSES, TAB_LIST_CLASSES } from "./panel-tabs";
import { type PreviewViewport, ViewportFrame, ViewportSwitcher } from "./viewport-preview";

interface SpecimenBlockProps {
  id: string;
  name: string;
  description: string;
  preview: ReactNode;
  files: SpecimenFile[];
  responsive?: boolean;
  compact?: boolean;
}

const SpecimenHeader = ({
  id,
  name,
  responsive,
  viewport,
  onViewportChange,
}: {
  id: string;
  name: string;
  responsive: boolean;
  viewport: PreviewViewport;
  onViewportChange: (next: PreviewViewport) => void;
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
        <Tabs.Tab value="code" className={TAB_CLASSES}>
          代码
        </Tabs.Tab>
      </Tabs.List>
    </div>
  </div>
);

export const SpecimenBlock = ({
  id,
  name,
  preview,
  files,
  responsive = false,
  compact = false,
}: SpecimenBlockProps) => {
  const [viewport, setViewport] = useState<PreviewViewport>("full");

  return (
    <section id={id} data-testid="specimen-block" aria-labelledby={`${id}-title`}>
      <Tabs.Root defaultValue="preview">
        <div className="overflow-hidden rounded-3xl bg-(--site-surface) p-3 shadow-xs">
          <SpecimenHeader
            id={id}
            name={name}
            responsive={responsive}
            viewport={viewport}
            onViewportChange={setViewport}
          />
          <Tabs.Panel value="preview" className="outline-none">
            <SpecimenStage
              className={`${responsive ? "min-h-72 p-4 sm:p-7" : compact ? "min-h-36" : "min-h-52 py-6"} rounded-2xl`}
            >
              {responsive ? <ViewportFrame viewport={viewport}>{preview}</ViewportFrame> : preview}
            </SpecimenStage>
          </Tabs.Panel>
          <Tabs.Panel value="code" tabIndex={0} className={`min-h-68 ${CODE_PANEL_CLASSES}`}>
            {files.map((file) => (
              <div key={file.name}>
                <div className="flex items-center justify-between gap-3 px-4 pt-2 pb-1">
                  <span className="font-mono text-[11px] text-muted-foreground">{file.name}</span>
                  <CopyButton text={file.code} label={`复制 ${file.name}`} />
                </div>
                <div dangerouslySetInnerHTML={{ __html: file.html }} />
              </div>
            ))}
          </Tabs.Panel>
        </div>
      </Tabs.Root>
    </section>
  );
};

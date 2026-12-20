"use client";

/**
 * 详情页的主面板：「预览 / 用法 / 源码」页签、视口切换器与复制提示词按钮。
 * 用法随页面下发；源码在页签首次聚焦、悬停或打开时按需下载，两者都可一键复制。
 */
import { Tabs } from "@base-ui/react/tabs";
import { useEffect, useState, type ReactNode } from "react";
import { SpecimenStage } from "@/gallery/specimen-stage";
import { CopyButton } from "./copy-button";
import { CODE_PANEL_CLASSES, TAB_CLASSES, TAB_LIST_CLASSES } from "./panel-tabs";
import { useLazySource, type LazySource, type LazySourceStatus } from "./use-lazy-source";
import { type PreviewViewport, ViewportFrame, ViewportSwitcher } from "./viewport-preview";

type MainTab = "preview" | "usage" | "source";

interface ComponentMainProps {
  preview: ReactNode;
  usage: { code: string; html: string };
  sourceUrl: string;
  prompt: string;
  responsive?: boolean;
}

const CodeToolbar = ({
  caption,
  text,
  label,
}: {
  caption: string;
  text: string;
  label: string;
}) => (
  <div className="flex items-center justify-between gap-3 px-4 pt-2 pb-1">
    <span className="truncate font-mono text-[11px] text-muted-foreground">{caption}</span>
    <CopyButton text={text} label={label} />
  </div>
);

const SourceBody = ({
  source,
  status,
  onRetry,
}: {
  source: LazySource | null;
  status: LazySourceStatus;
  onRetry: () => void;
}) => {
  if (source) {
    return (
      <>
        <CodeToolbar
          caption={source.path ? `安装后位于 ${source.path}，可直接修改` : "源码"}
          text={source.code}
          label="复制源码"
        />
        <div dangerouslySetInnerHTML={{ __html: source.html }} />
      </>
    );
  }
  if (status === "error") {
    return (
      <div role="alert" className="flex flex-col items-center gap-3 py-16 text-sm">
        <p className="m-0 text-muted-foreground">源码加载失败</p>
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer rounded-full bg-(--site-surface) px-3.5 py-1.5 text-xs font-medium text-foreground shadow-2xs outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          重试
        </button>
      </div>
    );
  }
  return (
    <output className="block py-16 text-center text-sm text-muted-foreground">正在加载源码…</output>
  );
};

const MainToolbar = ({
  prompt,
  responsive,
  viewport,
  onViewportChange,
  onSourceIntent,
}: {
  prompt: string;
  responsive: boolean;
  viewport: PreviewViewport;
  onViewportChange: (next: PreviewViewport) => void;
  onSourceIntent: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-3 px-2 pt-1 pb-3">
    <Tabs.List className={TAB_LIST_CLASSES}>
      <Tabs.Tab value="preview" className={TAB_CLASSES}>
        预览
      </Tabs.Tab>
      <Tabs.Tab value="usage" className={TAB_CLASSES}>
        用法
      </Tabs.Tab>
      <Tabs.Tab
        value="source"
        className={TAB_CLASSES}
        onPointerEnter={onSourceIntent}
        onFocus={onSourceIntent}
      >
        源码
      </Tabs.Tab>
    </Tabs.List>
    <div className="flex items-center gap-1.5">
      {responsive && <ViewportSwitcher value={viewport} onChange={onViewportChange} />}
      <div className="rounded-full bg-(--site-stage)">
        <CopyButton text={prompt} label="复制提示词" />
      </div>
    </div>
  </div>
);

export const ComponentMain = ({
  preview,
  usage,
  sourceUrl,
  prompt,
  responsive = false,
}: ComponentMainProps) => {
  const [viewport, setViewport] = useState<PreviewViewport>("full");
  const [tab, setTab] = useState<MainTab>("preview");
  const { source, status, load } = useLazySource(sourceUrl);

  useEffect(() => {
    if (tab === "source") load();
  }, [tab, load]);

  return (
    <Tabs.Root
      value={tab}
      onValueChange={(next: MainTab) => setTab(next)}
      data-testid="component-main"
    >
      <div className="overflow-hidden rounded-3xl bg-(--site-surface) p-3 shadow-xs">
        <MainToolbar
          prompt={prompt}
          responsive={responsive}
          viewport={viewport}
          onViewportChange={setViewport}
          onSourceIntent={load}
        />
        <Tabs.Panel value="preview" className="outline-none">
          <SpecimenStage
            className={`${responsive ? "min-h-[380px] p-4 sm:p-7" : "min-h-[280px] py-8"} rounded-2xl`}
          >
            {responsive ? <ViewportFrame viewport={viewport}>{preview}</ViewportFrame> : preview}
          </SpecimenStage>
        </Tabs.Panel>
        <Tabs.Panel value="usage" tabIndex={0} className={`min-h-[400px] ${CODE_PANEL_CLASSES}`}>
          <CodeToolbar caption="用法" text={usage.code} label="复制用法" />
          <div dangerouslySetInnerHTML={{ __html: usage.html }} />
        </Tabs.Panel>
        <Tabs.Panel
          value="source"
          tabIndex={0}
          className={`max-h-[640px] overflow-y-auto ${CODE_PANEL_CLASSES}`}
        >
          <SourceBody source={source} status={status} onRetry={load} />
        </Tabs.Panel>
      </div>
    </Tabs.Root>
  );
};

"use client";

/**
 * 详情页的主面板：「预览 / 用法 / 源码」页签、视口切换器与复制提示词按钮。
 * 用法随页面下发；源码在页签首次聚焦、悬停或打开时按需下载，两者都可一键复制。
 */
import { Tabs } from "@base-ui/react/tabs";
import { useEffect, useState, type ReactNode } from "react";
import { SpecimenStage } from "@/gallery/specimen-stage";
import { CodeTabs, type CodeTabFile } from "./code-tabs";
import { CopyButton } from "./copy-button";
import { TAB_CLASSES, TAB_LIST_CLASSES } from "./panel-tabs";
import { useLazySource, type LazySource, type LazySourceStatus } from "./use-lazy-source";
import { type PreviewViewport, ViewportFrame, ViewportSwitcher } from "./viewport-preview";

type MainTab = "preview" | "usage" | "source";

interface ComponentMainProps {
  preview: ReactNode;
  usage: { fileName: string; code: string; html: string };
  sourceUrl: string;
  prompt: string;
  responsive?: boolean;
}

const toSourceFiles = (source: LazySource): CodeTabFile[] => {
  if (source.files && source.files.length > 0) {
    return source.files.map((file) => ({
      ...file,
      copyLabel: source.files!.length === 1 ? "复制源码" : `复制 ${file.name}`,
    }));
  }
  return [
    {
      name: source.path || "source.tsx",
      label: source.path || "源码",
      code: source.code,
      html: source.html,
      copyLabel: "复制源码",
    },
  ];
};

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
    return <CodeTabs files={toSourceFiles(source)} maxHeightClass="max-h-[600px]" />;
  }
  if (status === "error") {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-2xl bg-(--site-stage) py-16 text-sm"
      >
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
    <output className="block rounded-2xl bg-(--site-stage) py-16 text-center text-sm text-muted-foreground">
      正在加载源码…
    </output>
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

const UsageBody = ({ usage }: { usage: ComponentMainProps["usage"] }) => (
  <CodeTabs
    files={[
      {
        name: usage.fileName,
        code: usage.code,
        html: usage.html,
        copyLabel: "复制用法",
      },
    ]}
    maxHeightClass="max-h-[540px]"
    minHeightClass="min-h-[340px]"
  />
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
        <Tabs.Panel value="usage" className="outline-none">
          <UsageBody usage={usage} />
        </Tabs.Panel>
        <Tabs.Panel value="source" className="outline-none">
          <SourceBody source={source} status={status} onRetry={load} />
        </Tabs.Panel>
      </div>
    </Tabs.Root>
  );
};

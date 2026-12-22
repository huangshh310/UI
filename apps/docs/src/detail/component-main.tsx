"use client";

import { Tabs } from "@base-ui/react/tabs";
import { Maximize2, Moon, Sun } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { ScaledScreenFrame } from "@/gallery/scaled-screen-frame";
import { SpecimenStage } from "@/gallery/specimen-stage";
import { CodeTabs, type CodeTabFile } from "./code-tabs";
import { CopyButton } from "./copy-button";
import { FullscreenPreviewModal, type StageTheme } from "./fullscreen-preview-modal";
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
  isTemplate?: boolean;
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
  if (source) return <CodeTabs files={toSourceFiles(source)} maxHeightClass="max-h-[600px]" />;
  if (status === "error") {
    return (
      <div
        role="alert"
        className="flex flex-col items-center gap-3 rounded-xl bg-(--site-stage) py-16 text-sm"
      >
        <p className="m-0 text-muted-foreground">源码加载失败</p>
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer rounded-full bg-(--site-surface) px-3.5 py-1.5 text-xs font-medium text-foreground shadow-xs outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          重试
        </button>
      </div>
    );
  }
  return (
    <output className="block rounded-xl bg-(--site-stage) py-16 text-center text-sm text-muted-foreground">
      正在加载源码…
    </output>
  );
};

const StageThemeButtons = ({
  value,
  onChange,
}: {
  value: StageTheme;
  onChange: (next: StageTheme) => void;
}) => (
  <fieldset
    aria-label="舞台局部主题"
    className="m-0 hidden items-center gap-0.5 rounded-full border-0 bg-secondary p-[3px] sm:inline-flex"
  >
    {(
      [
        ["light", "浅色预览", Sun],
        ["dark", "深色预览", Moon],
      ] as const
    ).map(([id, label, Icon]) => (
      <button
        key={id}
        type="button"
        aria-label={label}
        aria-pressed={value === id}
        title={label}
        onClick={() => onChange(value === id ? "inherit" : id)}
        className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-full border-0 transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          value === id
            ? "bg-(--site-surface) text-foreground shadow-xs"
            : "bg-transparent text-muted-foreground hover:text-foreground"
        }`}
      >
        <Icon className="size-3.5" aria-hidden="true" />
      </button>
    ))}
  </fieldset>
);

interface MainToolbarProps {
  prompt: string;
  responsive: boolean;
  isTemplate: boolean;
  viewport: PreviewViewport;
  stageTheme: StageTheme;
  onViewportChange: (next: PreviewViewport) => void;
  onStageThemeChange: (next: StageTheme) => void;
  onOpenFullscreen: () => void;
  onSourceIntent: () => void;
}

const MainToolbar = (p: MainToolbarProps) => (
  <div className="flex flex-wrap items-center justify-between gap-2.5 px-1.5 pt-0.5 pb-2.5">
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
        onPointerEnter={p.onSourceIntent}
        onFocus={p.onSourceIntent}
      >
        源码
      </Tabs.Tab>
    </Tabs.List>
    <div className="flex items-center gap-1.5">
      {p.responsive && <ViewportSwitcher value={p.viewport} onChange={p.onViewportChange} />}
      <StageThemeButtons value={p.stageTheme} onChange={p.onStageThemeChange} />
      {p.isTemplate && (
        <button
          type="button"
          onClick={p.onOpenFullscreen}
          aria-label="全屏预览"
          title="全屏预览"
          className="inline-flex size-8 cursor-pointer items-center justify-center rounded-full border-0 bg-secondary text-muted-foreground transition-colors outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Maximize2 className="size-3.5" aria-hidden="true" />
        </button>
      )}
      <div className="rounded-full bg-secondary">
        <CopyButton text={p.prompt} label="复制提示词" />
      </div>
    </div>
  </div>
);

const PreviewStageBody = ({
  preview,
  isTemplate,
  responsive,
  viewport,
  stageTheme,
}: {
  preview: ReactNode;
  isTemplate: boolean;
  responsive: boolean;
  viewport: PreviewViewport;
  stageTheme: StageTheme;
}) => (
  <div
    data-theme={stageTheme === "inherit" ? undefined : stageTheme}
    className={
      isTemplate
        ? "overflow-hidden rounded-[12px] shadow-[inset_0_0_0_1px_var(--ui-border)]"
        : undefined
    }
  >
    {isTemplate ? (
      <div className="bg-(--site-stage) p-2 sm:p-3">
        <ScaledScreenFrame viewport={viewport}>{preview}</ScaledScreenFrame>
      </div>
    ) : (
      <SpecimenStage
        className={`${responsive ? "min-h-[380px] p-4 sm:p-7" : "min-h-[280px] py-8"} rounded-[12px] shadow-[inset_0_0_0_1px_var(--ui-border)]`}
      >
        {responsive ? <ViewportFrame viewport={viewport}>{preview}</ViewportFrame> : preview}
      </SpecimenStage>
    )}
  </div>
);

const UsageBody = ({ usage }: { usage: ComponentMainProps["usage"] }) => (
  <CodeTabs
    files={[{ name: usage.fileName, code: usage.code, html: usage.html, copyLabel: "复制用法" }]}
    maxHeightClass="max-h-[540px]"
    minHeightClass="min-h-[340px]"
  />
);

const MainPanels = (p: {
  props: ComponentMainProps;
  viewport: PreviewViewport;
  stageTheme: StageTheme;
  source: LazySource | null;
  status: LazySourceStatus;
  onRetry: () => void;
}) => (
  <>
    <Tabs.Panel value="preview" className="outline-none">
      <PreviewStageBody
        preview={p.props.preview}
        isTemplate={Boolean(p.props.isTemplate)}
        responsive={Boolean(p.props.responsive)}
        viewport={p.viewport}
        stageTheme={p.stageTheme}
      />
    </Tabs.Panel>
    <Tabs.Panel value="usage" className="outline-none">
      <UsageBody usage={p.props.usage} />
    </Tabs.Panel>
    <Tabs.Panel value="source" className="outline-none">
      <SourceBody source={p.source} status={p.status} onRetry={p.onRetry} />
    </Tabs.Panel>
  </>
);

export const ComponentMain = (props: ComponentMainProps) => {
  const [viewport, setViewport] = useState<PreviewViewport>("full");
  const [stageTheme, setStageTheme] = useState<StageTheme>("inherit");
  const [fullscreen, setFullscreen] = useState(false);
  const [tab, setTab] = useState<MainTab>("preview");
  const { source, status, load } = useLazySource(props.sourceUrl);

  useEffect(() => {
    if (tab === "source") load();
  }, [tab, load]);

  return (
    <Tabs.Root
      value={tab}
      onValueChange={(next: MainTab) => setTab(next)}
      data-testid="component-main"
    >
      <div className="overflow-hidden rounded-[18px] bg-(--site-surface) p-2.5 shadow-xs">
        <MainToolbar
          prompt={props.prompt}
          responsive={Boolean(props.responsive)}
          isTemplate={Boolean(props.isTemplate)}
          viewport={viewport}
          stageTheme={stageTheme}
          onViewportChange={setViewport}
          onStageThemeChange={setStageTheme}
          onOpenFullscreen={() => setFullscreen(true)}
          onSourceIntent={load}
        />
        <MainPanels
          props={props}
          viewport={viewport}
          stageTheme={stageTheme}
          source={source}
          status={status}
          onRetry={load}
        />
      </div>
      <FullscreenPreviewModal
        open={fullscreen}
        stageTheme={stageTheme}
        onClose={() => setFullscreen(false)}
      >
        {props.preview}
      </FullscreenPreviewModal>
    </Tabs.Root>
  );
};

"use client";

import { ScrollArea } from "@matt-ui/ui/scroll-area";
import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr";
import { Maximize2 } from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";
import { FullscreenPreviewModal, type StageTheme } from "@/detail/fullscreen-preview-modal";
import { SIDEBAR_FOCUS_RING } from "@/detail/sidebar-primitives";
import { StageThemeButtons } from "@/detail/stage-theme-buttons";
import { type PreviewViewport, ViewportFrame, ViewportSwitcher } from "@/detail/viewport-preview";
import { frameworkSupportLabel } from "@/registry/framework-support";
import { cliCommand, SECTION_BLOCK_SLUGS } from "@/registry/helpers";
import type { WorkbenchEntry } from "@/registry/registry.types";
import { IntentLink } from "@/site/intent-link";
import { NewBadge } from "./new-badge";
import { ScaledScreenFrame } from "./scaled-screen-frame";
import { ViewportDemo } from "./viewport-demo";
import { CopyPill, ModeSwitch } from "./workbench-card-controls";

interface WorkbenchCardProps {
  entry: WorkbenchEntry;
  demo?: ReactNode;
  categoryLabel: string;
  index: number;
  eager?: boolean;
  variant?: "block" | "template";
}

const WorkbenchBreadcrumb = ({
  entry,
  categoryLabel,
}: {
  entry: WorkbenchEntry;
  categoryLabel: string;
}) => (
  <div className="flex min-w-0 flex-wrap items-center gap-2">
    <span className="text-xs font-medium text-muted-foreground">{categoryLabel}</span>
    <span aria-hidden="true" className="text-xs text-muted-foreground">
      /
    </span>
    <h2 className="m-0 truncate text-[15px] font-semibold tracking-tight text-foreground">
      <IntentLink
        href={`/components/${entry.slug}`}
        className={`rounded-sm hover:underline ${SIDEBAR_FOCUS_RING}`}
      >
        {entry.name}
      </IntentLink>
    </h2>
    {entry.isNew && <NewBadge />}
    <span className="rounded-full bg-(--site-stage) px-2 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
      {frameworkSupportLabel(entry.slug)}
    </span>
  </div>
);

interface WorkbenchHeaderProps {
  entry: WorkbenchEntry;
  categoryLabel: string;
  mode: "preview" | "code";
  viewport: PreviewViewport;
  stageTheme: StageTheme;
  variant: "block" | "template";
  onModeChange: (next: "preview" | "code") => void;
  onViewportChange: (next: PreviewViewport) => void;
  onStageThemeChange: (next: StageTheme) => void;
  onOpenFullscreen: () => void;
}

const WorkbenchHeader = (p: WorkbenchHeaderProps) => {
  const cliDisplay = `@matt-ui/${p.entry.registryName}`;
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-2 pt-1 pb-3">
      <WorkbenchBreadcrumb entry={p.entry} categoryLabel={p.categoryLabel} />
      <div className="flex flex-wrap items-center gap-1.5">
        {p.mode === "preview" && (
          <ViewportSwitcher value={p.viewport} onChange={p.onViewportChange} />
        )}
        {p.mode === "preview" && (
          <StageThemeButtons
            value={p.stageTheme}
            onChange={p.onStageThemeChange}
            surfaceClass="bg-(--site-stage)"
          />
        )}
        {p.mode === "preview" && p.variant === "template" && (
          <button
            type="button"
            onClick={p.onOpenFullscreen}
            aria-label="全屏预览"
            title="全屏预览"
            className={`inline-flex size-8 cursor-pointer items-center justify-center rounded-full border-0 bg-(--site-stage) text-muted-foreground transition-colors hover:bg-accent hover:text-foreground ${SIDEBAR_FOCUS_RING}`}
          >
            <Maximize2 className="size-3.5" aria-hidden="true" />
          </button>
        )}
        <ModeSwitch mode={p.mode} onChange={p.onModeChange} />
        <CopyPill
          text={cliCommand(p.entry)}
          display={cliDisplay}
          label={`复制 ${cliDisplay} 安装命令`}
        />
        <IntentLink
          href={`/components/${p.entry.slug}`}
          aria-label={`查看 ${p.entry.name} 详情`}
          className={`inline-flex h-8 items-center gap-1 rounded-full bg-(--site-stage) px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent ${SIDEBAR_FOCUS_RING}`}
        >
          <span>详情</span>
          <ArrowUpRightIcon weight="bold" aria-hidden="true" className="size-3.5" />
        </IntentLink>
      </div>
    </header>
  );
};

const WorkbenchCode = ({ entry }: { entry: WorkbenchEntry }) => (
  <div className="relative overflow-hidden rounded-2xl bg-(--site-stage) p-4 sm:p-5">
    <div className="mb-3 flex items-center justify-between gap-3">
      <span className="font-mono text-[11px] font-medium text-muted-foreground">
        {entry.slug}.tsx
      </span>
      <CopyPill text={entry.usage} display="复制代码" label={`复制代码（${entry.name}）`} />
    </div>
    <ScrollArea
      orientation="both"
      className="max-h-[520px] rounded-xl bg-(--site-surface)"
      viewportClassName="max-h-[520px] p-4 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
    >
      <pre className="m-0 font-mono text-xs leading-relaxed text-foreground">
        <code>{entry.usage}</code>
      </pre>
    </ScrollArea>
  </div>
);

interface WorkbenchPreviewProps {
  demo?: ReactNode;
  viewport: PreviewViewport;
  stageTheme: StageTheme;
  spacious: boolean;
  eager: boolean;
  variant: "block" | "template";
}

const WorkbenchPreview = (p: WorkbenchPreviewProps) => (
  <div
    data-theme={p.stageTheme === "inherit" ? undefined : p.stageTheme}
    className={`flex w-full min-w-0 items-center justify-center overflow-hidden rounded-[9px] bg-(--site-stage) ${
      p.variant === "template"
        ? "p-2 sm:p-3"
        : p.spacious
          ? "min-h-[420px] p-4 sm:p-8"
          : "min-h-[360px] p-4 sm:p-7"
    }`}
  >
    {p.variant === "template" ? (
      <div className="w-full min-w-0">
        {p.demo ? (
          <ViewportDemo eager={p.eager}>
            <ScaledScreenFrame viewport={p.viewport}>{p.demo}</ScaledScreenFrame>
          </ViewportDemo>
        ) : null}
      </div>
    ) : (
      <ViewportFrame viewport={p.viewport}>
        <div className="flex w-full max-w-full min-w-0 justify-center">
          {p.demo ? <ViewportDemo eager={p.eager}>{p.demo}</ViewportDemo> : null}
        </div>
      </ViewportFrame>
    )}
  </div>
);

const WorkbenchFooter = ({ entry }: { entry: WorkbenchEntry }) => (
  <footer className="flex flex-wrap items-center justify-between gap-2 px-2 pt-3 pb-1">
    <p className="m-0 text-xs leading-relaxed text-muted-foreground">{entry.description}</p>
    {entry.specimenCount > 1 && (
      <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
        {entry.specimenCount} 个场景
      </span>
    )}
  </footer>
);

const CARD_BASE_CLASS =
  "rise flex min-w-0 scroll-mt-24 flex-col overflow-hidden rounded-[15px] bg-(--site-surface) p-1.5 shadow-xs sm:p-2";
const LAZY_CARD_CLASS = " [content-visibility:auto] [contain-intrinsic-size:auto_520px]";

const useWorkbenchCardState = () => {
  const [viewport, setViewport] = useState<PreviewViewport>("full");
  const [stageTheme, setStageTheme] = useState<StageTheme>("inherit");
  const [fullscreen, setFullscreen] = useState(false);
  const [mode, setMode] = useState<"preview" | "code">("preview");
  return {
    viewport,
    setViewport,
    stageTheme,
    setStageTheme,
    fullscreen,
    setFullscreen,
    mode,
    setMode,
  };
};

interface WorkbenchBodyProps {
  mode: "preview" | "code";
  entry: WorkbenchEntry;
  demo?: ReactNode;
  viewport: PreviewViewport;
  stageTheme: StageTheme;
  spacious: boolean;
  eager: boolean;
  variant: "block" | "template";
}

const WorkbenchBody = (p: WorkbenchBodyProps) =>
  p.mode === "preview" ? (
    <WorkbenchPreview
      demo={p.demo}
      viewport={p.viewport}
      stageTheme={p.stageTheme}
      spacious={p.spacious}
      eager={p.eager}
      variant={p.variant}
    />
  ) : (
    <WorkbenchCode entry={p.entry} />
  );

export const WorkbenchCard = (p: WorkbenchCardProps) => {
  const { entry, demo, categoryLabel, index, eager = false, variant = "block" } = p;
  const s = useWorkbenchCardState();
  const spacious = variant === "template" || SECTION_BLOCK_SLUGS.has(entry.slug);
  return (
    <>
      <article
        id={variant === "template" ? entry.slug : undefined}
        data-testid="workbench-card"
        style={{ "--i": Math.min(index, 5) } as CSSProperties}
        className={eager ? CARD_BASE_CLASS : `${CARD_BASE_CLASS}${LAZY_CARD_CLASS}`}
      >
        <WorkbenchHeader
          entry={entry}
          categoryLabel={categoryLabel}
          mode={s.mode}
          viewport={s.viewport}
          stageTheme={s.stageTheme}
          variant={variant}
          onModeChange={s.setMode}
          onViewportChange={s.setViewport}
          onStageThemeChange={s.setStageTheme}
          onOpenFullscreen={() => s.setFullscreen(true)}
        />
        <WorkbenchBody
          mode={s.mode}
          entry={entry}
          demo={demo}
          viewport={s.viewport}
          stageTheme={s.stageTheme}
          spacious={spacious}
          eager={eager}
          variant={variant}
        />
        <WorkbenchFooter entry={entry} />
      </article>
      {variant === "template" && (
        <FullscreenPreviewModal
          open={s.fullscreen}
          stageTheme={s.stageTheme}
          onClose={() => s.setFullscreen(false)}
        >
          {demo}
        </FullscreenPreviewModal>
      )}
    </>
  );
};

"use client";

/**
 * 工作台式预览卡片：面向区块与整页模板，提供顶栏面包屑、
 * 桌面/平板/移动视口切换、预览/代码切换、CLI 安装胶囊与详情入口。
 */
import { ScrollArea } from "@matt-ui/ui";
import { ArrowUpRightIcon, CheckIcon, CopyIcon } from "@phosphor-icons/react/dist/ssr";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { type PreviewViewport, ViewportFrame, ViewportSwitcher } from "@/detail/viewport-preview";
import { frameworkSupportLabel } from "@/registry/framework-support";
import { cliCommand, SECTION_BLOCK_SLUGS } from "@/registry/helpers";
import type { WorkbenchEntry } from "@/registry/registry.types";
import { IntentLink } from "@/site/intent-link";
import { DemoRenderer } from "./demo-renderer";
import { NewBadge } from "./new-badge";
import { ScaledScreenFrame } from "./scaled-screen-frame";
import { ViewportDemo } from "./viewport-demo";

const COPY_FEEDBACK_MS = 1600;

interface WorkbenchCardProps {
  entry: WorkbenchEntry;
  categoryLabel: string;
  index: number;
  eager?: boolean;
  variant?: "block" | "template";
}

const CopyPill = ({ text, display, label }: { text: string; display: string; label: string }) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), COPY_FEEDBACK_MS);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={label}
        title={text}
        className="inline-flex h-8 max-w-full cursor-pointer items-center gap-1.5 rounded-full bg-(--site-stage) px-3 font-mono text-[11px] font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="max-w-44 truncate">{display}</span>
        {copied ? (
          <CheckIcon weight="bold" aria-hidden="true" className="size-3.5 shrink-0 text-primary" />
        ) : (
          <CopyIcon
            weight="bold"
            aria-hidden="true"
            className="size-3.5 shrink-0 text-muted-foreground"
          />
        )}
      </button>
      <output className="sr-only">{copied ? "已复制" : ""}</output>
    </>
  );
};

const ModeSwitch = ({
  mode,
  onChange,
}: {
  mode: "preview" | "code";
  onChange: (next: "preview" | "code") => void;
}) => (
  <fieldset
    aria-label="视图模式"
    className="m-0 inline-flex min-w-0 items-center gap-0.5 rounded-full border-0 bg-(--site-stage) p-1"
  >
    {(
      [
        ["preview", "预览"],
        ["code", "代码"],
      ] as const
    ).map(([id, label]) => (
      <button
        key={id}
        type="button"
        aria-pressed={mode === id}
        onClick={() => onChange(id)}
        className={`cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          mode === id
            ? "bg-(--site-surface) text-foreground shadow-xs"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        {label}
      </button>
    ))}
  </fieldset>
);

interface WorkbenchHeaderProps {
  entry: WorkbenchEntry;
  categoryLabel: string;
  mode: "preview" | "code";
  viewport: PreviewViewport;
  variant: "block" | "template";
  onModeChange: (next: "preview" | "code") => void;
  onViewportChange: (next: PreviewViewport) => void;
}

const WorkbenchBreadcrumb = ({
  entry,
  categoryLabel,
  variant,
}: {
  entry: WorkbenchEntry;
  categoryLabel: string;
  variant: "block" | "template";
}) => {
  const Heading = variant === "template" ? "h2" : "h3";
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="text-xs font-medium text-muted-foreground">{categoryLabel}</span>
      <span aria-hidden="true" className="text-xs text-muted-foreground/60">
        /
      </span>
      <Heading className="m-0 truncate text-[15px] font-semibold tracking-tight text-foreground">
        <IntentLink
          href={`/components/${entry.slug}`}
          className="rounded-sm outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {entry.name}
        </IntentLink>
      </Heading>
      {entry.isNew && <NewBadge />}
      <span className="rounded-full bg-(--site-stage) px-2 py-0.5 font-mono text-[10px] font-medium text-muted-foreground">
        {frameworkSupportLabel(entry.slug)}
      </span>
    </div>
  );
};

const WorkbenchHeader = ({
  entry,
  categoryLabel,
  mode,
  viewport,
  variant,
  onModeChange,
  onViewportChange,
}: WorkbenchHeaderProps) => {
  const cliDisplay = `@matt-ui/${entry.registryName}`;

  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-2 pt-1 pb-3">
      <WorkbenchBreadcrumb entry={entry} categoryLabel={categoryLabel} variant={variant} />
      <div className="flex flex-wrap items-center gap-2">
        {mode === "preview" && <ViewportSwitcher value={viewport} onChange={onViewportChange} />}
        <ModeSwitch mode={mode} onChange={onModeChange} />
        <CopyPill
          text={cliCommand(entry)}
          display={cliDisplay}
          label={`复制 ${cliDisplay} 安装命令`}
        />
        <IntentLink
          href={`/components/${entry.slug}`}
          aria-label={`查看 ${entry.name} 详情`}
          className="inline-flex h-8 items-center gap-1 rounded-full bg-(--site-stage) px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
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
      className="max-h-96 rounded-xl bg-(--site-surface)"
      viewportClassName="max-h-96 p-4 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
    >
      <pre className="m-0 font-mono text-xs leading-relaxed text-foreground">
        <code>{entry.usage}</code>
      </pre>
    </ScrollArea>
  </div>
);

const WorkbenchFooter = ({ entry }: { entry: WorkbenchEntry }) => (
  <footer className="flex flex-wrap items-center justify-between gap-2 px-2 pt-3 pb-0.5">
    <p className="m-0 line-clamp-1 text-xs leading-relaxed text-muted-foreground">
      {entry.description}
    </p>
    {entry.specimenCount > 1 && (
      <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
        {entry.specimenCount} 个场景
      </span>
    )}
  </footer>
);

/** 预览画布：视口框架内惰性挂载代表示例，模板与区块宽卡放大留白 */
const WorkbenchPreview = ({
  entry,
  viewport,
  spacious,
  eager,
  variant,
}: {
  entry: WorkbenchEntry;
  viewport: PreviewViewport;
  spacious: boolean;
  eager: boolean;
  variant: "block" | "template";
}) => (
  <div
    className={`flex w-full min-w-0 items-center justify-center overflow-hidden rounded-[9px] bg-(--site-stage) shadow-[inset_0_0_0_1px_var(--ui-border)] ${
      variant === "template"
        ? "p-2 sm:p-3"
        : spacious
          ? "min-h-88 p-4 sm:p-8"
          : "min-h-64 p-4 sm:p-7"
    }`}
  >
    {variant === "template" ? (
      <div className="w-full min-w-0">
        {entry.hero ? (
          <ViewportDemo eager={eager}>
            <ScaledScreenFrame viewport={viewport}>
              <DemoRenderer file={entry.hero.file} />
            </ScaledScreenFrame>
          </ViewportDemo>
        ) : null}
      </div>
    ) : (
      <ViewportFrame viewport={viewport}>
        <div className="flex w-full max-w-full min-w-0 justify-center">
          {entry.hero ? (
            <ViewportDemo eager={eager}>
              <DemoRenderer file={entry.hero.file} />
            </ViewportDemo>
          ) : null}
        </div>
      </ViewportFrame>
    )}
  </div>
);

export const WorkbenchCard = ({
  entry,
  categoryLabel,
  index,
  eager = false,
  variant = "block",
}: WorkbenchCardProps) => {
  const [viewport, setViewport] = useState<PreviewViewport>("full");
  const [mode, setMode] = useState<"preview" | "code">("preview");
  const spacious = variant === "template" || SECTION_BLOCK_SLUGS.has(entry.slug);

  return (
    <article
      id={variant === "template" ? entry.slug : undefined}
      data-testid="workbench-card"
      style={{ "--i": Math.min(index, 5) } as CSSProperties}
      className="rise flex min-w-0 scroll-mt-24 flex-col overflow-hidden rounded-[15px] bg-(--site-surface) p-1.5 shadow-xs sm:p-2"
    >
      <WorkbenchHeader
        entry={entry}
        categoryLabel={categoryLabel}
        mode={mode}
        viewport={viewport}
        variant={variant}
        onModeChange={setMode}
        onViewportChange={setViewport}
      />

      {mode === "preview" ? (
        <WorkbenchPreview
          entry={entry}
          viewport={viewport}
          spacious={spacious}
          eager={eager}
          variant={variant}
        />
      ) : (
        <WorkbenchCode entry={entry} />
      )}

      <WorkbenchFooter entry={entry} />
    </article>
  );
};

"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, type ReactNode } from "react";
import { highlightCodeLine } from "./ai-artifact.highlight.js";
import type {
  AiArtifactPreviewSurface,
  AiArtifactTab,
  AiArtifactVariant,
} from "./ai-artifact.types.js";
import { ARTIFACT_PREVIEW_SURFACE } from "./ai-artifact.variants.js";

const CodeLineRow = ({
  tokens,
  lineNumber,
  showLineNumbers,
  obsidian,
}: {
  tokens: ReactNode;
  lineNumber: number;
  showLineNumbers: boolean;
  obsidian: boolean;
}) => (
  <span
    className={cn(
      "flex items-baseline px-4 transition-colors",
      obsidian ? "hover:bg-white/[0.03]" : "hover:bg-foreground/[0.03]",
    )}
  >
    {showLineNumbers && (
      <span
        aria-hidden="true"
        className={cn(
          "mr-4 w-7 shrink-0 select-none border-r border-solid pr-3 text-right text-[11px] tabular-nums",
          obsidian
            ? "border-zinc-800/90 text-zinc-400"
            : "border-border/70 text-zinc-600 dark:border-white/10 dark:text-zinc-400",
        )}
      >
        {lineNumber}
      </span>
    )}
    <span className="whitespace-pre">{tokens}</span>
  </span>
);

const CodePane = ({
  lines,
  showLineNumbers,
  obsidian,
}: {
  lines: string[];
  showLineNumbers: boolean;
  obsidian: boolean;
}) => {
  const highlighted = useMemo(
    () => lines.map((line) => highlightCodeLine(line, obsidian)),
    [lines, obsidian],
  );
  return (
    <div
      className={cn(
        "flex h-full min-h-52 flex-col",
        obsidian
          ? "bg-zinc-950 text-zinc-100"
          : "bg-zinc-50/80 text-zinc-800 dark:bg-zinc-950/90 dark:text-zinc-100",
      )}
    >
      <pre
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG scrollable-region-focusable 要求横向滚动代码区支持键盘聚焦
        tabIndex={0}
        className="m-0 flex-1 overflow-x-auto py-3.5 font-mono text-xs leading-6 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <code className="flex min-w-max flex-col">
          {highlighted.map((tokens, idx) => (
            <CodeLineRow
              key={idx}
              tokens={tokens}
              lineNumber={idx + 1}
              showLineNumbers={showLineNumbers}
              obsidian={obsidian}
            />
          ))}
        </code>
      </pre>
    </div>
  );
};

const PreviewPane = ({
  preview,
  previewSurface,
}: {
  preview: ReactNode;
  previewSurface: AiArtifactPreviewSurface;
}) => (
  <div
    className={cn(
      "relative flex h-full min-h-56 items-center justify-center overflow-hidden p-6 sm:p-8",
      ARTIFACT_PREVIEW_SURFACE[previewSurface],
    )}
  >
    {previewSurface === "grid" && (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,color-mix(in_srgb,var(--ui-card,var(--card))_82%,transparent)_100%)]"
      />
    )}
    <div className="relative z-10 flex w-full items-center justify-center">{preview}</div>
  </div>
);

export const ArtifactStage = ({
  variant,
  tab,
  preview,
  previewSurface,
  lines,
  showLineNumbers,
}: {
  variant: AiArtifactVariant;
  tab: AiArtifactTab;
  preview: ReactNode;
  previewSurface: AiArtifactPreviewSurface;
  lines: string[];
  showLineNumbers: boolean;
}) => {
  const obsidian = previewSurface === "obsidian";
  if (variant === "split") {
    return (
      <div
        className={cn(
          "grid grid-cols-1 items-stretch divide-y md:grid-cols-2 md:divide-x md:divide-y-0",
          obsidian ? "divide-zinc-800" : "divide-border/75 dark:divide-white/10",
        )}
      >
        <PreviewPane preview={preview} previewSurface={previewSurface} />
        <CodePane lines={lines} showLineNumbers={showLineNumbers} obsidian={obsidian} />
      </div>
    );
  }
  return tab === "preview" ? (
    <PreviewPane preview={preview} previewSurface={previewSurface} />
  ) : (
    <CodePane lines={lines} showLineNumbers={showLineNumbers} obsidian={obsidian} />
  );
};

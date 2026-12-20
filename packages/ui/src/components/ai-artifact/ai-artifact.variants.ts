/**
 * AiArtifact 视觉变体与预览画布映射表。
 */
import { cva } from "class-variance-authority";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AiArtifactLabels, AiArtifactPreviewSurface } from "./ai-artifact.types.js";

export const artifactShellVariants = cva(
  "w-full overflow-hidden rounded-[22px] border border-solid",
  {
    variants: {
      obsidian: {
        false:
          "border-border/85 bg-card text-card-foreground shadow-[0_16px_42px_-20px_rgba(15,23,42,0.18),0_1px_3px_rgba(15,23,42,0.05)] dark:border-white/10",
        true: "[color-scheme:dark] border-white/12 bg-zinc-950 text-zinc-100 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.85)]",
      },
    },
    defaultVariants: {
      obsidian: false,
    },
  },
);

export const ARTIFACT_PREVIEW_SURFACE: Record<AiArtifactPreviewSurface, string> = {
  plain: "bg-card",
  grid: "bg-muted/20 bg-[radial-gradient(color-mix(in_srgb,var(--ui-foreground,var(--foreground))_12%,transparent)_1px,transparent_1px)] [background-size:16px_16px] dark:bg-card/50 dark:bg-[radial-gradient(rgba(255,255,255,0.1)_1px,transparent_1px)]",
  obsidian: "bg-zinc-950 text-zinc-100",
};

export const DEFAULT_AI_ARTIFACT_LABELS: AiArtifactLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无产物源码",
  preview: "预览",
  code: "源码",
  copy: "复制",
  copied: "已复制",
  copyCode: "复制源码",
  copiedCode: "已复制源码",
  download: "下载",
  downloadCode: "下载源码",
  versionGroup: "版本",
  lineCount: (count) => `${count} 行`,
};

/**
 * AiCitation 视觉变体与默认文案。
 */
import { cva } from "class-variance-authority";
import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { AiCitationLabels } from "./ai-citation.types.js";

export const citationShellVariants = cva("flex w-full flex-col text-card-foreground", {
  variants: {
    variant: {
      card: "gap-4 overflow-hidden rounded-2xl border border-solid border-border/85 bg-card p-5 shadow-[0_12px_34px_-18px_rgba(15,23,42,0.16),0_1px_3px_rgba(15,23,42,0.04)] dark:border-white/10",
      popover:
        "gap-4 overflow-hidden rounded-2xl border border-solid border-border/85 bg-popover/96 p-5 text-popover-foreground shadow-[0_18px_46px_-18px_rgba(15,23,42,0.2)] backdrop-blur-xl dark:border-white/12",
      inline: "gap-3.5 bg-transparent p-0",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const DEFAULT_AI_CITATION_LABELS: AiCitationLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无引用来源",
  sourcesHeading: "参考来源",
  citationBadge: (index) => `引用 ${index}`,
  relevance: (score) => `相关度 ${score}`,
  openSource: (domain) => `打开原文 ${domain}`,
  updatedAt: (date) => `更新于 ${date}`,
};

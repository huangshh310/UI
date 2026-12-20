"use client";

import { ArrowRight, Check, Copy } from "lucide-react";
import { plFooter, plUseBtn } from "./prompt-library.variants.js";

export interface FooterBarProps {
  focusedVar: string | null;
  focusedDescription?: string;
  tokenEstimate: number;
  allFilled: boolean;
  copied: boolean;
  useLabel: string;
  onCopy: () => void;
  onUse: () => void;
}

export const PromptFooterBar = (p: FooterBarProps) => (
  <div className={plFooter}>
    <span className="min-w-0 truncate text-muted-foreground">
      {p.focusedVar && p.focusedDescription ? (
        <>
          <strong className="font-medium text-foreground">{p.focusedVar}</strong> ·{" "}
          {p.focusedDescription}
        </>
      ) : (
        `约 ${p.tokenEstimate} tokens`
      )}
    </span>
    <div className="flex shrink-0 items-center gap-2">
      <button
        type="button"
        onClick={p.onCopy}
        className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground transition-colors hover:bg-accent group-data-[surface=classic]/pl:border-transparent group-data-[surface=classic]/pl:bg-transparent"
      >
        {p.copied ? (
          <Check className="size-3.5 text-success" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5 text-muted-foreground" aria-hidden="true" />
        )}
        <span>{p.copied ? "已复制" : "复制"}</span>
      </button>
      <button type="button" disabled={!p.allFilled} onClick={p.onUse} className={plUseBtn}>
        <span>{p.useLabel}</span>
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

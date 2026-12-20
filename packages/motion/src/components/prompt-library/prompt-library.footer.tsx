"use client";

import { ArrowRight, Check, Copy } from "lucide-react";
import type { PromptLibraryView } from "./prompt-library.model.js";
import { plFooter, plUseBtn } from "./prompt-library.variants.js";

export interface FooterBarProps {
  focusedVar: string | null;
  focusedDescription?: string;
  tokenEstimate: number;
  allFilled: boolean;
  copied: boolean;
  view: PromptLibraryView;
  onCopy?: () => void;
  onUse?: () => void;
}

export const PromptFooterBar = (p: FooterBarProps) => (
  <div data-slot="prompt-library-footer" className={plFooter}>
    <span className="min-w-0 truncate text-muted-foreground">
      {p.focusedVar && p.focusedDescription ? (
        <>
          <strong className="font-medium text-foreground">{p.focusedVar}</strong> ·{" "}
          {p.focusedDescription}
        </>
      ) : (
        p.view.labels.tokenEstimate(p.view.formatValue(p.tokenEstimate))
      )}
    </span>
    {(p.onCopy || p.onUse) && (
      <div className="flex shrink-0 items-center gap-2">
        {p.onCopy && (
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
            <span>{p.copied ? p.view.labels.copied : p.view.labels.copy}</span>
          </button>
        )}
        {p.onUse && (
          <button type="button" disabled={!p.allFilled} onClick={p.onUse} className={plUseBtn}>
            <span>{p.view.labels.useAction}</span>
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    )}
  </div>
);

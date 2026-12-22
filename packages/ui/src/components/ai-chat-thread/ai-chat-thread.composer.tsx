"use client";

/**
 * AiChatThread 底部极简 C 端追问输入栏（支持提交与流式态一键中止）。
 */
import { cn } from "@matt-ui/utils";
import { ArrowUp, Square } from "lucide-react";
import { type FormEvent, useState } from "react";
import type { AiChatThreadLabels } from "./ai-chat-thread.types.js";

const COMPOSER_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

const ComposerActionBtn = ({
  streaming,
  disabled,
  labels,
}: {
  streaming: boolean;
  disabled: boolean;
  labels: AiChatThreadLabels;
}) => (
  <button
    type="submit"
    disabled={disabled}
    aria-label={streaming ? labels.stop : labels.send}
    className={cn(
      "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-foreground text-background transition-opacity disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground",
      COMPOSER_FOCUS_RING,
    )}
  >
    {streaming ? (
      <Square aria-hidden="true" className="size-3 fill-current" />
    ) : (
      <ArrowUp aria-hidden="true" className="size-4" />
    )}
  </button>
);

export interface ChatFollowUpComposerProps {
  labels: AiChatThreadLabels;
  streaming: boolean;
  modelName?: string;
  effortLabel?: string;
  footerNote?: string;
  onSubmit?: (value: string) => void;
  onStop?: () => void;
}

export const ChatFollowUpComposer = (p: ChatFollowUpComposerProps) => {
  const [draft, setDraft] = useState("");
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (p.streaming) {
      p.onStop?.();
      return;
    }
    const trimmed = draft.trim();
    if (!trimmed || !p.onSubmit) return;
    p.onSubmit(trimmed);
    setDraft("");
  };
  const actionDisabled = p.streaming ? !p.onStop : !p.onSubmit || !draft.trim();

  return (
    <div data-slot="ai-chat-composer" className="flex flex-col gap-1.5 pt-1">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 rounded-2xl border border-solid border-border/90 bg-background py-1.5 pr-1.5 pl-4 shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] transition-colors focus-within:border-foreground/30 dark:border-white/12 dark:bg-white/[0.03]"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={p.labels.placeholder}
          aria-label={p.labels.placeholder}
          className="h-8 min-w-0 flex-1 border-0 bg-transparent font-sans text-[13.5px] text-foreground placeholder:text-muted-foreground/75 outline-none"
        />
        {p.modelName && (
          <span className="hidden shrink-0 items-center gap-1 rounded-full bg-muted/70 px-2 py-0.5 text-[11px] text-muted-foreground sm:inline-flex dark:bg-white/[0.06]">
            <span>{p.modelName}</span>
            {p.effortLabel && <span>· {p.effortLabel}</span>}
          </span>
        )}
        <ComposerActionBtn streaming={p.streaming} disabled={actionDisabled} labels={p.labels} />
      </form>
      {p.footerNote && (
        <p className="m-0 px-1 text-center text-[11px] text-muted-foreground">{p.footerNote}</p>
      )}
    </div>
  );
};

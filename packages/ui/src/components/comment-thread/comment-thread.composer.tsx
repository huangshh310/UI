"use client";

/**
 * 底部输入区：引用摘要、真实 label、回车发送与中文输入法组词保护；
 * 等待智能体回复时只禁用发送，不打断用户继续输入。
 */
import { cn } from "@matt-ui/utils";
import { ArrowUp, X } from "lucide-react";
import { useId, useState } from "react";
import type { FormEvent, KeyboardEvent, RefObject } from "react";
import type { CommentThreadLabels, CommentThreadQuote } from "./comment-thread.types.js";
import { COMMENT_THREAD_FOCUS } from "./comment-thread.variants.js";

const QuoteBanner = ({
  quote,
  labels,
  onCancel,
}: {
  quote: CommentThreadQuote;
  labels: CommentThreadLabels;
  onCancel: () => void;
}) => (
  <div className="mb-1.5 flex items-center gap-2 rounded-md bg-secondary/70 px-2.5 py-1.5">
    <span aria-hidden="true" className="mt-0.5 h-4 w-0.5 shrink-0 rounded-full bg-info/60" />
    <div className="min-w-0 flex-1">
      <p className="m-0 truncate text-[11.5px] font-medium text-foreground">
        {labels.replyingTo(quote.author)}
      </p>
      {quote.excerpt && (
        <p className="m-0 line-clamp-1 text-[11.5px] text-muted-foreground">{quote.excerpt}</p>
      )}
    </div>
    <button
      type="button"
      aria-label={labels.cancelQuote}
      onClick={onCancel}
      className={cn(
        "-mr-1 grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground pointer-coarse:size-11",
        COMMENT_THREAD_FOCUS,
      )}
    >
      <X aria-hidden="true" className="size-3" />
    </button>
  </div>
);

interface ComposerFormProps {
  inputId: string;
  inputRef: RefObject<HTMLInputElement | null>;
  placeholder: string;
  labels: CommentThreadLabels;
  busy: boolean;
  value: string;
  onChange: (value: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

const ComposerError = ({ label }: { label: string }) => (
  <p role="alert" className="m-0 mt-1.5 px-2 text-[11px] text-destructive">
    {label}
  </p>
);

const guardComposition = (event: KeyboardEvent<HTMLInputElement>, composing: boolean) => {
  if (event.key === "Enter" && (composing || event.nativeEvent.isComposing)) {
    event.preventDefault();
  }
};

const ComposerForm = ({
  inputId,
  inputRef,
  placeholder,
  labels,
  busy,
  value,
  onChange,
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  onSubmit,
}: ComposerFormProps) => (
  <form onSubmit={onSubmit} className="flex items-center gap-2">
    <label htmlFor={inputId} className="sr-only">
      {labels.replyInput}
    </label>
    <input
      id={inputId}
      ref={inputRef}
      type="text"
      value={value}
      autoComplete="off"
      enterKeyHint="send"
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      onCompositionStart={onCompositionStart}
      onCompositionEnd={onCompositionEnd}
      onKeyDown={onKeyDown}
      className={cn(
        "h-7 min-w-0 flex-1 rounded-sm bg-transparent p-0 text-[13px] leading-5 text-foreground placeholder:text-muted-foreground pointer-coarse:h-11 pointer-coarse:text-base",
        COMMENT_THREAD_FOCUS,
      )}
    />
    <button
      type="submit"
      aria-label={labels.send}
      disabled={busy || value.trim().length === 0}
      className={cn(
        "grid size-7 shrink-0 cursor-pointer place-items-center rounded-md border-0 bg-foreground text-background transition-colors duration-(--ui-duration-fast) enabled:hover:bg-foreground/85 enabled:active:bg-foreground/75 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground pointer-coarse:size-11",
        COMMENT_THREAD_FOCUS,
      )}
    >
      <ArrowUp aria-hidden="true" className="size-4" strokeWidth={2.25} />
    </button>
  </form>
);

export const CommentThreadComposer = ({
  placeholder,
  labels,
  busy,
  quote,
  error,
  inputRef,
  onCancelQuote,
  onSubmit,
}: {
  placeholder: string;
  labels: CommentThreadLabels;
  busy: boolean;
  quote: CommentThreadQuote | null;
  error: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  onCancelQuote: () => void;
  onSubmit: (body: string) => boolean;
}) => {
  const inputId = useId();
  const [draft, setDraft] = useState("");
  const [composing, setComposing] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const body = draft.trim();
    if (!body || busy) return;
    if (onSubmit(body)) setDraft("");
  };

  return (
    <div data-slot="comment-thread-composer" className="shrink-0 pt-1 pr-2.5 pb-2.5 pl-4">
      {quote && <QuoteBanner quote={quote} labels={labels} onCancel={onCancelQuote} />}
      <ComposerForm
        inputId={inputId}
        inputRef={inputRef}
        placeholder={placeholder}
        labels={labels}
        busy={busy}
        value={draft}
        onChange={setDraft}
        onCompositionStart={() => setComposing(true)}
        onCompositionEnd={() => setComposing(false)}
        onKeyDown={(event) => guardComposition(event, composing)}
        onSubmit={submit}
      />
      {error && <ComposerError label={labels.replyError} />}
    </div>
  );
};

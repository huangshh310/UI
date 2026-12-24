import { ArrowUp, X } from "lucide-react";
import { motion } from "motion/react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import type { RevenueChatFocus, RevenueChatLabels } from "./revenue-chat.types.js";

export interface RevenueAskPopoverProps {
  focus: RevenueChatFocus;
  leftPct: number;
  reducedMotion: boolean;
  labels: RevenueChatLabels;
  onSubmit: (question: string, focus: RevenueChatFocus) => void;
  onClose: () => void;
}

function useAskPopoverEscape(onClose: () => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
}

function PopoverActions({
  canSubmit,
  labels,
  onClose,
}: {
  canSubmit: boolean;
  labels: RevenueChatLabels;
  onClose: () => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-label={labels.askCloseLabel}
        onClick={onClose}
        className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <X size={13} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <button
        type="submit"
        aria-label={labels.askSubmitLabel}
        disabled={!canSubmit}
        className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-primary text-primary-foreground transition-opacity disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
      >
        <ArrowUp size={14} strokeWidth={2} aria-hidden="true" />
      </button>
    </>
  );
}

export function RevenueAskPopover(p: RevenueAskPopoverProps) {
  const [text, setText] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useAskPopoverEscape(p.onClose);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    p.onSubmit(trimmed, p.focus);
    setText("");
  };

  const clampedLeft = Math.min(78, Math.max(22, p.leftPct));

  return (
    <motion.form
      data-rcb-ask-popover=""
      aria-label={`${p.focus.label} ${p.focus.detail}`}
      onSubmit={handleSubmit}
      initial={p.reducedMotion ? false : { opacity: 0, y: -4, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      style={{ left: `${clampedLeft}%` }}
      className="absolute top-2 z-30 flex h-11 w-[288px] -translate-x-1/2 items-center gap-2 rounded-xl bg-popover pr-1.5 pl-4 text-popover-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_12px_32px_-10px_rgba(0,0,0,0.22)]"
    >
      <span className="sr-only">{p.focus.label}</span>
      <input
        ref={inputRef}
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={p.labels.askPlaceholder(p.focus.label)}
        aria-label={p.labels.askPlaceholder(p.focus.label)}
        className="min-w-0 flex-1 border-0 bg-transparent p-0 font-sans text-[13px] leading-5 text-foreground outline-none placeholder:text-muted-foreground"
      />
      <PopoverActions canSubmit={Boolean(text.trim())} labels={p.labels} onClose={p.onClose} />
    </motion.form>
  );
}

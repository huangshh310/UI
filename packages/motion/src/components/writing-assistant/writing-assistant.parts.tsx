"use client";

import { cn } from "@matt-ui/utils";
import { ArrowUp, Mic, Square } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { KeyboardEvent, ReactNode } from "react";
import type { WritingAssistantLabels, WritingAssistantMessage } from "./writing-assistant.types.js";
import { waChip } from "./writing-assistant.variants.js";

const ICON_BTN_CLS =
  "m-0 inline-flex h-7 w-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50 group-data-[surface=classic]/wa:rounded-full";

export function ChatTimeline({
  messages,
  writing,
  writingLabel,
}: {
  messages: readonly WritingAssistantMessage[];
  writing: boolean;
  writingLabel: string;
}) {
  const reduced = Boolean(useReducedMotion());
  return (
    <div
      data-slot="writing-assistant-timeline"
      aria-live="polite"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 对话记录区支持键盘滚动浏览长回复
      tabIndex={0}
      className="relative z-[1] flex flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-3 text-xs leading-5 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {messages.map((msg) => (
        <motion.div
          key={msg.id}
          initial={reduced ? false : { opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduced ? { duration: 0 } : { duration: 0.22 }}
          className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
        >
          <p
            className={cn(
              "m-0 max-w-[85%] rounded-2xl px-3 py-2 whitespace-pre-wrap",
              msg.role === "user"
                ? "rounded-br-md bg-muted text-card-foreground"
                : "bg-transparent px-0 text-card-foreground",
            )}
          >
            {msg.text}
          </p>
        </motion.div>
      ))}
      {writing && (
        <motion.p
          animate={reduced ? undefined : { opacity: [0.45, 1, 0.45] }}
          transition={reduced ? { duration: 0 } : { duration: 1.2, repeat: Infinity }}
          className="m-0 text-xs text-muted-foreground"
        >
          {writingLabel}
        </motion.p>
      )}
    </div>
  );
}

interface ComposerBarProps {
  value: string;
  placeholder: string;
  dictating: boolean;
  disabled: boolean;
  labels: Pick<WritingAssistantLabels, "inputAria" | "send" | "startDictate" | "stopDictate">;
  onChange: (v: string) => void;
  onSend?: () => void;
  onToggleDictate?: () => void;
}

function DictationMeter() {
  const reduced = Boolean(useReducedMotion());
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-[2px] px-1">
      {[0, 1, 2].map((idx) => (
        <motion.span
          key={idx}
          animate={reduced ? { height: 8 } : { height: [5, 13, 5] }}
          transition={
            reduced ? { duration: 0 } : { duration: 0.75, repeat: Infinity, delay: idx * 0.14 }
          }
          className="w-[2px] rounded-full bg-trail-strong"
        />
      ))}
    </span>
  );
}

function DictateButton({
  dictating,
  disabled,
  labels,
  onToggle,
}: {
  dictating: boolean;
  disabled: boolean;
  labels: Pick<WritingAssistantLabels, "startDictate" | "stopDictate">;
  onToggle: () => void;
}) {
  return (
    <>
      {dictating ? <DictationMeter /> : null}
      <button
        type="button"
        disabled={disabled}
        aria-label={dictating ? labels.stopDictate : labels.startDictate}
        aria-pressed={dictating}
        onClick={onToggle}
        className={cn(
          ICON_BTN_CLS,
          "transition-colors",
          dictating
            ? "bg-trail-strong text-white"
            : "bg-transparent text-muted-foreground hover:bg-muted/70 hover:text-card-foreground",
        )}
      >
        {dictating ? <Square size={10} aria-hidden="true" /> : <Mic size={14} aria-hidden="true" />}
      </button>
    </>
  );
}

function ComposerActions({
  dictating,
  canSend,
  disabled,
  labels,
  onSend,
  onToggleDictate,
}: {
  dictating: boolean;
  canSend: boolean;
  disabled: boolean;
  labels: Pick<WritingAssistantLabels, "send" | "startDictate" | "stopDictate">;
  onSend?: () => void;
  onToggleDictate?: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {onToggleDictate && (
        <DictateButton
          dictating={dictating}
          disabled={disabled}
          labels={labels}
          onToggle={onToggleDictate}
        />
      )}
      {onSend && canSend && (
        <button
          type="button"
          disabled={disabled}
          aria-label={labels.send}
          onClick={onSend}
          className={cn(
            ICON_BTN_CLS,
            "bg-foreground text-background transition-opacity hover:opacity-90",
          )}
        >
          <ArrowUp size={13} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function ComposerBar({
  value,
  placeholder,
  dictating,
  disabled,
  labels,
  onChange,
  onSend,
  onToggleDictate,
}: ComposerBarProps) {
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && onSend && !disabled) {
      e.preventDefault();
      onSend();
    }
  };
  return (
    <div
      data-slot="writing-assistant-composer"
      className="relative z-[1] flex items-end gap-1.5 bg-transparent px-3.5 py-2.5 group-data-[surface=classic]/wa:m-2 group-data-[surface=classic]/wa:rounded-full group-data-[surface=classic]/wa:bg-card/90 group-data-[surface=classic]/wa:py-1.5 group-data-[surface=classic]/wa:ring-1 group-data-[surface=classic]/wa:ring-border"
    >
      <textarea
        rows={1}
        disabled={disabled}
        aria-label={labels.inputAria}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className="max-h-20 min-h-6 flex-1 resize-none border-0 bg-transparent px-0.5 py-0.5 font-sans text-xs leading-5 text-card-foreground placeholder:text-muted-foreground focus:outline-none disabled:opacity-50"
      />
      <ComposerActions
        canSend={value.trim().length > 0}
        dictating={dictating}
        disabled={disabled}
        labels={labels}
        onSend={onSend}
        onToggleDictate={onToggleDictate}
      />
    </div>
  );
}

export function EmptySuggestions({
  greeting,
  suggestions,
  onPick,
}: {
  greeting: ReactNode;
  suggestions: readonly string[];
  onPick?: (text: string) => void;
}) {
  return (
    <div
      data-slot="writing-assistant-suggestions"
      className="relative z-[1] flex flex-1 flex-col justify-end gap-3 px-4 pt-12 pb-3"
    >
      <p className="m-0 text-[14px] font-semibold tracking-tight text-card-foreground">
        {greeting}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {suggestions.map((sg) =>
          onPick ? (
            <button key={sg} type="button" onClick={() => onPick(sg)} className={waChip}>
              {sg}
            </button>
          ) : (
            <span key={sg} className={cn(waChip, "cursor-default")}>
              {sg}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

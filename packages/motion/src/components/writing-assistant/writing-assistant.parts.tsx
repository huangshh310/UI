"use client";

import { cn } from "@matt-ui/utils";
import { ArrowUp, Mic, Plus, Square } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type KeyboardEvent, useId } from "react";
import { waChip } from "./writing-assistant.variants.js";

export interface ChatEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const ICON_BTN_CLS =
  "m-0 inline-flex h-7 w-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring group-data-[surface=classic]/wa:rounded-full";

export function AmbientGlow({ calm }: { calm: boolean }) {
  const reduced = Boolean(useReducedMotion());
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden transition-opacity duration-500",
        calm ? "opacity-20" : "opacity-100",
      )}
    >
      <motion.div
        animate={reduced ? undefined : { x: [0, 12, -6, 0], y: [0, -8, 6, 0] }}
        transition={
          reduced ? { duration: 0 } : { duration: 10, repeat: Infinity, ease: "easeInOut" }
        }
        className="absolute -right-8 -bottom-10 h-48 w-48 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--ui-commit-release) 36%, transparent) 0%, color-mix(in oklab, var(--ui-context-file) 22%, transparent) 55%, transparent 75%)",
        }}
      />
      <motion.div
        animate={reduced ? undefined : { x: [0, -10, 8, 0], y: [0, 6, -8, 0] }}
        transition={
          reduced ? { duration: 0 } : { duration: 12, repeat: Infinity, ease: "easeInOut" }
        }
        className="absolute -bottom-12 left-6 h-40 w-44 rounded-full blur-3xl"
        style={{
          background:
            "radial-gradient(circle, color-mix(in oklab, var(--ui-trail) 26%, transparent) 0%, transparent 72%)",
        }}
      />
    </div>
  );
}

function SparkleGradientMark() {
  const gid = useId().replaceAll(":", "");
  return (
    <svg aria-hidden="true" width={15} height={15} viewBox="0 0 16 16" className="shrink-0">
      <defs>
        <linearGradient id={gid} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--ui-commit-release)" />
          <stop offset="52%" stopColor="var(--ui-context-file)" />
          <stop offset="100%" stopColor="var(--ui-trail-strong)" />
        </linearGradient>
      </defs>
      <path d="M8 1.5L9.7 6.3L14.5 8L9.7 9.7L8 14.5L6.3 9.7L1.5 8L6.3 6.3Z" fill={`url(#${gid})`} />
    </svg>
  );
}

export function ChatTimeline({
  entries,
  writing,
}: {
  entries: readonly ChatEntry[];
  writing: boolean;
}) {
  const reduced = Boolean(useReducedMotion());
  return (
    <div
      aria-live="polite"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 对话记录区支持键盘滚动浏览长回复
      tabIndex={0}
      className="relative z-[1] flex flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-3 text-xs leading-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {entries.map((msg) => (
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
          正在撰写…
        </motion.p>
      )}
    </div>
  );
}

interface ComposerBarProps {
  value: string;
  placeholder: string;
  dictating: boolean;
  onChange: (v: string) => void;
  onSend: () => void;
  onToggleDictate: () => void;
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

function ComposerActions({
  dictating,
  canSend,
  onSend,
  onToggleDictate,
}: {
  dictating: boolean;
  canSend: boolean;
  onSend: () => void;
  onToggleDictate: () => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {dictating ? <DictationMeter /> : null}
      <button
        type="button"
        aria-label={dictating ? "停止听写" : "语音听写"}
        aria-pressed={dictating}
        onClick={onToggleDictate}
        className={cn(
          ICON_BTN_CLS,
          "transition-colors",
          dictating
            ? "bg-trail-strong text-white"
            : "bg-transparent text-muted-foreground hover:bg-muted/70 hover:text-card-foreground",
        )}
      >
        {dictating ? <Square size={10} /> : <Mic size={14} />}
      </button>
      {canSend && (
        <button
          type="button"
          aria-label="发送消息"
          onClick={onSend}
          className={cn(
            ICON_BTN_CLS,
            "bg-foreground text-background transition-opacity hover:opacity-90",
          )}
        >
          <ArrowUp size={13} />
        </button>
      )}
    </div>
  );
}

export function ComposerBar({
  value,
  placeholder,
  dictating,
  onChange,
  onSend,
  onToggleDictate,
}: ComposerBarProps) {
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };
  return (
    <div className="relative z-[1] flex items-end gap-1.5 bg-transparent px-3.5 py-2.5 group-data-[surface=classic]/wa:m-2 group-data-[surface=classic]/wa:rounded-full group-data-[surface=classic]/wa:bg-card/90 group-data-[surface=classic]/wa:py-1.5 group-data-[surface=classic]/wa:ring-1 group-data-[surface=classic]/wa:ring-border">
      <textarea
        rows={1}
        aria-label="输入写作指令"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className="max-h-20 min-h-6 flex-1 resize-none border-0 bg-transparent px-0.5 py-0.5 font-sans text-xs leading-5 text-card-foreground placeholder:text-muted-foreground focus:outline-none"
      />
      <ComposerActions
        canSend={value.trim().length > 0}
        dictating={dictating}
        onSend={onSend}
        onToggleDictate={onToggleDictate}
      />
    </div>
  );
}

export function AssistantHeader({
  name,
  tagline,
  hasEntries,
  onReset,
}: {
  name: string;
  tagline: string;
  hasEntries: boolean;
  onReset: () => void;
}) {
  return (
    <div className="relative z-[1] flex items-center justify-between gap-2 border-b border-border/55 px-4 py-3">
      <div className="min-w-0">
        <p className="m-0 flex items-center gap-1.5 text-xs font-semibold text-card-foreground">
          <SparkleGradientMark />
          <span>{name}</span>
        </p>
        <p className="m-0 text-[11px] text-muted-foreground">{tagline}</p>
      </div>
      {hasEntries && (
        <button
          type="button"
          aria-label="新建对话"
          onClick={onReset}
          className="m-0 inline-flex h-6 w-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-muted text-card-foreground hover:bg-muted/80 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
        >
          <Plus size={13} />
        </button>
      )}
    </div>
  );
}

export function EmptySuggestions({
  greeting,
  suggestions,
  onPick,
}: {
  greeting: string;
  suggestions: readonly string[];
  onPick: (text: string) => void;
}) {
  return (
    <div className="relative z-[1] flex flex-1 flex-col justify-end gap-3 px-4 pt-12 pb-3">
      <p className="m-0 text-[14px] font-semibold tracking-tight text-card-foreground">
        {greeting}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {suggestions.map((sg) => (
          <button key={sg} type="button" onClick={() => onPick(sg)} className={waChip}>
            {sg}
          </button>
        ))}
      </div>
    </div>
  );
}

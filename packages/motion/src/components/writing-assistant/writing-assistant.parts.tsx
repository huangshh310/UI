"use client";

import { cn } from "@matt-ui/utils";
import { ArrowUp, Mic, Plus, Sparkles, Square } from "lucide-react";
import type { KeyboardEvent } from "react";
import { waChip } from "./writing-assistant.variants.js";

export interface ChatEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const ICON_BTN_CLS =
  "m-0 inline-flex h-7 w-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring group-data-[surface=classic]/wa:rounded-full";

export function AmbientGlow({ calm }: { calm: boolean }) {
  return (
    <div
      aria-hidden="true"
      style={{
        background:
          "radial-gradient(circle at 28% 82%, color-mix(in oklab, var(--ui-context-user) 22%, transparent), transparent 56%), radial-gradient(circle at 72% 76%, color-mix(in oklab, var(--ui-trail) 20%, transparent), transparent 58%)",
      }}
      className={cn(
        "pointer-events-none absolute inset-0 transition-opacity duration-500",
        calm ? "opacity-20" : "opacity-100",
      )}
    />
  );
}

export function ChatTimeline({
  entries,
  writing,
}: {
  entries: readonly ChatEntry[];
  writing: boolean;
}) {
  return (
    <div
      aria-live="polite"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 对话记录区支持键盘滚动浏览长回复
      tabIndex={0}
      className="relative z-[1] flex flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-3 text-xs leading-5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {entries.map((msg) => (
        <div
          key={msg.id}
          className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}
        >
          <p
            className={cn(
              "m-0 max-w-[85%] rounded-xl px-3 py-2 whitespace-pre-wrap",
              msg.role === "user"
                ? "bg-muted text-card-foreground"
                : "bg-transparent px-0 text-card-foreground",
            )}
          >
            {msg.text}
          </p>
        </div>
      ))}
      {writing && <p className="m-0 text-xs text-muted-foreground">正在撰写…</p>}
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
    <>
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
            : "bg-transparent text-muted-foreground hover:bg-muted hover:text-card-foreground",
        )}
      >
        {dictating ? <Square size={11} /> : <Mic size={14} />}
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
    </>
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
    <div className="relative z-[1] flex items-end gap-1.5 border-t border-border/70 bg-card/90 px-3 py-2.5 group-data-[surface=classic]/wa:m-2 group-data-[surface=classic]/wa:rounded-full group-data-[surface=classic]/wa:border-t-0 group-data-[surface=classic]/wa:py-1.5 group-data-[surface=classic]/wa:ring-1 group-data-[surface=classic]/wa:ring-border">
      <textarea
        rows={1}
        aria-label="输入写作指令"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        className="max-h-20 min-h-6 flex-1 resize-none border-0 bg-transparent px-1 py-0.5 font-sans text-xs leading-5 text-card-foreground placeholder:text-muted-foreground focus:outline-none"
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
    <div className="relative z-[1] flex items-center justify-between gap-2 border-b border-border/70 px-4 py-3">
      <div className="min-w-0">
        <p className="m-0 flex items-center gap-1.5 text-xs font-semibold text-card-foreground">
          <Sparkles size={13} aria-hidden="true" className="text-context-file" />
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
    <div className="relative z-[1] flex flex-1 flex-col justify-end gap-3 px-4 py-5">
      <p className="m-0 text-sm font-semibold text-card-foreground">{greeting}</p>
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

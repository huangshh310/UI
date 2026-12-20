// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowUp, Mic, Plus, Sparkles, Square } from "lucide-react";
import { type ComponentProps, type KeyboardEvent, useEffect, useRef, useState } from "react";

export const waRoot = "group/wa w-full max-w-[23.75rem] font-sans text-card-foreground";

export const waFrame = [
  "relative overflow-hidden rounded-2xl bg-card ring-1 ring-border shadow-sm",
  "group-data-[surface=classic]/wa:rounded-[22px] group-data-[surface=classic]/wa:bg-muted/75 group-data-[surface=classic]/wa:p-2",
].join(" ");

export const waInner = [
  "relative flex min-h-[21rem] flex-col overflow-hidden",
  "group-data-[surface=classic]/wa:rounded-2xl group-data-[surface=classic]/wa:bg-card group-data-[surface=classic]/wa:ring-1 group-data-[surface=classic]/wa:ring-border/80",
].join(" ");

export const waChip = [
  "m-0 cursor-pointer appearance-none rounded-lg border-0 bg-card/90 px-2.5 py-1.5 font-sans text-xs font-medium text-card-foreground",
  "ring-1 ring-border shadow-2xs transition-colors hover:bg-muted",
  "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "group-data-[surface=classic]/wa:rounded-full",
].join(" ");
export type WritingAssistantSurface = "clean" | "classic";

export interface WritingAssistantProps extends Omit<ComponentProps<"div">, "children"> {
  name?: string;
  tagline?: string;
  greeting?: string;
  suggestions?: readonly string[];
  placeholder?: string;
  respond?: (message: string) => string | Promise<string>;
  speech?: "auto" | "simulate";
  dictation?: string;
  surface?: WritingAssistantSurface;
}
interface ChatEntry {
  id: string;
  role: "user" | "assistant";
  text: string;
}

const ICON_BTN_CLS =
  "m-0 inline-flex h-7 w-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring group-data-[surface=classic]/wa:rounded-full";

function AmbientGlow({ calm }: { calm: boolean }) {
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

function ChatTimeline({ entries, writing }: { entries: readonly ChatEntry[]; writing: boolean }) {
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

function ComposerBar({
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

function AssistantHeader({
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

function EmptySuggestions({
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
const DEFAULT_SUGGESTIONS = [
  "润色这封邮件",
  "精简内容篇幅",
  "调整专业语气",
  "起草一封回复",
] as const;
const DEFAULT_DICTATION = "请帮我写一封友好且简洁的跟进邮件，确认下周二的产品演示时间。";

function defaultRespond(input: string): string {
  if (input.includes("润色") || input.includes("邮件")) {
    return "已修正两处措辞并拆分长段落，开头直奔主题，结尾补充了明确的下一步确认时间。";
  }
  if (input.includes("精简")) {
    return "已将原文压缩约 40%，保留核心结论与行动项，去除重复铺垫。";
  }
  if (input.includes("语气")) {
    return "已调整为客观平稳的商务沟通语气，既保持礼貌又突出关键截止节点。";
  }
  return `已根据「${input.slice(0, 20)}」完成草稿：您好，感谢您的反馈，我们已同步最新方案，期待您确认后续排期。`;
}

function useDictationTicker(
  active: boolean,
  sample: string,
  onChunk: (text: string) => void,
  onEnd: () => void,
) {
  useEffect(() => {
    if (!active) return;
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 3;
      onChunk(sample.slice(0, idx));
      if (idx >= sample.length) {
        window.clearInterval(timer);
        onEnd();
      }
    }, 80);
    return () => window.clearInterval(timer);
  }, [active, sample, onChunk, onEnd]);
}

function stripWritingProps(raw: WritingAssistantProps) {
  const {
    name: _n,
    tagline: _tg,
    greeting: _g,
    suggestions: _sg,
    placeholder: _p,
    respond: _r,
    speech: _sp,
    dictation: _d,
    surface: _sf,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function useAssistantChat(raw: WritingAssistantProps) {
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [input, setInput] = useState("");
  const [writing, setWriting] = useState(false);
  const [dictating, setDictating] = useState(false);
  const seqRef = useRef(0);

  useDictationTicker(dictating, raw.dictation ?? DEFAULT_DICTATION, setInput, () =>
    setDictating(false),
  );

  const submitMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || writing) return;
    setDictating(false);
    setInput("");
    setEntries((prev) => [...prev, { id: `u-${++seqRef.current}`, role: "user", text: clean }]);
    setWriting(true);
    const reply = await (raw.respond ? raw.respond(clean) : defaultRespond(clean));
    setEntries((prev) => [
      ...prev,
      { id: `a-${++seqRef.current}`, role: "assistant", text: reply },
    ]);
    setWriting(false);
  };

  const reset = () => {
    setEntries([]);
    setInput("");
    setDictating(false);
  };

  return { entries, input, setInput, writing, dictating, setDictating, submitMessage, reset };
}

export function WritingAssistant(raw: WritingAssistantProps) {
  const chat = useAssistantChat(raw);
  const suggestions = raw.suggestions?.length ? raw.suggestions : DEFAULT_SUGGESTIONS;

  return (
    <div
      {...stripWritingProps(raw)}
      data-slot="writing-assistant"
      data-surface={raw.surface ?? "clean"}
      className={cn(waRoot, raw.className)}
    >
      <div className={waFrame}>
        <div className={waInner}>
          <AmbientGlow calm={chat.entries.length > 0} />
          <AssistantHeader
            hasEntries={chat.entries.length > 0}
            name={raw.name ?? "墨羽助手"}
            onReset={chat.reset}
            tagline={raw.tagline ?? "你的嵌入式写作搭档"}
          />
          {chat.entries.length === 0 ? (
            <EmptySuggestions
              greeting={raw.greeting ?? "今天想写点什么？"}
              onPick={(sg) => void chat.submitMessage(sg)}
              suggestions={suggestions}
            />
          ) : (
            <ChatTimeline entries={chat.entries} writing={chat.writing} />
          )}
          <ComposerBar
            dictating={chat.dictating}
            onChange={chat.setInput}
            onSend={() => void chat.submitMessage(chat.input)}
            onToggleDictate={() => chat.setDictating((v) => !v)}
            placeholder={raw.placeholder ?? "输入任何写作需求…"}
            value={chat.input}
          />
        </div>
      </div>
    </div>
  );
}

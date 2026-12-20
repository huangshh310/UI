"use client";

import { cn } from "@matt-ui/utils";
import { useEffect, useRef, useState } from "react";
import {
  AmbientGlow,
  AssistantHeader,
  type ChatEntry,
  ChatTimeline,
  ComposerBar,
  EmptySuggestions,
} from "./writing-assistant.parts.js";
import type { WritingAssistantProps } from "./writing-assistant.types.js";
import { waFrame, waInner, waRoot } from "./writing-assistant.variants.js";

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

"use client";

import { WritingAssistant, type WritingAssistantMessage } from "@matt-ui/motion";
import { useEffect, useRef, useState } from "react";
import { BASIC_SUGGESTIONS, buildDemoReply, SAMPLE_DICTATION_TEXT } from "./data";

function useDemoDictation(active: boolean, onChunk: (value: string) => void, onDone: () => void) {
  useEffect(() => {
    if (!active) return;
    let idx = 0;
    const timer = window.setInterval(() => {
      idx += 3;
      onChunk(SAMPLE_DICTATION_TEXT.slice(0, idx));
      if (idx >= SAMPLE_DICTATION_TEXT.length) {
        window.clearInterval(timer);
        onDone();
      }
    }, 80);
    return () => window.clearInterval(timer);
  }, [active, onChunk, onDone]);
}

export default function WritingAssistantBasic() {
  const [messages, setMessages] = useState<WritingAssistantMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [dictating, setDictating] = useState(false);
  const [writing, setWriting] = useState(false);
  const seqRef = useRef(0);

  useDemoDictation(dictating, setDraft, () => setDictating(false));

  const handleSend = (text: string) => {
    setMessages((prev) => [...prev, { id: `u-${++seqRef.current}`, role: "user", text }]);
    setWriting(true);
    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: `a-${++seqRef.current}`, role: "assistant", text: buildDemoReply(text) },
      ]);
      setWriting(false);
    }, 180);
  };

  return (
    <div className="mx-auto w-full max-w-[26rem]">
      <WritingAssistant
        data={{ messages, suggestions: BASIC_SUGGESTIONS }}
        dictating={dictating}
        greeting="今天想一起打磨哪段文字？"
        name="墨羽助手"
        onDictatingChange={setDictating}
        onReset={() => {
          setMessages([]);
          setDraft("");
          setDictating(false);
        }}
        onSend={handleSend}
        onValueChange={setDraft}
        placeholder="输入写作指令，或点击右侧语音听写…"
        tagline="你的嵌入式写作搭档"
        value={draft}
        writing={writing}
      />
    </div>
  );
}

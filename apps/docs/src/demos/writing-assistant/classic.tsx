"use client";

import { WritingAssistant, type WritingAssistantMessage } from "@matt-ui/motion";
import { useRef, useState } from "react";
import { buildDemoReply, CLASSIC_SUGGESTIONS } from "./data";

export default function WritingAssistantClassic() {
  const [messages, setMessages] = useState<WritingAssistantMessage[]>([]);
  const seqRef = useRef(0);

  const handleSend = (text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: `u-${++seqRef.current}`, role: "user", text },
      { id: `a-${++seqRef.current}`, role: "assistant", text: buildDemoReply(text) },
    ]);
  };

  return (
    <div className="mx-auto w-full max-w-[26rem]">
      <WritingAssistant
        data={{ messages, suggestions: CLASSIC_SUGGESTIONS }}
        greeting="选择常用模板或直接输入草稿"
        name="文案副驾"
        onReset={() => setMessages([])}
        onSend={handleSend}
        placeholder="输入需改写的段落…"
        surface="classic"
        tagline="Classic 胶囊输入栏外观"
      />
    </div>
  );
}

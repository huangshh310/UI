"use client";

/**
 * 示例：去 AI 味的 C 端对话消息流（京都红叶慢游规划：默认折叠过程、直排正文、交互来源核验、多版本切换与情境化追问）。
 */
import { AiChatThread, type AiChatMessage } from "@matt-ui/ui";
import { useRef, useState } from "react";
import { KYOTO_FOLLOWUPS, KYOTO_FOLLOWUP_REPLIES, KYOTO_MESSAGES } from "./data";

export default function AiChatThreadBasicDemo() {
  const [messages, setMessages] = useState<AiChatMessage[]>(KYOTO_MESSAGES);
  const seqRef = useRef(0);

  const handleSend = (prompt: string) => {
    seqRef.current += 1;
    const seq = seqRef.current;
    const reply =
      KYOTO_FOLLOWUP_REPLIES[prompt] ??
      `已记录你的补充偏好「${prompt}」，可继续调整行程节奏或同行人数。`;
    setMessages((prev) => [
      ...prev,
      { id: `u-${seq}`, role: "user", content: prompt, timestamp: "刚刚" },
      { id: `a-${seq}`, role: "assistant", content: reply, timestamp: "刚刚" },
    ]);
  };

  return (
    <AiChatThread
      className="max-w-2xl"
      data={messages}
      followUps={KYOTO_FOLLOWUPS}
      onSend={handleSend}
      footerNote="行程建议基于近期公开信息整理，出发前可再核对寺院开放时间"
    />
  );
}

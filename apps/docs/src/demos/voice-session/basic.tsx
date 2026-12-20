"use client";

import { VoiceSession, type VoiceTurn } from "@matt-ui/motion";
import { useState } from "react";

const INITIAL_TURNS: readonly VoiceTurn[] = [
  { id: "t1", speaker: "person", text: "你好，请帮我核对一下本月账单为什么多了一笔海外流量费。" },
  {
    id: "t2",
    speaker: "agent",
    text: "已查到 12 月 14 日东京节点开启了自动跨区容灾，产生了 18 GB 出站流量，我可以为您申请减免或关闭自动切流。",
    responseMs: 625,
    latency: { endpoint: 115, transcribe: 140, model: 220, voice: 110, network: 40 },
  },
];

export function VoiceSessionBasic() {
  const [budgetMs, setBudgetMs] = useState(800);
  const [turns, setTurns] = useState<readonly VoiceTurn[]>(INITIAL_TURNS);
  const [status, setStatus] = useState<"speaking" | "listening">("speaking");

  const handleBargeIn = () => {
    setStatus("listening");
    setTurns((prev) =>
      prev.map((item, idx) => (idx === prev.length - 1 ? { ...item, interrupted: true } : item)),
    );
  };

  return (
    <div className="mx-auto w-full max-w-[38rem]">
      <VoiceSession
        agent={{ id: "voice-1", name: "实时客服助手" }}
        budgetMs={budgetMs}
        durationLabel="01:46"
        onBargeIn={handleBargeIn}
        settings={[
          {
            id: "budget",
            label: "端到端延迟预算",
            options: [
              {
                id: "b500",
                label: "严格 500 ms",
                active: budgetMs === 500,
                onSelect: () => setBudgetMs(500),
              },
              {
                id: "b800",
                label: "标准 800 ms",
                active: budgetMs === 800,
                onSelect: () => setBudgetMs(800),
              },
            ],
          },
        ]}
        status={status}
        subtitle="全双工语音通道 · 24 kHz"
        title="账单核对语音会话"
        turns={turns}
      />
    </div>
  );
}

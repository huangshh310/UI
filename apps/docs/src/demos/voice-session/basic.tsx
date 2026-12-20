"use client";

import { VoiceSession, type VoiceLevelSample, type VoiceTurn } from "@matt-ui/motion";
import { useEffect, useState } from "react";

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

function buildWaveLevels(tick: number): VoiceLevelSample[] {
  return Array.from({ length: 42 }, (_, idx) => {
    const phase = idx + tick;
    const personActive = idx >= 22 && idx <= 38;
    const agentActive = idx >= 3 && idx <= 20;
    const waveA = 0.28 + Math.abs(Math.sin(phase * 0.62)) * 0.65;
    const waveB = 0.25 + Math.abs(Math.cos(phase * 0.54)) * 0.68;
    return {
      person: personActive ? waveA : 0.04,
      agent: agentActive ? waveB : 0.04,
    };
  });
}

function buildBudgetSettings(budgetMs: number, setBudgetMs: (v: number) => void) {
  return [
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
  ];
}

export function VoiceSessionBasic() {
  const [budgetMs, setBudgetMs] = useState(800);
  const [turns, setTurns] = useState<readonly VoiceTurn[]>(INITIAL_TURNS);
  const [status, setStatus] = useState<"speaking" | "listening">("speaking");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => setTick((prev) => prev + 1), 240);
    return () => window.clearInterval(timer);
  }, []);

  const handleBargeIn = () => {
    setStatus("listening");
    setTurns((prev) =>
      prev.map((item, idx) => (idx === prev.length - 1 ? { ...item, interrupted: true } : item)),
    );
  };

  return (
    <div className="mx-auto w-full max-w-[30rem]">
      <VoiceSession
        agent={{ id: "voice-1", name: "实时助手" }}
        budgetMs={budgetMs}
        durationLabel="01:46"
        levels={buildWaveLevels(tick)}
        onBargeIn={handleBargeIn}
        settings={buildBudgetSettings(budgetMs, setBudgetMs)}
        status={status}
        subtitle="账单核对 · 24 kHz"
        title="实时助手"
        turns={turns}
      />
    </div>
  );
}

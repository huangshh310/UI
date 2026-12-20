"use client";

import {
  VoiceSession,
  type VoiceSessionData,
  type VoiceSessionState,
  type VoiceSettingsSection,
  type VoiceTurn,
} from "@matt-ui/motion";
import { useEffect, useMemo, useState } from "react";
import { buildWaveLevels, INITIAL_TURNS } from "./data";

function buildBudgetSettings(budgetMs: number): readonly VoiceSettingsSection[] {
  return [
    {
      id: "budget",
      label: "端到端延迟预算",
      value: budgetMs === 500 ? "b500" : "b800",
      options: [
        { id: "b500", label: "严格 500 ms" },
        { id: "b800", label: "标准 800 ms" },
      ],
    },
  ];
}

export default function VoiceSessionBasic() {
  const [budgetMs, setBudgetMs] = useState(800);
  const [turns, setTurns] = useState<readonly VoiceTurn[]>(INITIAL_TURNS);
  const [sessionState, setSessionState] = useState<VoiceSessionState>("speaking");
  const [paused, setPaused] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setTick((prev) => prev + 1), 240);
    return () => window.clearInterval(timer);
  }, [paused]);

  const data = useMemo<VoiceSessionData>(
    () => ({
      agent: { id: "voice-1", name: "实时助手" },
      state: sessionState,
      turns,
      levels: buildWaveLevels(tick),
      durationMs: 106_000,
    }),
    [sessionState, turns, tick],
  );
  const settings = useMemo(() => buildBudgetSettings(budgetMs), [budgetMs]);

  const handleBargeIn = () => {
    setSessionState("listening");
    setTurns((prev) =>
      prev.map((item, idx) => (idx === prev.length - 1 ? { ...item, interrupted: true } : item)),
    );
  };

  return (
    <div className="mx-auto w-full max-w-[30rem]">
      <VoiceSession
        budgetMs={budgetMs}
        data={data}
        onBargeIn={handleBargeIn}
        onPauseChange={setPaused}
        onSettingChange={(sectionId, optionId) => {
          if (sectionId === "budget") setBudgetMs(optionId === "b500" ? 500 : 800);
        }}
        paused={paused}
        settings={settings}
        subtitle="账单核对 · 24 kHz"
        title="实时助手"
      />
    </div>
  );
}

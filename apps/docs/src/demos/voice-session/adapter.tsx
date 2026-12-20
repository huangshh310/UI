"use client";

import { VoiceSession } from "@matt-ui/motion";
import { toVoiceSessionData, VOICE_TELEMETRY_PAYLOAD } from "./data";

export default function VoiceSessionAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[30rem]">
      <VoiceSession
        title="Billing Voice"
        subtitle="24 kHz PCM"
        budgetMs={700}
        data={VOICE_TELEMETRY_PAYLOAD}
        adapter={toVoiceSessionData}
        formatLatency={(ms) => `${Math.round(ms)}ms`}
        labels={{
          speaking: "Speaking",
          person: "Caller",
          turnIndex: (i) => `Turn ${i}`,
          turnCount: (n) => `${n} turns`,
          endpoint: "VAD",
          transcribe: "STT",
          model: "LLM",
          voice: "TTS",
          network: "Network",
          endToEnd: (v) => `${v} E2E`,
          underBudget: (v) => `${v} under budget`,
          overBudget: (v) => `${v} over budget`,
          p50: (v) => `P50 ${v}`,
          pause: "Pause",
          resume: "Resume",
          bargeIn: "Barge in",
        }}
        onPauseChange={() => {}}
        onBargeIn={() => {}}
      />
    </div>
  );
}

"use client";

import { VoiceSession, type VoiceTurn } from "@matt-ui/motion";

const TURNS: readonly VoiceTurn[] = [
  { id: "c1", speaker: "person", text: "帮我把明天上午十点的设计评审推迟一小时。" },
  {
    id: "c2",
    speaker: "agent",
    text: "已将会议改至明天 11:00 并同步通知了 4 位参会人。",
    responseMs: 920,
    latency: { endpoint: 140, transcribe: 190, model: 380, voice: 150, network: 60 },
  },
];

export function VoiceSessionClassic() {
  return (
    <div className="mx-auto w-full max-w-[38rem]">
      <VoiceSession
        agent={{ id: "cal-voice", name: "日程语音代理" }}
        budgetMs={750}
        durationLabel="00:52"
        status="listening"
        subtitle="Classic 外观 · 超预算告警示例"
        surface="classic"
        title="语音日程调度"
        turns={TURNS}
      />
    </div>
  );
}

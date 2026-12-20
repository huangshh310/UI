/**
 * VoiceSession 示例数据。正式组件不内置任何语音会话或波形样例，这里的数据只服务于展示站示例。
 */
import type { VoiceLevelSample, VoiceSessionData, VoiceTurn } from "@matt-ui/motion";

export const INITIAL_TURNS: readonly VoiceTurn[] = [
  { id: "t1", speaker: "person", text: "你好，请帮我核对一下本月账单为什么多了一笔海外流量费。" },
  {
    id: "t2",
    speaker: "agent",
    text: "已查到 12 月 14 日东京节点开启了自动跨区容灾，产生了 18 GB 出站流量，我可以为您申请减免或关闭自动切流。",
    responseMs: 625,
    latency: { endpoint: 115, transcribe: 140, model: 220, voice: 110, network: 40 },
  },
];

export function buildWaveLevels(tick: number): VoiceLevelSample[] {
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

export const BASIC_SESSION: VoiceSessionData = {
  agent: { id: "voice-1", name: "实时助手" },
  state: "speaking",
  turns: INITIAL_TURNS,
  levels: buildWaveLevels(0),
  durationMs: 106_000,
};

export const CLASSIC_SESSION: VoiceSessionData = {
  agent: { id: "cal-voice", name: "日程语音代理" },
  state: "listening",
  durationMs: 52_000,
  levels: buildWaveLevels(6),
  turns: [
    { id: "c1", speaker: "person", text: "帮我把明天上午十点的设计评审推迟一小时。" },
    {
      id: "c2",
      speaker: "agent",
      text: "已将会议改至明天 11:00 并同步通知了 4 位参会人。",
      responseMs: 920,
      latency: { endpoint: 140, transcribe: 190, model: 380, voice: 150, network: 60 },
    },
  ],
};

export interface VoiceTelemetryPayload {
  assistant: { uid: string; display: string };
  stage: "connecting" | "listening" | "thinking" | "speaking" | "ended";
  elapsed_ms: number;
  utterances: {
    seq: string;
    from: "caller" | "bot";
    transcript: string;
    ttfa_ms?: number;
    stages?: { vad?: number; stt?: number; llm?: number; tts?: number; rtt?: number };
  }[];
}

export const VOICE_TELEMETRY_PAYLOAD: VoiceTelemetryPayload = {
  assistant: { uid: "support-en", display: "Billing Agent" },
  stage: "speaking",
  elapsed_ms: 84_000,
  utterances: [
    { seq: "u1", from: "caller", transcript: "Can you check why my team seats increased?" },
    {
      seq: "u2",
      from: "bot",
      transcript: "Two contractors joined on Tuesday, bringing active seats to 14.",
      ttfa_ms: 540,
      stages: { vad: 95, stt: 125, llm: 190, tts: 95, rtt: 35 },
    },
  ],
};

export const toVoiceSessionData = (payload: VoiceTelemetryPayload): VoiceSessionData => ({
  agent: { id: payload.assistant.uid, name: payload.assistant.display },
  state: payload.stage,
  durationMs: payload.elapsed_ms,
  levels: buildWaveLevels(4),
  turns: payload.utterances.map((u) => ({
    id: u.seq,
    speaker: u.from === "bot" ? "agent" : "person",
    text: u.transcript,
    responseMs: u.ttfa_ms,
    latency: u.stages
      ? {
          endpoint: u.stages.vad,
          transcribe: u.stages.stt,
          model: u.stages.llm,
          voice: u.stages.tts,
          network: u.stages.rtt,
        }
      : undefined,
  })),
});

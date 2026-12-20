"use client";

import { AiVoiceStage, SegmentedControl, type AiOrbState } from "@matt-ui/motion";
import { useState } from "react";
import { VOICE_CAPTIONS } from "./data";

const STATE_ITEMS: { value: AiOrbState; label: string }[] = [
  { value: "listening", label: "聆听" },
  { value: "thinking", label: "思考" },
  { value: "speaking", label: "回应" },
  { value: "idle", label: "暂停" },
];

const isOrbState = (value: string): value is AiOrbState =>
  STATE_ITEMS.some((item) => item.value === value);

export default function AiVoiceStageBasicDemo() {
  const [state, setState] = useState<AiOrbState>("listening");
  const [message, setMessage] = useState("");
  const caption = VOICE_CAPTIONS[state];

  return (
    <div className="mx-auto grid w-full max-w-xl justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="模拟语音状态"
        value={state}
        onValueChange={(value) => {
          if (isOrbState(value)) setState(value);
        }}
        items={STATE_ITEMS}
      />
      <AiVoiceStage
        state={state}
        onStateChange={setState}
        assistantName="实时语音助手"
        model="Realtime · 24kHz"
        duration="00:42"
        caption={caption.text}
        speaker={caption.speaker}
        onMutedChange={(muted) => setMessage(muted ? "已暂停麦克风采集" : "已恢复麦克风采集")}
        onEndSession={() => setMessage("已断开实时语音通道")}
        onReconnect={() => setMessage("正在重新建立语音通道")}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}

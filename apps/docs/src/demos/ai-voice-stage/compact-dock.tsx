"use client";

/**
 * 示例：AiVoiceStage 紧凑悬浮停靠模式（compact），适配工作台顶栏或边栏常驻语音通话。
 */
import { AiVoiceStage } from "@matt-ui/motion";
import { NOTE_CAPTION } from "./data";

export default function AiVoiceStageCompactDockDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <AiVoiceStage
        variant="compact"
        orbVariant="ring"
        defaultState="listening"
        assistantName="灵感语音笔记"
        model="Realtime Mini"
        duration="01:18"
        speaker="user"
        caption={NOTE_CAPTION}
      />
    </div>
  );
}

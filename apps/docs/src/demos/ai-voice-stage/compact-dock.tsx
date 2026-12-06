"use client";

/**
 * 示例：AiVoiceStage 紧凑悬浮停靠模式（compact），适配工作台顶栏或边栏常驻语音通话。
 */
import { AiVoiceStage } from "@matt-ui/motion";

export default function AiVoiceStageCompactDockDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <AiVoiceStage
        variant="compact"
        orbVariant="ring"
        defaultState="listening"
        assistantName="灵感语音笔记"
        modelLabel="Realtime Mini"
        durationLabel="01:18"
        speaker="user"
        caption="帮我把刚才那三条产品想法按优先级排个序，放到周会纪要里。"
      />
    </div>
  );
}

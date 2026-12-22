"use client";

/**
 * 示例：VoiceNote 对话式语音笔记播放器（38×7 点阵波形拖拽、1×/1.5×/2× 倍速循环与逐词同步逐字稿）。
 */
import { VoiceNote, type VoiceNoteHandle } from "@matt-ui/ui";
import { AudioWaveform, RotateCcw } from "lucide-react";
import { useRef } from "react";
import { REFUND_VOICE_DURATION, REFUND_VOICE_WORDS } from "./voice-note.data";

export default function VoiceNoteDemo() {
  const handleRef = useRef<VoiceNoteHandle | null>(null);

  const replay = () => {
    handleRef.current?.seek(0);
    handleRef.current?.speed(1);
    handleRef.current?.transcript(true);
    handleRef.current?.play();
  };

  return (
    <div className="mx-auto flex w-full max-w-[440px] min-w-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>支持拖拽点阵波形或方向键 ±2s 跳转，逐字稿随语音进度实时着墨。</span>
        <button
          type="button"
          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-card px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={replay}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>重播</span>
        </button>
      </div>

      <div className="flex flex-col gap-3 pt-1">
        <div className="ml-auto w-fit max-w-[280px] rounded-[20px] rounded-br-[6px] bg-foreground px-3.5 py-2.5 text-[13.5px] leading-5 text-background dark:bg-muted dark:text-foreground">
          退款已经原路退回了吗？
        </div>

        <div className="flex items-end gap-2">
          <span
            aria-hidden="true"
            className="mb-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-foreground text-background"
          >
            <AudioWaveform className="h-3.5 w-3.5" />
          </span>
          <VoiceNote
            handleRef={handleRef}
            words={REFUND_VOICE_WORDS}
            duration={REFUND_VOICE_DURATION}
          />
        </div>
      </div>
    </div>
  );
}

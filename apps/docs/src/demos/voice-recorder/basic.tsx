"use client";

/**
 * 示例：VoiceRecorder 三态总览。
 * idle 待录音、recording 录音中（注入模拟电平）、error 错误态变红。
 * 录音状态由 role=status 文本播报，波形装饰性 aria-hidden。
 */
import { VoiceRecorder } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { VOICE_RECORDER_DEMO_DATA } from "./data";
import { useSimulatedLevels } from "./use-simulated-levels";

const Panel = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="flex w-full flex-col gap-2">
    <span className="font-mono text-[10px] tracking-wide text-muted-foreground uppercase">
      {title}
    </span>
    {children}
  </div>
);

const noop = () => {};

export default function VoiceRecorderBasicDemo() {
  const levels = useSimulatedLevels(true);
  // 受控计时演示：elapsedMs 由外部注入，组件只负责格式化呈现
  const [elapsedMs, setElapsedMs] = useState<number>(VOICE_RECORDER_DEMO_DATA.initialElapsedMs);
  useEffect(() => {
    const timer = window.setInterval(() => setElapsedMs((ms) => ms + 1000), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="flex w-full max-w-lg flex-col gap-5 py-2">
      <Panel title="idle · 待录音">
        <VoiceRecorder state="idle" onCancel={noop} onConfirm={noop} />
      </Panel>
      <Panel title="recording · 录音中（注入模拟电平）">
        <VoiceRecorder
          state="recording"
          levels={levels}
          elapsedMs={elapsedMs}
          onCancel={noop}
          onConfirm={noop}
        />
      </Panel>
      <Panel title="error · 麦克风被占用">
        <VoiceRecorder
          state="error"
          error={VOICE_RECORDER_DEMO_DATA.busyErrorMessage}
          onCancel={noop}
          onConfirm={noop}
        />
      </Panel>
    </div>
  );
}

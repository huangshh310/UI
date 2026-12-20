"use client";

/**
 * 示例：完整的录音输入流程。
 * 按住流程走一遍：开始录音（注入模拟电平 + 内部走字计时）→
 * 确认生成语音卡片，或取消丢弃；也可以注入一次错误观察 destructive 变体。
 */
import { VoiceRecorder, type VoiceRecorderState } from "@matt-ui/ui";
import { Mic, Play } from "lucide-react";
import { useState } from "react";
import { VOICE_RECORDER_DEMO_DATA } from "./data";
import { useSimulatedLevels } from "./use-simulated-levels";

const formatSec = (ms: number): string => `${(ms / 1000).toFixed(1)}s`;

/** 输入行 idle 态：假 composer 输入框 + 麦克风触发按钮 */
const IdleComposerRow = ({ onStart }: { onStart: () => void }) => (
  <>
    <div className="flex h-9 min-w-0 flex-1 items-center rounded-full px-3 text-sm text-muted-foreground ring-1 ring-border ring-inset">
      输入消息，或点开始录音…
    </div>
    <button
      type="button"
      aria-label="开始录音"
      onClick={onStart}
      className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Mic aria-hidden="true" className="size-4" />
    </button>
  </>
);

/** 已确认的语音消息卡片列表 */
const ConfirmedClips = ({ clips }: { clips: { durationMs: number; id: number }[] }) => {
  if (clips.length === 0) return null;
  return (
    <div className="flex w-full flex-col gap-1.5">
      {clips.map((clip) => (
        <div
          key={clip.id}
          className="flex items-center gap-2.5 rounded-xl border border-solid border-border bg-card/70 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.03]"
        >
          <span className="inline-flex size-7 items-center justify-center rounded-full bg-primary/12 text-primary">
            <Play aria-hidden="true" className="size-3" />
          </span>
          <span className="text-xs font-medium text-foreground">语音消息 #{clip.id}</span>
          <span className="ml-auto font-mono text-[11px] text-muted-foreground tabular-nums">
            {formatSec(clip.durationMs)}
          </span>
        </div>
      ))}
    </div>
  );
};

/** 模拟 composer 的录音面板：输入行 + 流程提示 + 错误注入开关 */
const RecorderPanel = ({
  state,
  levels,
  log,
  onStart,
  onCancel,
  onConfirm,
  onInjectError,
}: {
  state: VoiceRecorderState;
  levels: number[];
  log: string;
  onStart: () => void;
  onCancel: () => void;
  onConfirm: () => void;
  onInjectError: () => void;
}) => (
  <div className="flex w-full flex-col gap-3 rounded-xl border border-solid border-border bg-card/70 px-4 py-4 dark:border-white/10 dark:bg-white/[0.03]">
    <div className="flex items-center gap-2">
      {state === "idle" ? (
        <IdleComposerRow onStart={onStart} />
      ) : (
        <VoiceRecorder
          state={state}
          levels={levels}
          errorMessage={VOICE_RECORDER_DEMO_DATA.systemErrorMessage}
          onCancel={onCancel}
          onConfirm={onConfirm}
        />
      )}
    </div>
    <div className="flex items-center justify-between gap-3">
      <span className="text-[11px] text-muted-foreground">{log}</span>
      {state === "recording" && (
        <button
          type="button"
          onClick={onInjectError}
          className="shrink-0 cursor-pointer font-mono text-[10px] text-muted-foreground/70 underline decoration-dotted underline-offset-2 outline-none hover:text-destructive focus-visible:text-destructive"
        >
          注入错误
        </button>
      )}
    </div>
  </div>
);

export default function VoiceRecorderInteractiveDemo() {
  const [state, setState] = useState<VoiceRecorderState>("idle");
  const levels = useSimulatedLevels(state === "recording", 4.2);
  const [startedAt, setStartedAt] = useState(0);
  const [confirmed, setConfirmed] = useState<{ durationMs: number; id: number }[]>([]);
  const [log, setLog] = useState("尚未开始");

  const start = () => {
    setState("recording");
    setStartedAt(Date.now());
    setLog("录音中：取消丢弃，确认生成语音消息");
  };
  const cancel = () => {
    setState("idle");
    setLog("已取消：录音被丢弃，回到待录音");
  };
  const confirm = () => {
    setConfirmed((list) => [...list, { durationMs: Date.now() - startedAt, id: list.length + 1 }]);
    setState("idle");
    setLog("已确认：语音消息生成完毕");
  };
  const injectError = () => {
    setState("error");
    setLog("错误注入：组件变红，确认按钮禁用");
  };

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4 py-2">
      <RecorderPanel
        state={state}
        levels={levels}
        log={log}
        onStart={start}
        onCancel={cancel}
        onConfirm={confirm}
        onInjectError={injectError}
      />
      <ConfirmedClips clips={confirmed} />
    </div>
  );
}

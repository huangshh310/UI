"use client";

/**
 * 示例：真实麦克风流驱动波形。
 * getUserMedia 权限请求由使用方（本演示）显式触发——组件自身永不请求麦克风；
 * 拿到流后交给 VoiceRecorder 内部用 AnalyserNode 分析实时电平（useVoiceLevels）。
 * 结束或取消时演示负责停掉全部音轨，组件不持有流的生命周期。
 */
import { VoiceRecorder, type VoiceRecorderState } from "@matt-ui/ui";
import { Mic, MicOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { VOICE_RECORDER_DEMO_DATA } from "./data";

/** 停掉流的全部音轨：流的生命周期由使用方持有 */
const stopStream = (stream: MediaStream | null) => {
  stream?.getTracks().forEach((track) => track.stop());
};

/** 麦克风流生命周期 hook：请求、持有与释放都由使用方负责 */
const useMicrophone = () => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  useEffect(() => {
    streamRef.current = stream;
  }, [stream]);
  // 卸载兜底：页面跳走时释放麦克风
  useEffect(() => () => stopStream(streamRef.current), []);

  const release = useCallback(() => {
    stopStream(streamRef.current);
    setStream(null);
  }, []);

  const request = useCallback(async (): Promise<MediaStream | null> => {
    try {
      return await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
      });
    } catch {
      return null;
    }
  }, []);

  return { stream, setStream, release, request };
};

/** 录音面板：idle 为请求按钮，其余状态为录制条本体 */
const MicPanel = ({
  state,
  stream,
  note,
  onStart,
  onFinish,
}: {
  state: VoiceRecorderState;
  stream: MediaStream | null;
  note: string;
  onStart: () => void;
  onFinish: (message: string) => void;
}) => (
  <div className="flex w-full flex-col gap-3 rounded-xl border border-solid border-border bg-card/70 px-4 py-4 dark:border-white/10 dark:bg-white/[0.03]">
    {state === "idle" ? (
      <button
        type="button"
        onClick={onStart}
        className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors outline-none hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Mic aria-hidden="true" className="size-4" />
        使用麦克风
      </button>
    ) : (
      <VoiceRecorder
        state={state}
        stream={stream}
        errorMessage={VOICE_RECORDER_DEMO_DATA.permissionErrorMessage}
        onCancel={() => onFinish("已取消并释放麦克风")}
        onConfirm={() => onFinish("已确认（演示不落盘）并释放麦克风")}
      />
    )}
    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <MicOff aria-hidden="true" className="size-3" />
      {note}
    </div>
  </div>
);

export default function VoiceRecorderLiveMicDemo() {
  const [state, setState] = useState<VoiceRecorderState>("idle");
  const [note, setNote] = useState<string>(VOICE_RECORDER_DEMO_DATA.idleHint);
  const mic = useMicrophone();

  const start = useCallback(async () => {
    const media = await mic.request();
    if (!media) {
      setState("error");
      setNote("授权被拒绝或设备不可用——观察错误态样式");
      return;
    }
    mic.setStream(media);
    setState("recording");
    setNote("正在录音：波形由你真实的麦克风驱动");
  }, [mic]);

  const finish = useCallback(
    (message: string) => {
      mic.release();
      setState("idle");
      setNote(message);
    },
    [mic],
  );

  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-4 py-2">
      <MicPanel
        state={state}
        stream={mic.stream}
        note={note}
        onStart={() => void start()}
        onFinish={finish}
      />
      <p className="max-w-md text-center text-[11px] leading-relaxed text-muted-foreground">
        职责分工：权限请求与音轨释放由使用方负责；组件只拿现成的流做电平分析，
        分析图不接入扬声器，纯旁听不回放。
      </p>
    </div>
  );
}

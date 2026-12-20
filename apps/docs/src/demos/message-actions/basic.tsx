"use client";

import {
  Message,
  MessageActions,
  MessageContent,
  MessageVersionText,
  type MessageFeedbackDetail,
  type MessageFeedbackVote,
} from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { RELEASE_VERSIONS } from "./data";

function formatEventText(vote: MessageFeedbackVote, detail?: MessageFeedbackDetail): string {
  const ver = (detail?.version ?? 0) + 1;
  if (detail?.reasonLabel) {
    return detail.customText
      ? `版本 ${ver} 反馈：${detail.reasonLabel}（${detail.customText}）`
      : `版本 ${ver} 反馈：${detail.reasonLabel}`;
  }
  if (vote === "up") return `已赞同版本 ${ver}`;
  if (vote === "down") return `已点踩版本 ${ver}`;
  return `已取消版本 ${ver} 评价`;
}

function useSpeakDemo(setLastEvent: (msg: string) => void) {
  const [speaking, setSpeaking] = useState(false);
  const speakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    },
    [],
  );

  // 示例中以定时器模拟语音合成播放结束；真实场景在 TTS 的 onend 中置回 false
  const handleSpeak = (playing: boolean) => {
    if (speakTimerRef.current) clearTimeout(speakTimerRef.current);
    setSpeaking(playing);
    setLastEvent(playing ? "正在朗读当前回复" : "已停止朗读");
    if (playing) speakTimerRef.current = setTimeout(() => setSpeaking(false), 8000);
  };

  return { speaking, handleSpeak };
}

function useRegenerateTimer(
  count: number,
  version: number,
  setCount: (n: number) => void,
  setVersion: (n: number) => void,
  setLastEvent: (msg: string) => void,
) {
  const [regenerating, setRegenerating] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const handleRegenerate = () => {
    if (regenerating) return;
    setRegenerating(true);
    timerRef.current = setTimeout(() => {
      setRegenerating(false);
      if (count < RELEASE_VERSIONS.length) {
        const nextCount = count + 1;
        setCount(nextCount);
        setVersion(nextCount - 1);
        setLastEvent(`已生成版本 ${nextCount} / ${nextCount}`);
        return;
      }
      const next = (version + 1) % count;
      setVersion(next);
      setLastEvent(`已切换至版本 ${next + 1} / ${count}`);
    }, 360);
  };

  const handleReset = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setRegenerating(false);
    setCount(1);
    setVersion(0);
    setLastEvent("已重置为初始回复");
  };

  return { regenerating, handleRegenerate, handleReset };
}

function useBasicDemoState() {
  const [count, setCount] = useState(1);
  const [version, setVersion] = useState(0);
  const [lastEvent, setLastEvent] = useState("悬停在回复区域或聚焦按钮以交互");
  const { speaking, handleSpeak } = useSpeakDemo(setLastEvent);
  const { regenerating, handleRegenerate, handleReset } = useRegenerateTimer(
    count,
    version,
    setCount,
    setVersion,
    setLastEvent,
  );
  const visibleVersions = RELEASE_VERSIONS.slice(0, count);
  const currentText = visibleVersions[version] ?? RELEASE_VERSIONS[0];

  return {
    visibleVersions,
    currentText,
    version,
    setVersion,
    regenerating,
    lastEvent,
    setLastEvent,
    handleRegenerate,
    handleReset,
    speaking,
    handleSpeak,
  };
}

export default function MessageActionsBasic() {
  const demo = useBasicDemoState();

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5 py-2">
      <Message from="user">
        <MessageContent>简短总结一下 2.4 版本的核心更新，控制在一小段内。</MessageContent>
      </Message>

      <div data-ui-message="" className="flex flex-col gap-2">
        <MessageVersionText text={demo.currentText} versionKey={demo.version} />
        <MessageActions
          versions={demo.visibleVersions}
          version={demo.version}
          regenerating={demo.regenerating}
          onVersionChange={(next) => {
            demo.setVersion(next);
            demo.setLastEvent(`正在查看版本 ${next + 1} / ${demo.visibleVersions.length}`);
          }}
          onCopy={() => demo.setLastEvent(`已复制版本 ${demo.version + 1} 内容`)}
          onRegenerate={demo.handleRegenerate}
          onFeedback={(vote, detail) => demo.setLastEvent(formatEventText(vote, detail))}
          speaking={demo.speaking}
          onSpeak={demo.handleSpeak}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
        <span>{demo.lastEvent}</span>
        <button
          type="button"
          onClick={demo.handleReset}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw aria-hidden="true" className="size-3" />
          <span>重置演示</span>
        </button>
      </div>
    </div>
  );
}

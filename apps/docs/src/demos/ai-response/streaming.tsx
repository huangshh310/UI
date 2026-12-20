"use client";

import { AiResponse } from "@matt-ui/motion";
import type { DataStatus } from "@matt-ui/ui";
import { useEffect, useState } from "react";
import { STREAMING_FULL_TEXT } from "./data";

function useStreamingReplay() {
  const [status, setStatus] = useState<DataStatus>("success");
  const [streaming, setStreaming] = useState(true);
  const [length, setLength] = useState(24);

  useEffect(() => {
    if (status !== "success" || !streaming) return;
    const id = window.setInterval(() => {
      setLength((n) => {
        if (n >= STREAMING_FULL_TEXT.length) {
          setStreaming(false);
          return STREAMING_FULL_TEXT.length;
        }
        return n + 6;
      });
    }, 65);
    return () => window.clearInterval(id);
  }, [status, streaming]);

  const restart = () => {
    setLength(0);
    setStatus("loading");
    setStreaming(true);
    window.setTimeout(() => setStatus("success"), 700);
  };

  const triggerError = () => {
    setStreaming(false);
    setStatus("error");
  };

  return { status, streaming, length, restart, triggerError };
}

export default function AiResponseStreamingDemo() {
  const { status, streaming, length, restart, triggerError } = useStreamingReplay();

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <AiResponse
        variant="glass"
        model="Matt AI · Streaming"
        modelBadge="实时流"
        status={status}
        streaming={streaming}
        data={status === "success" ? { content: STREAMING_FULL_TEXT.slice(0, length) } : undefined}
        error="流式连接中断，请点击重试。"
        onRetry={restart}
        onRegenerate={restart}
      />
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={restart}
          className="h-8 cursor-pointer rounded-lg border border-solid border-border bg-card px-3 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-accent outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset dark:border-white/10"
        >
          重播流式输出
        </button>
        <button
          type="button"
          onClick={triggerError}
          className="h-8 cursor-pointer rounded-lg border border-solid border-border bg-card px-3 font-sans text-xs text-muted-foreground shadow-xs transition-colors hover:bg-accent hover:text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset dark:border-white/10"
        >
          预览错误态
        </button>
      </div>
    </div>
  );
}

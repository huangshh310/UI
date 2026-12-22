"use client";

/**
 * 示例：PromptTray 同心圆角附件托盘、+ 菜单模式与开关、语音备忘录制与深度思考计时。
 */
import { PromptTray, type PromptTrayHandle, type PromptTrayMessage } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  PROMPT_TRAY_INITIAL_FILES,
  PROMPT_TRAY_INITIAL_TEXT,
  PROMPT_TRAY_MODES,
  PROMPT_TRAY_MODELS,
} from "./prompt-tray.data";

function formatSendSummary(msg: PromptTrayMessage): string {
  const flags = [msg.mode && `模式:${msg.mode}`, msg.web && "联网", msg.think && "深度思考"]
    .filter(Boolean)
    .join(" · ");
  return `已发送至 ${msg.model}（附件 ${msg.files.length} 项${flags ? ` · ${flags}` : ""}）`;
}

function useDemoGeneration() {
  const timerRef = useRef<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [summary, setSummary] = useState(
    "支持 / 打开模式菜单、⌘/ 切换模型、⌘U 添加文件，长文本粘贴自动折叠为胶囊。",
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const stop = (nextSummary = "已手动停止本次思考生成。") => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setBusy(false);
    setSummary(nextSummary);
  };

  const send = (msg: PromptTrayMessage) => {
    setSummary(formatSendSummary(msg));
    setBusy(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setBusy(false);
    }, 3600);
  };

  return { busy, summary, stop, send };
}

export default function PromptTrayDemo() {
  const handleRef = useRef<PromptTrayHandle | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const { busy, summary, stop, send } = useDemoGeneration();

  return (
    <div className="mx-auto flex w-full max-w-[680px] min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>{summary}</span>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={() => {
            stop("已恢复初始附件与示例草稿。");
            setResetKey((k) => k + 1);
          }}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>重置演示</span>
        </button>
      </div>
      <PromptTray
        key={resetKey}
        handleRef={handleRef}
        models={PROMPT_TRAY_MODELS}
        defaultModel="sonnet"
        modes={PROMPT_TRAY_MODES}
        defaultFiles={PROMPT_TRAY_INITIAL_FILES}
        defaultValue={PROMPT_TRAY_INITIAL_TEXT}
        busy={busy}
        onSend={send}
        onStop={() => stop()}
      />
    </div>
  );
}

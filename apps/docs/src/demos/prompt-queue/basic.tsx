"use client";

/**
 * 示例：PromptQueue 流式生成期间与 PromptInput 联动的毛玻璃弹簧待发消息队列。
 */
import { PromptQueue, type PromptQueueItem } from "@matt-ui/motion";
import { PromptInput } from "@matt-ui/ui";
import { useState } from "react";
import { INITIAL_QUEUE } from "./data";

export default function PromptQueueBasicDemo() {
  const [queue, setQueue] = useState<PromptQueueItem[]>(INITIAL_QUEUE);
  const [draft, setDraft] = useState("");
  const [paused, setPaused] = useState(false);
  const [statusLog, setStatusLog] = useState(
    "AI 正在流式输出当前回合，新发送的指令将进入上方队列…",
  );

  return (
    <div className="flex w-full max-w-2xl flex-col gap-2">
      <PromptQueue
        data={queue}
        variant="glass"
        paused={paused}
        onPausedChange={setPaused}
        onSendNow={(item) => {
          setQueue((prev) => prev.filter((q) => q.id !== item.id));
          setStatusLog(`已中断当前流并立即插队发送：「${item.content}」`);
        }}
        onEdit={(item) => {
          setQueue((prev) => prev.filter((q) => q.id !== item.id));
          setDraft(item.content);
        }}
        onRemove={(id) => setQueue((prev) => prev.filter((q) => q.id !== id))}
        onClearAll={() => setQueue([])}
      />
      <PromptInput
        variant="elevated"
        status="streaming"
        value={draft}
        onValueChange={setDraft}
        onQueue={(text) => {
          setQueue((prev) => [...prev, { id: `q-${Date.now()}`, content: text }]);
          setDraft("");
        }}
        onStop={() => setStatusLog("已手动停止当前流式回复")}
        placeholder="生成中输入后续想法并按 Enter 加入待发队列…"
      />
      <p className="m-0 px-1 font-mono text-xs text-muted-foreground">{statusLog}</p>
    </div>
  );
}

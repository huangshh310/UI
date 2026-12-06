"use client";

/**
 * 示例：PromptQueue 吸附于流式对话输入栏顶部，支持边看回复边追加排队指令。
 */
import { PromptQueue, type QueuedPromptItem } from "@matt-ui/motion";
import { ArrowUp } from "lucide-react";
import { useState } from "react";

const SEED_QUEUE: QueuedPromptItem[] = [
  {
    id: "q1",
    content: "把刚才的京都日程整理成可导出的 Markdown 表格",
    priority: "high",
    meta: "下一步",
  },
  { id: "q2", content: "顺便补充清水寺到二年坂的雨天备选方案", meta: "2 分钟内" },
];

export default function PromptQueueComposerDockDemo() {
  const [items, setItems] = useState<QueuedPromptItem[]>(SEED_QUEUE);
  const [paused, setPaused] = useState(false);
  const [draft, setDraft] = useState("");

  const pushDraft = () => {
    const clean = draft.trim();
    if (!clean) return;
    setItems((prev) => [...prev, { id: `q-${Date.now()}`, content: clean, meta: "刚加入" }]);
    setDraft("");
  };

  return (
    <div className="flex w-full max-w-xl flex-col gap-2.5">
      <PromptQueue
        variant="glass"
        items={items}
        paused={paused}
        onTogglePause={() => setPaused((v) => !v)}
        onSendNow={(item) => setItems((prev) => prev.filter((x) => x.id !== item.id))}
        onRemove={(id) => setItems((prev) => prev.filter((x) => x.id !== id))}
        onClearAll={() => setItems([])}
      />
      <div className="flex items-center gap-2 rounded-full border border-solid border-border/85 bg-card py-1.5 pr-1.5 pl-4 shadow-xs dark:border-white/12">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && pushDraft()}
          placeholder="回复生成中，继续输入即可加入待发送队列…"
          className="min-w-0 flex-1 border-0 bg-transparent font-sans text-xs text-foreground outline-none placeholder:text-muted-foreground"
        />
        <button
          type="button"
          onClick={pushDraft}
          aria-label="加入待发队列"
          className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-foreground text-background transition-opacity hover:opacity-90"
        >
          <ArrowUp aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </div>
  );
}

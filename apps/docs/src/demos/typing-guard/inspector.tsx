"use client";

/**
 * 示例：TypingGuard 状态机可视化——实时展示 isTypingActive 与 heldIds。
 * 用脚本批量注入三个请求，观察输入期间它们被逐条扣住、停笔后一次性释放。
 */
import { useTypingGuard } from "@matt-ui/ui";
import { useState } from "react";

const BUTTON_CLASS =
  "cursor-pointer rounded-full border border-solid border-border/85 bg-card px-3 py-1 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/70 dark:border-white/12";

const Indicator = ({ active, label }: { active: boolean; label: string }) => (
  <div className="flex items-center justify-between gap-3">
    <span className="font-sans text-[13px] text-muted-foreground">{label}</span>
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-sans text-[11px] font-medium ${
        active
          ? "bg-success/12 text-success"
          : "bg-secondary/70 text-muted-foreground dark:bg-white/6"
      }`}
    >
      <span
        className={`size-1.5 rounded-full ${active ? "bg-success" : "bg-muted-foreground/50"}`}
      />
      {active ? "是" : "否"}
    </span>
  </div>
);

/** 状态读出面板：输入态指示、被扣请求与到达总数 */
const StatePanel = ({
  isTypingActive,
  heldIds,
  total,
}: {
  isTypingActive: boolean;
  heldIds: string[];
  total: number;
}) => (
  <div className="flex flex-col gap-2.5 rounded-2xl border border-solid border-border/80 bg-card px-4 py-3.5 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] dark:border-white/10">
    <Indicator active={isTypingActive} label="输入态（聚焦且 1.5s 内敲过键）" />
    <div className="flex items-center justify-between gap-3">
      <span className="font-sans text-[13px] text-muted-foreground">被扣住的请求</span>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">
        {heldIds.length > 0 ? heldIds.join("、") : "无"}
      </span>
    </div>
    <div className="flex items-center justify-between gap-3 border-t border-solid border-border/60 pt-2.5 dark:border-white/8">
      <span className="font-sans text-[13px] text-muted-foreground">已到达请求总数</span>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">{total}</span>
    </div>
  </div>
);

export default function TypingGuardInspectorDemo() {
  const [requestIds, setRequestIds] = useState<string[]>([]);
  const [text, setText] = useState("");
  const guard = useTypingGuard({ requestIds });

  const pushBatch = () =>
    setRequestIds((prev) => [
      ...prev,
      `req-${prev.length + 1}`,
      `req-${prev.length + 2}`,
      `req-${prev.length + 3}`,
    ]);

  return (
    <div className="flex w-full max-w-xl flex-col gap-3.5">
      <StatePanel
        isTypingActive={guard.isTypingActive}
        heldIds={guard.heldIds}
        total={requestIds.length}
      />
      <div className="flex items-center gap-2">
        <input
          {...guard.bind}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="先聚焦输入，再注入请求…"
          aria-label="消息输入框"
          className="h-9 min-w-0 flex-1 rounded-xl border border-solid border-border/85 bg-card px-3 font-sans text-[13px] text-foreground outline-none placeholder:text-muted-foreground/60 focus-visible:ring-2 focus-visible:ring-ring dark:border-white/12"
        />
        <button type="button" onClick={pushBatch} className={BUTTON_CLASS}>
          注入 3 条请求
        </button>
        <button type="button" onClick={() => setRequestIds([])} className={BUTTON_CLASS}>
          清空
        </button>
      </div>
    </div>
  );
}

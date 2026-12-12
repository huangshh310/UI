"use client";

/**
 * 示例：WorkTicker 的基本用法——手动连续推送状态观察滚动轮换。
 * 「突发推送」一次注入三条状态，演示中间帧被合并跳过、直接滚到最新。
 */
import { WorkTicker, WorkTickerElapsed } from "@matt-ui/ui";
import { CircleCheck, FileSearch, PencilLine, TerminalSquare, Wrench } from "lucide-react";
import { useState } from "react";

const SCRIPT = [
  { id: "read", label: "读取 src/components/button.tsx…", live: true, icon: FileSearch },
  { id: "edit", label: "编辑 button.variants.ts", live: true, icon: PencilLine },
  { id: "test", label: "运行 pnpm test", live: true, icon: TerminalSquare },
  { id: "fix", label: "修复 2 个类型错误", live: true, icon: Wrench },
  { id: "done", label: "全部检查通过", live: false, icon: CircleCheck },
] as const;

const BUTTON_CLASS =
  "cursor-pointer rounded-full border border-solid border-border/85 bg-card px-3 py-1 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/70 dark:border-white/12";

export default function WorkTickerBasicDemo() {
  const [cursor, setCursor] = useState(0);
  const [startedAt] = useState(() => Date.now());

  const push = (count: number) => setCursor((prev) => Math.min(prev + count, SCRIPT.length - 1));
  // cursor 已用 Math.min 夹取在数组范围内，索引必然命中
  const item = SCRIPT[Math.min(cursor, SCRIPT.length - 1)]!;

  return (
    <div className="flex w-full max-w-xl flex-col gap-3.5">
      <div className="flex items-center gap-3 rounded-2xl border border-solid border-border/80 bg-card px-4 py-3 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] dark:border-white/10">
        <div className="min-w-0 flex-1">
          <WorkTicker item={item} />
        </div>
        <WorkTickerElapsed since={startedAt} className="shrink-0" />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => push(1)} className={BUTTON_CLASS}>
          推送下一条状态
        </button>
        <button type="button" onClick={() => push(3)} className={BUTTON_CLASS}>
          突发推送三条
        </button>
        <button type="button" onClick={() => setCursor(0)} className={BUTTON_CLASS}>
          重置
        </button>
      </div>
    </div>
  );
}

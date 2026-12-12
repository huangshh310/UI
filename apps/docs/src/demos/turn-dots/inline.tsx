"use client";

/**
 * 示例：TurnDots 在会话工具流水账中的行内用法 ——
 * 尺寸与文字基线对齐，点阵本身即状态动词的前缀图标。
 */
import { TurnDots, type TurnDotsPhase } from "@matt-ui/ui";

const TRAIL: { phase: TurnDotsPhase; text: string; time: string }[] = [
  { phase: "thinking", text: "分析重构请求的上下文", time: "2.1s" },
  { phase: "read", text: "读取 packages/ui/src/index.ts", time: "0.8s" },
  { phase: "search", text: "在 42 个文件中检索 TurnDots 引用", time: "1.4s" },
  { phase: "write", text: "编辑 turn-dots.variants.ts", time: "1.9s" },
  { phase: "execute", text: "pnpm vitest run turn-dots", time: "3.2s" },
  { phase: "compacting", text: "压缩早期对话历史", time: "1.1s" },
];

export default function TurnDotsInlineDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-1 rounded-xl border border-solid border-border bg-card/80 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
      <div className="flex items-center gap-2 border-b border-solid border-border pb-2 dark:border-white/8">
        <TurnDots phase="thinking" size={14} />
        <span className="font-sans text-xs font-medium text-foreground">matt 正在处理你的请求</span>
        <span className="ml-auto font-mono text-[10px] text-muted-foreground tabular-nums">
          10.5s
        </span>
      </div>
      {TRAIL.map((item) => (
        <div key={item.text} className="flex items-center gap-2.5 py-1.5">
          <TurnDots phase={item.phase} size={11} />
          <span className="min-w-0 flex-1 truncate font-sans text-xs text-muted-foreground">
            {item.text}
          </span>
          <span className="font-mono text-[10px] text-muted-foreground/70 tabular-nums">
            {item.time}
          </span>
        </div>
      ))}
    </div>
  );
}

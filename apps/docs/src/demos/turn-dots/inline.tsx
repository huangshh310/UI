"use client";

/**
 * 示例：TurnDots 在会话工具流水账中的行内用法 ——
 * 尺寸与文字基线对齐，点阵本身即状态动词的前缀图标。
 */
import { TurnDots } from "@matt-ui/ui";
import { TURN_DOTS_TRAIL_DEMO } from "./data";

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
      {TURN_DOTS_TRAIL_DEMO.map((item) => (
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

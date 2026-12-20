"use client";

/**
 * 示例：EffortGlyph 交互切换。
 * 模拟输入栏的推理档位选择器：点击档位段切换竖条填充，
 * fast 开关切换为闪电图标，level=ultra 时闪电带浅色重影。
 */
import { EffortGlyph } from "@matt-ui/ui";
import { useState } from "react";

const LEVELS = ["off", "low", "medium", "high", "ultra"] as const;

const EffortGlyphInteractive = () => {
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("medium");
  const [fast, setFast] = useState(false);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-5">
      {/* 模拟输入栏：档位图标紧跟当前档位名 */}
      <div className="flex w-full items-center gap-2 rounded-xl border border-solid border-border bg-card px-3 py-2.5 dark:border-white/10">
        <EffortGlyph level={level} fast={fast} tone="signal" />
        <span className="text-sm text-foreground">
          {fast ? (level === "ultra" ? "超快模式" : "快速模式") : `推理强度 ${level}`}
        </span>
        <span className="ml-auto text-xs text-muted-foreground">输入消息，按 Enter 发送</span>
      </div>

      {/* 控制区：档位分段器 + fast 开关 */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <div className="inline-flex items-center gap-0.5 rounded-full border border-solid border-border bg-muted/65 p-1 dark:border-white/10 dark:bg-white/[0.04]">
          {LEVELS.map((item) => {
            const active = item === level;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setLevel(item)}
                className={`cursor-pointer rounded-full border border-solid px-3 py-1 font-sans text-xs font-medium transition-colors outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset ${
                  active
                    ? "border-border bg-card text-foreground shadow-xs dark:border-white/12 dark:bg-card"
                    : "border-transparent bg-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          aria-pressed={fast}
          onClick={() => setFast((value) => !value)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border bg-card px-3 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset dark:border-white/12"
        >
          fast {fast ? "开" : "关"}
        </button>
      </div>
    </div>
  );
};

export default EffortGlyphInteractive;

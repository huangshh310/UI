"use client";

/**
 * 示例：Keycap 教学序列。
 * 按下高亮的那颗键推进序列：当前键受控压下、后续键以 pending 半透明待命，
 * 逐步引导用户完成组合快捷键的肌肉记忆。
 */
import { Keycap } from "@matt-ui/ui";
import { useState } from "react";

const SEQUENCE = ["⌘", "⇧", "P"] as const;

const KeycapTeaching = () => {
  const [step, setStep] = useState(0);
  const done = step >= SEQUENCE.length;

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex items-end justify-center gap-3">
        {SEQUENCE.map((key, index) => (
          <Keycap
            key={key}
            interactive
            pressed={index === step}
            pending={index > step}
            aria-label={`按下 ${key} 键`}
            onClick={() => {
              if (index === step) setStep((value) => value + 1);
            }}
          >
            {key}
          </Keycap>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm text-muted-foreground">
          {done ? "完成！命令面板已打开" : `按下第 ${step + 1} 颗高亮键`}
        </span>
        {done && (
          <button
            type="button"
            onClick={() => setStep(0)}
            className="cursor-pointer rounded-full border border-solid border-border bg-card px-3 py-1 text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset dark:border-white/12"
          >
            再来一遍
          </button>
        )}
      </div>
    </div>
  );
};

export default KeycapTeaching;

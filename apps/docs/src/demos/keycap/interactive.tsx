"use client";

/**
 * 示例：Keycap 可按压交互。
 * interactive 键帽渲染为语义 button：鼠标或键盘（聚焦后空格/回车）都能按下，
 * 按压快进 3px、松开以过冲缓动回弹。
 */
import { Keycap } from "@matt-ui/ui";
import { useState } from "react";

const KEYS = ["⌘", "⇧", "⌥", "K", "P", "⏎"] as const;

const KeycapInteractive = () => {
  const [lastKey, setLastKey] = useState<string | null>(null);
  const [pressCount, setPressCount] = useState(0);

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="flex flex-wrap items-end justify-center gap-3">
        {KEYS.map((key) => (
          <Keycap
            key={key}
            interactive
            aria-label={`按下 ${key} 键`}
            onClick={() => {
              setLastKey(key);
              setPressCount((count) => count + 1);
            }}
          >
            {key}
          </Keycap>
        ))}
      </div>
      <span className="text-sm text-muted-foreground">
        {lastKey === null ? "点击或用键盘按下任意键帽" : `按下了 ${lastKey} · 共 ${pressCount} 次`}
      </span>
    </div>
  );
};

export default KeycapInteractive;

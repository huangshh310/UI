"use client";

import { EmojiField } from "@matt-ui/ui";
import { useState } from "react";
import { DEMO_EMOJI_GROUPS } from "./data";

export default function EmojiFieldStandaloneDemo() {
  const [recent, setRecent] = useState<string[]>(["🚀", "🔥", "✨"]);

  return (
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/75 bg-card px-3.5 py-2 text-xs">
        <span className="text-muted-foreground">
          独立选区模式（关闭内置输入框，回传给外部状态）
        </span>
        <div className="flex items-center gap-1.5">
          {recent.map((char, idx) => (
            <span
              key={`${char}-${idx}`}
              className="inline-flex size-7 items-center justify-center rounded-full bg-muted text-sm"
            >
              {char}
            </span>
          ))}
        </div>
      </div>

      <EmojiField
        groups={DEMO_EMOJI_GROUPS}
        initialGroupId="arrows"
        initialGlyphId="right"
        showComposer={false}
        fieldHeight={280}
        onPick={(char) =>
          setRecent((prev) => [char, ...prev.filter((x) => x !== char)].slice(0, 6))
        }
      />
    </div>
  );
}

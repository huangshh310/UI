"use client";

import { EmojiField, type EmojiFieldHandle } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useRef, useState } from "react";
import { DEMO_EMOJI_GROUPS } from "./data";

export default function EmojiFieldBasicDemo() {
  const handleRef = useRef<EmojiFieldHandle | null>(null);
  const [sentMessages, setSentMessages] = useState<string[]>([]);

  const handleReset = () => {
    handleRef.current?.reset();
    setSentMessages([]);
  };

  return (
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          拖拽或轻甩球面自由漫游，居中表情高亮放大；点击任意表情将沿弧线飞入底部消息输入框。
        </span>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border/80 bg-card px-2.5 py-1 font-sans text-xs font-medium text-foreground transition-colors hover:bg-accent outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          重置演示
        </button>
      </div>

      <EmojiField
        handleRef={handleRef}
        groups={DEMO_EMOJI_GROUPS}
        initialGroupId="smileys"
        initialGlyphId="hot"
        defaultDraft="Ship it "
        onSend={(text) => setSentMessages((prev) => [text, ...prev].slice(0, 3))}
      />

      {sentMessages.length > 0 && (
        <div
          aria-live="polite"
          className="flex flex-wrap items-center gap-2 rounded-xl border border-border/75 bg-muted/50 px-3.5 py-2 text-xs text-muted-foreground"
        >
          <span className="font-mono text-[10.5px] uppercase tracking-[0.06em]">已发送</span>
          {sentMessages.map((msg, idx) => (
            <span
              key={`${msg}-${idx}`}
              className="rounded-full bg-card px-2.5 py-0.5 font-sans text-foreground shadow-2xs"
            >
              {msg}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

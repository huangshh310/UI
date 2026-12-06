"use client";

/**
 * 示例：AudioWaves 嵌入 C 端语音口述栏，实时切换中英文听写与波形形态。
 */
import { AudioWaves } from "@matt-ui/motion";
import { useState } from "react";

export default function AudioWavesDictationBarDemo() {
  const [locale, setLocale] = useState<"中文 · 普通话" | "English · US">("中文 · 普通话");

  return (
    <div className="flex w-full max-w-xl flex-col gap-3">
      <AudioWaves
        defaultActive
        variant="bars"
        tone="signal"
        locale={locale}
        durationLabel="00:26"
        transcript="帮我把下周二上午的客户回访改到周四下午两点，并顺便给参会同事发一封简短提醒。"
        className="w-full"
      />
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            setLocale((prev) => (prev === "中文 · 普通话" ? "English · US" : "中文 · 普通话"))
          }
          className="cursor-pointer rounded-full border border-solid border-border/85 bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary/70 dark:border-white/12"
        >
          切换识别语言：{locale}
        </button>
      </div>
    </div>
  );
}

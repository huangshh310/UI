"use client";

/**
 * 示例：DitherLoader 的色调与尺寸阶梯。
 * 三档色调（muted/foreground/signal）与四档尺寸并排：
 * Bayer 抖动的碎裂尾部在不同密度下都保持可读。
 */
import { DitherLoader } from "@matt-ui/ui";

const TONES = [
  { tone: "muted", label: "muted" },
  { tone: "foreground", label: "foreground" },
  { tone: "signal", label: "signal" },
] as const;

const SIZES = [16, 20, 28, 40] as const;

export default function DitherLoaderBasicDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5">
      <div className="flex w-full items-center justify-center gap-8 rounded-2xl border border-solid border-border/80 bg-card px-6 py-5 dark:border-white/10">
        {TONES.map(({ tone, label }) => (
          <span key={tone} className="flex flex-col items-center gap-2">
            <DitherLoader tone={tone} size={32} />
            <span className="font-mono text-[11px] text-muted-foreground">{label}</span>
          </span>
        ))}
      </div>
      <div className="flex items-end gap-5 rounded-2xl border border-solid border-border/80 bg-card px-5 py-3.5 dark:border-white/10">
        {SIZES.map((size) => (
          <span key={size} className="flex flex-col items-center gap-1.5">
            <DitherLoader size={size} />
            <span className="font-mono text-[10px] text-muted-foreground">{size}px</span>
          </span>
        ))}
      </div>
    </div>
  );
}

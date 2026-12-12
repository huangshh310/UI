"use client";

/**
 * 示例：PixelMascot 的情绪谱与尺寸阶梯。
 * 四种情绪并排对照：idle 缓慢浮动眨眼、working 急促跳步咀嚼、
 * happy/error 定格表情；三档尺寸验证挤出边与受光边的立体感。
 */
import { PixelMascot } from "@matt-ui/ui";

const MOODS = [
  { mood: "idle", label: "idle 空闲" },
  { mood: "working", label: "working 工作中" },
  { mood: "happy", label: "happy 开心" },
  { mood: "error", label: "error 出错" },
] as const;

const SIZES = [20, 32, 48] as const;

export default function PixelMascotBasicDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-5">
      <div className="grid w-full grid-cols-4 gap-2">
        {MOODS.map(({ mood, label }) => (
          <div
            key={mood}
            className="flex flex-col items-center gap-2 rounded-2xl border border-solid border-border/80 bg-card px-2 py-4 dark:border-white/10"
          >
            <PixelMascot mood={mood} size={40} />
            <span className="text-center font-mono text-[11px] text-muted-foreground">{label}</span>
          </div>
        ))}
      </div>
      <div className="flex items-end gap-5 rounded-2xl border border-solid border-border/80 bg-card px-5 py-3.5 dark:border-white/10">
        {SIZES.map((size) => (
          <span key={size} className="flex flex-col items-center gap-1.5">
            <PixelMascot mood="idle" size={size} />
            <span className="font-mono text-[10px] text-muted-foreground">{size}px</span>
          </span>
        ))}
      </div>
    </div>
  );
}

import { cn } from "@matt-ui/utils";
import type { MemoryModel } from "./feedback-memory.model.js";

export function PixelMark({ seed, learning = false }: { seed: string; learning?: boolean }) {
  let hash = 7;
  for (let i = 0; i < seed.length; i++) hash = (Math.imul(hash, 31) + seed.charCodeAt(i)) | 0;
  hash ^= hash >>> 16;
  return (
    <span aria-hidden className="grid size-full grid-cols-3 grid-rows-3 gap-[12%]">
      {Array.from({ length: 9 }, (_, i) => {
        const on = i === 0 || i === 8 || (hash & (1 << i)) !== 0;
        return (
          <span
            key={i}
            className={cn(
              "bg-current",
              !on && "opacity-15",
              learning &&
                "motion-safe:animate-[memory-scan_calc(var(--ui-duration-slow)*3)_ease-in-out_infinite]",
            )}
            style={
              learning ? { animationDelay: `calc(var(--ui-duration-instant) * ${i})` } : undefined
            }
          />
        );
      })}
    </span>
  );
}

export function MemoryLinks({ notes, rows }: Pick<MemoryModel, "notes" | "rows">) {
  if (!notes.length || !rows.length) return null;
  // 卡片高 60、间距 8。两列按各自总高度居中，起点取卡片中线。
  const count = Math.max(notes.length, rows.length);
  const center = (length: number, index: number) => (count - length) * 34 + 30 + index * 68;
  return (
    <svg
      aria-hidden
      data-slot="feedback-memory-links"
      className="pointer-events-none col-start-2 row-start-2 hidden h-full w-full overflow-visible @min-[560px]/memory:block"
      viewBox={`0 0 92 ${count * 68 - 8}`}
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeOpacity={0.65}
    >
      {notes.map(({ item, row }, index) => {
        if (!row) return null;
        const y = center(notes.length, index),
          target = center(rows.length, row.index);
        return (
          <path
            key={`${item.id}:${row.rule.id}`}
            className={cn(
              row.tone,
              "motion-safe:animate-[memory-draw_var(--ui-duration-slow)_var(--ui-ease-standard)]",
            )}
            style={{ color: row.rule.color }}
            pathLength={1}
            strokeDasharray="1 1"
            d={`M0 ${y} C46 ${y} 46 ${target} 92 ${target}`}
          />
        );
      })}
    </svg>
  );
}

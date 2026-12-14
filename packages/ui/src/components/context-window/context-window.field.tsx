import { useEffect, useRef, type CSSProperties } from "react";
import { cn } from "@matt-ui/utils";
import { windowPalette } from "./context-window.variants.js";

export function windowTokens(value: number) {
  if (value < 1000) return String(Math.round(value));
  const unit = value >= 1_000_000 ? 1_000_000 : 1000;
  return `${Number((value / unit).toFixed(1))}${unit === 1000 ? "K" : "M"}`;
}

export function WindowReading({ value }: { value: number }) {
  const node = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);
  useEffect(() => {
    const target = node.current!;
    const start = previous.current;
    if (
      start === value ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      !window.requestAnimationFrame
    ) {
      target.textContent = windowTokens(value);
      previous.current = value;
      return;
    }
    const duration = parseFloat(getComputedStyle(target).getPropertyValue("--ui-duration-slow"));
    if (!duration) {
      previous.current = value;
      return;
    }
    const begin = performance.now();
    let frame: number;
    const tick = (now: number) => {
      const t = Math.min(1, (now - begin) / duration);
      previous.current = value + (start - value) * (1 - t) ** 3;
      target.textContent = windowTokens(previous.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    tick(begin);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <span ref={node} className="text-[24px] font-medium leading-8 tracking-tight">
      {windowTokens(value)}
    </span>
  );
}

interface FieldProps {
  rows: { id: string; tokens: number; color?: string }[];
  limit: number;
  cells: number;
  columns: number;
  hovered?: string;
  pending?: string;
}
export function WindowField({ rows, limit, cells, columns, hovered, pending }: FieldProps) {
  // 按累计边界取整，避免每一类的舍入误差挤占尾部空格。
  const count = Math.max(1, Math.floor(cells));
  const width = Math.max(1, Math.floor(columns));
  const styles = rows.map((row) => (row.color ? { color: row.color } : undefined));
  const ends: number[] = [];
  let sum = 0;
  for (const row of rows) {
    sum += row.tokens;
    ends.push(Math.round((sum * count) / limit));
  }
  return (
    <div
      aria-hidden="true"
      className="mt-2.5 grid gap-[2px] [grid-template-columns:repeat(var(--cols),minmax(0,1fr))] @max-[310px]:[grid-template-columns:repeat(var(--narrow),minmax(0,1fr))]"
      style={{ "--cols": width, "--narrow": Math.min(27, width) } as CSSProperties}
    >
      {Array.from({ length: count }, (_, i) => {
        const index = ends.findIndex((end) => end > i);
        const row = rows[index];
        const active = row && row.id === pending;
        return (
          <span
            key={i}
            className={cn(
              "aspect-square rounded-[2px] transition-[color,opacity] duration-(--ui-duration-normal) motion-reduce:transition-none",
              row ? ["bg-current", windowPalette[index % windowPalette.length]] : "bg-foreground/6",
              hovered && hovered !== row?.id && "opacity-25",
              active &&
                "motion-safe:animate-[matt-window-cell_calc(var(--ui-duration-slow)*2)_ease-in-out_infinite]",
            )}
            style={
              active
                ? {
                    color: row.color,
                    animationDelay: `calc(var(--ui-duration-fast) * ${i % width} / 5)`,
                  }
                : styles[index]
            }
          />
        );
      })}
    </div>
  );
}

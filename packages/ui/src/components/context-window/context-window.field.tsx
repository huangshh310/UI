import { cn } from "@matt-ui/utils";
import { useEffect, useRef, type CSSProperties } from "react";
import { windowPalette } from "./context-window.variants.js";

export function windowTokens(value: number) {
  if (value < 1000) return String(Math.round(value));
  const unit = value >= 1_000_000 ? 1_000_000 : 1000;
  return `${Number((value / unit).toFixed(1))}${unit === 1000 ? "K" : "M"}`;
}

export function resolvePaletteSwatch(
  color: string | undefined,
  index: number,
  palette: readonly string[],
): { className?: string; style?: CSSProperties } {
  if (color) return { style: { color } };
  const entry = palette[index % palette.length];
  if (!entry) return {};
  return entry.startsWith("text-") ? { className: entry } : { style: { color: entry } };
}

export function WindowReading({
  value,
  format,
}: {
  value: number;
  format: (tokens: number) => string;
}) {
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
      target.textContent = format(value);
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
      target.textContent = format(previous.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    tick(begin);
    return () => cancelAnimationFrame(frame);
  }, [value, format]);

  return (
    <span ref={node} className="text-[24px] leading-8 font-medium tracking-tight">
      {format(value)}
    </span>
  );
}

interface FieldProps {
  rows: { id: string; tokens: number; color?: string }[];
  limit: number;
  cells: number;
  columns: number;
  palette?: readonly string[];
  hovered?: string;
  pending?: string;
}

interface FieldCellProps {
  index: number;
  width: number;
  rowId?: string;
  swatch?: { className?: string; style?: CSSProperties };
  hovered?: string;
  pending?: string;
}

const FieldCell = ({ index, width, rowId, swatch, hovered, pending }: FieldCellProps) => {
  const active = Boolean(rowId && rowId === pending);
  const style: CSSProperties | undefined = active
    ? { ...swatch?.style, animationDelay: `calc(var(--ui-duration-fast) * ${index % width} / 5)` }
    : swatch?.style;
  return (
    <span
      className={cn(
        "aspect-square rounded-[2px] transition-[color,opacity] duration-(--ui-duration-normal) motion-reduce:transition-none",
        rowId ? ["bg-current", swatch?.className] : "bg-foreground/6",
        hovered && hovered !== rowId && "opacity-25",
        active &&
          "motion-safe:animate-[matt-window-cell_calc(var(--ui-duration-slow)*2)_ease-in-out_infinite]",
      )}
      style={style}
    />
  );
};

export function WindowField({
  rows,
  limit,
  cells,
  columns,
  palette = windowPalette,
  hovered,
  pending,
}: FieldProps) {
  // 按累计边界取整，避免每一类的舍入误差挤占尾部空格。
  const count = Math.max(1, Math.floor(cells));
  const width = Math.max(1, Math.floor(columns));
  const swatches = rows.map((row, index) => resolvePaletteSwatch(row.color, index, palette));
  const ends: number[] = [];
  let sum = 0;
  for (const row of rows) {
    sum += row.tokens;
    ends.push(Math.round((sum * count) / limit));
  }

  return (
    <div
      data-slot="context-window-field"
      aria-hidden="true"
      className="mt-2.5 grid gap-[2px] [grid-template-columns:repeat(var(--cols),minmax(0,1fr))] @max-[310px]:[grid-template-columns:repeat(var(--narrow),minmax(0,1fr))]"
      style={{ "--cols": width, "--narrow": Math.min(27, width) } as CSSProperties}
    >
      {Array.from({ length: count }, (_, i) => {
        const idx = ends.findIndex((end) => end > i);
        const row = rows[idx];
        return (
          <FieldCell
            key={i}
            index={i}
            width={width}
            rowId={row?.id}
            swatch={idx >= 0 ? swatches[idx] : undefined}
            hovered={hovered}
            pending={pending}
          />
        );
      })}
    </div>
  );
}

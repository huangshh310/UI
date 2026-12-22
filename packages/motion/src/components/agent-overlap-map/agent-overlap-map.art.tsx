const PIXEL_CELLS = [
  [0, 0],
  [5, 0],
  [10, 0],
  [0, 5],
  [5, 5],
  [10, 5],
  [0, 10],
  [5, 10],
  [10, 10],
] as const;

function hashBits(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function OverlapPixelMark({
  seed,
  hue,
  muted,
}: {
  seed: string;
  hue?: number;
  muted?: boolean;
}) {
  const bits = hashBits(seed);
  const color =
    muted || hue === undefined
      ? "var(--ui-muted-foreground)"
      : `oklch(from var(--ui-palette-blue, var(--ui-info)) l c ${hue})`;
  return (
    <svg viewBox="0 0 14 14" className="size-3.5 shrink-0" aria-hidden="true" focusable="false">
      {PIXEL_CELLS.map(([x, y], index) => {
        const col = index % 3;
        const mirrorCol = col === 2 ? 0 : col;
        const bit = (bits >> (Math.floor(index / 3) * 2 + mirrorCol)) & 1;
        const on = index === 4 || bit === 1;
        return (
          <rect
            key={`${x}-${y}`}
            x={x}
            y={y}
            width="3.2"
            height="3.2"
            rx="0.7"
            fill={color}
            opacity={on ? (muted ? 0.72 : 1) : 0.16}
          />
        );
      })}
    </svg>
  );
}

import { useId } from "react";
import type { DepthPoint } from "./agent-queue.model.js";
import type { AgentQueueLabels, QueueRateLimit } from "./agent-queue.types.js";
import { queueStyles } from "./agent-queue.variants.js";

const W = 620;
const H = 104;
const PAD_L = 26;
const PAD_R = 8;
const PAD_T = 8;
const PAD_B = 10;

function buildPaths(series: readonly DepthPoint[], maxY: number) {
  const usableW = W - PAD_L - PAD_R;
  const usableH = H - PAD_T - PAD_B;
  const pts = series.map((pt, idx) => {
    const x = PAD_L + (idx / Math.max(1, series.length - 1)) * usableW;
    const y = PAD_T + usableH - (pt.depth / maxY) * usableH;
    return [x, y] as const;
  });
  const line = pts
    .map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(" ");
  const last = pts[pts.length - 1] ?? [PAD_L, H - PAD_B];
  const area = `${line} L${last[0].toFixed(1)} ${H - PAD_B} L${PAD_L} ${H - PAD_B} Z`;
  return { line, area, last };
}

function buildRateBands(
  rateLimits: readonly QueueRateLimit[] | undefined,
  start: number,
  windowMs: number,
) {
  if (!rateLimits || rateLimits.length === 0) return [];
  const usableW = W - PAD_L - PAD_R;
  const bands: { key: string; x: number; width: number }[] = [];
  for (const r of rateLimits) {
    const from = Math.max(start, r.from);
    const until = Math.min(start + windowMs, r.until);
    if (until <= from) continue;
    bands.push({
      key: `${r.from}-${r.until}`,
      x: PAD_L + ((from - start) / windowMs) * usableW,
      width: ((until - from) / windowMs) * usableW,
    });
  }
  return bands;
}

function DepthAxes({ maxY, innerH, bpY }: { maxY: number; innerH: number; bpY: number | null }) {
  return (
    <>
      {bpY !== null ? (
        <line
          x1={PAD_L}
          y1={bpY}
          x2={W - PAD_R}
          y2={bpY}
          stroke="var(--ui-muted-foreground)"
          strokeOpacity="0.45"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      ) : null}
      <line
        x1={PAD_L}
        y1={H - PAD_B}
        x2={W - PAD_R}
        y2={H - PAD_B}
        stroke="var(--ui-border)"
        strokeWidth="1"
      />
      <text x="0" y={PAD_T + 4} fontSize="10" fill="var(--ui-muted-foreground)">
        {maxY}
      </text>
      <text x="0" y={PAD_T + innerH / 2 + 4} fontSize="10" fill="var(--ui-muted-foreground)">
        {Math.round(maxY / 2)}
      </text>
      <text x="0" y={H - PAD_B} fontSize="10" fill="var(--ui-muted-foreground)">
        0
      </text>
    </>
  );
}

interface DepthSvgProps {
  gradId: string;
  summary: string;
  maxY: number;
  bands: { key: string; x: number; width: number }[];
  bpY: number | null;
  area: string;
  line: string;
  last: readonly [number, number];
}

function DepthSvg(s: DepthSvgProps) {
  const innerH = H - PAD_T - PAD_B;
  return (
    <svg
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
      role="img"
      aria-label={s.summary}
      viewBox={`0 0 ${W} ${H}`}
      className="block h-auto w-full overflow-visible"
    >
      <defs>
        <linearGradient id={s.gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--q-violet)" stopOpacity="0.22" />
          <stop offset="100%" stopColor="var(--q-violet)" stopOpacity="0.01" />
        </linearGradient>
      </defs>
      {s.bands.map((b) => (
        <rect
          key={b.key}
          x={b.x}
          y={PAD_T}
          width={b.width}
          height={innerH}
          fill="var(--ui-warning)"
          opacity="0.11"
          rx="3"
        />
      ))}
      <DepthAxes maxY={s.maxY} innerH={innerH} bpY={s.bpY} />
      <path d={s.area} fill={`url(#${s.gradId})`} />
      <path
        d={s.line}
        fill="none"
        stroke="var(--q-violet)"
        strokeWidth="1.6"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={s.last[0]} cy={s.last[1]} r="3.2" fill="var(--q-violet)" />
    </svg>
  );
}

export function QueueDepthChart(p: {
  series: readonly DepthPoint[];
  peak: number;
  avg: number;
  waiting: number;
  now: number;
  windowMs: number;
  backpressure?: number;
  rateLimits?: readonly QueueRateLimit[];
  labels: AgentQueueLabels;
}) {
  const gradId = useId();
  const maxY = Math.ceil(Math.max(4, p.peak, p.backpressure ?? 0) / 4) * 4;
  const { line, area, last } = buildPaths(p.series, maxY);
  const bands = buildRateBands(p.rateLimits, p.now - p.windowMs, p.windowMs);
  const bpY =
    p.backpressure !== undefined
      ? PAD_T + (H - PAD_T - PAD_B) * (1 - Math.min(1, p.backpressure / maxY))
      : null;
  const summary = p.labels.chartSummary(p.waiting, p.peak, p.avg, bands.length);
  return (
    <div data-slot="agent-queue-chart" className="mt-5 border-t border-border/60 pt-4">
      <div className={queueStyles.sectionTitle}>{p.labels.chartTitle}</div>
      <div className="mt-2">
        <DepthSvg
          gradId={gradId}
          summary={summary}
          maxY={maxY}
          bands={bands}
          bpY={bpY}
          area={area}
          line={line}
          last={last}
        />
        <div
          className="mt-1 flex justify-between pl-6 text-[11px] tabular-nums text-muted-foreground"
          aria-hidden="true"
        >
          <span>{p.labels.chartAgo(Math.round(p.windowMs / 1000))}</span>
          <span>{p.labels.chartNow}</span>
        </div>
      </div>
    </div>
  );
}

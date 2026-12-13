import type { TrailPlan, TrailRow, TrailTone } from "./belief-trail.model.js";
import { trailTones } from "./belief-trail.variants.js";

const trailX = (value: number) => 10 + 0.92 * value;
function TrailSegment({ row, index }: { row: TrailRow; index: number }) {
  const x = trailX(row.value);
  const from = trailX(row.from);
  const y = index * 36 + 18;
  const start = index === 0 ? 0 : y - 36;
  const bend = (start + y) / 2;
  const d = `M${from} ${start} V${bend - 6} C${from} ${bend + 1} ${x} ${bend - 1} ${x} ${bend + 6} V${y}`;
  const tone = row.pending ? "up" : row.tone;
  return (
    <g className={trailTones[tone]}>
      <path d={`M0 ${y}H112`} strokeDasharray="2 3" className="stroke-foreground/15" />
      {row.pending ? (
        <path d={d} stroke="currentColor" strokeDasharray="2 3" />
      ) : (
        <g key={row.value} stroke="currentColor" strokeWidth={1.5}>
          <path data-slot="belief-wire" d={d} pathLength={1} opacity={0.54} />
          <path
            display="none"
            data-slot="belief-spark"
            d={d}
            pathLength={1}
            strokeDasharray=".19 1"
          />
        </g>
      )}
    </g>
  );
}
function TrailNode({
  index,
  value,
  tone,
  pending,
}: {
  index: number;
  value: number;
  tone: TrailTone;
  pending: boolean;
}) {
  const x = trailX(value);
  const y = index * 36 + 18;
  return (
    <g fill="currentColor" className={trailTones[pending ? "up" : tone]}>
      {pending && <circle data-slot="belief-loading" cx={x} cy={y} r={6} opacity={0.16} />}
      <circle cx={x} cy={y} r={3} className="stroke-card" strokeWidth={1.5} />
    </g>
  );
}
export function TrailRail({ plan }: { plan: TrailPlan }) {
  const { rows, count, verdict } = plan;
  const height = 36 * (count + 1);
  const last = rows.at(-1);
  return (
    <svg
      data-slot="belief-rail"
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 h-full w-(--trail-width)"
      viewBox={`0 0 112 ${height}`}
      preserveAspectRatio="none"
      fill="none"
    >
      <path d={`M56 0 V${height - 18}`} className="stroke-foreground/10" />
      {rows.map((row, i) => (
        <TrailSegment key={row.source.id} row={row} index={i} />
      ))}
      {last && verdict && (
        <g className={trailTones[verdict.tone]}>
          <path
            data-slot="belief-wire"
            pathLength={1}
            stroke="currentColor"
            strokeWidth={1.5}
            opacity={0.54}
            d={`M${trailX(last.value)} ${height - 54}v36`}
          />
          <TrailNode index={count} value={last.value} tone={verdict.tone} pending={false} />
        </g>
      )}
      {rows.map((row, i) => (
        <TrailNode
          key={row.source.id}
          index={i}
          value={row.value}
          tone={row.tone}
          pending={row.pending}
        />
      ))}
    </svg>
  );
}

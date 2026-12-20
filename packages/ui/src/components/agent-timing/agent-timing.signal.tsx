import { cn } from "@matt-ui/utils";
import { useId } from "react";
import {
  timingTicks,
  type TimingItem,
  type TimingLink,
  type TimingPlan,
  type TimingStep,
} from "./agent-timing.model.js";
import { timingColor } from "./agent-timing.variants.js";

export function timingLevel(step: TimingStep) {
  return step.state === "tool" ? 39 : 22;
}

export function signalColor(step: TimingStep) {
  return step.state === "waiting" ? "var(--ui-warning,var(--warning))" : step.row.color;
}

function timingSignalPath(
  step: TimingStep,
  scale: number,
  previous?: TimingStep,
  next?: TimingStep,
) {
  const x = step.at * scale;
  const end = step.end * scale;
  const base = step.row.baseline;
  const y = base - timingLevel(step);
  const from = previous ? base - timingLevel(previous) : base;
  const r = Math.min(4, (end - x) / 2);
  const sign = Math.sign(y - from);
  const rise = sign
    ? `M${x - r} ${from} Q${x} ${from} ${x} ${from + sign * r} V${y - sign * r} Q${x} ${y} ${x + r} ${y}`
    : `M${x} ${y}`;
  const fall = step.running
    ? `H${end}`
    : next
      ? `H${end - (next.state === step.state ? 0 : Math.min(4, ((next.end - next.at) * scale) / 2))}`
      : `H${end - r} Q${end} ${y} ${end} ${y + r} V${base - r} Q${end} ${base} ${end + r} ${base}`;
  return rise + fall;
}

function TimingFill({ step, scale }: { step: TimingStep; scale: number }) {
  const gradient = useId();
  const color = signalColor(step);
  return (
    <>
      <defs>
        <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor={color} stopOpacity=".18" />
          <stop offset="1" stopColor={color} stopOpacity=".015" />
        </linearGradient>
      </defs>
      <rect
        x={step.at * scale}
        y={step.row.baseline - timingLevel(step)}
        width={(step.end - step.at) * scale}
        height={timingLevel(step)}
        rx={3}
        fill={`url(#${gradient})`}
      />
    </>
  );
}

function SignalRow({
  steps,
  scale,
  selected,
}: {
  steps: TimingStep[];
  scale: number;
  selected?: TimingItem;
}) {
  return (
    <>
      {steps.map((step, index) => {
        const prev = steps[index - 1];
        const next = steps[index + 1];
        const path = timingSignalPath(
          step,
          scale,
          prev?.end === step.at ? prev : undefined,
          next?.at === step.end ? next : undefined,
        );
        const color = signalColor(step);
        const y = step.row.baseline - timingLevel(step);
        const end = step.end * scale;
        return (
          <g key={step.key} opacity={selected && selected !== step ? 0.24 : 1}>
            <TimingFill step={step} scale={scale} />
            <path
              d={path}
              stroke={color}
              strokeWidth={1.25}
              strokeDasharray={step.state === "waiting" ? "3 3" : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {step.running && (
              <circle cx={end} cy={y} r={2.5} fill={color} className="stroke-card" />
            )}
          </g>
        );
      })}
    </>
  );
}

function SignalTransfer({
  link,
  scale,
  selected,
}: {
  link: TimingLink;
  scale: number;
  selected?: TimingItem;
}) {
  const x = scale * link.at;
  const y = link.row.baseline;
  const end = link.target.baseline;
  const dir = Math.sign(end - y);
  const color = link.row.color;
  return (
    <g opacity={selected && selected !== link ? 0.22 : 1} stroke={color}>
      <line x1={x} y1={y} x2={x} y2={end} strokeDasharray="3 3" opacity=".45" />
      <line
        data-slot="timing-transfer"
        x1={x}
        y1={y}
        x2={x}
        y2={end}
        pathLength={1}
        strokeDasharray="1"
        opacity=".12"
      />
      <path d={`M${x - 2.5} ${end - dir * 7}l2.5 ${dir * 4} 2.5 ${-dir * 4}`} strokeWidth={1.2} />
      <circle cx={x} cy={y} r={2.5} className="fill-card" />
      <circle cx={x} cy={end} r={2.5} className="fill-card" />
    </g>
  );
}

export function TimingSignals({
  plan,
  scale,
  selected,
}: {
  plan: TimingPlan;
  scale: number;
  selected?: TimingItem;
}) {
  const groups = new Map<number, TimingStep[]>();
  const links: TimingLink[] = [];
  for (const event of plan.events) {
    if ("target" in event) {
      links.push(event);
      continue;
    }
    const idx = event.row.index;
    const group = groups.get(idx);
    if (group) group.push(event);
    else groups.set(idx, [event]);
  }
  return (
    <svg
      aria-hidden
      data-slot="timing-signals"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
      fill="none"
    >
      {plan.rows.map((row) => (
        <line
          key={row.person.id}
          x1={0}
          x2="100%"
          y1={row.baseline}
          y2={row.baseline}
          className="stroke-foreground/10"
        />
      ))}
      {Array.from(groups, ([idx, steps]) => (
        <SignalRow key={idx} steps={steps} scale={scale} selected={selected} />
      ))}
      {links.map((link) => (
        <SignalTransfer key={link.key} link={link} scale={scale} selected={selected} />
      ))}
    </svg>
  );
}

function TimingCursor({ cursor, label }: { cursor: number; label: string }) {
  return (
    <>
      <span
        className="absolute inset-y-0 w-px bg-linear-to-b from-transparent via-current to-current opacity-60"
        style={{ left: `${cursor * 100}%`, color: timingColor(0) }}
      />
      <span
        className="absolute top-[calc(100%+6px)] -translate-x-1/2 rounded-md bg-info/10 px-1.5 py-px font-medium text-info"
        style={{ left: `clamp(24px,${cursor * 100}%,100% - 24px)` }}
      >
        {label}
      </span>
    </>
  );
}

export function TimingAxis({
  plan,
  width,
  format,
}: {
  plan: TimingPlan;
  width: number;
  format: (seconds: number) => string;
}) {
  const ticks = timingTicks(plan.span, width, format);
  const cursor = plan.live ? Math.min(plan.elapsed / plan.span, 1) : undefined;
  return (
    <div
      aria-hidden
      data-slot="timing-axis"
      className="pointer-events-none absolute inset-0 text-[11px] leading-4 tabular-nums"
    >
      {ticks.map(({ at, ratio, label }) => (
        <div
          key={at}
          className="absolute inset-y-0 w-px bg-foreground/[.035] first:bg-transparent"
          style={{ left: `${ratio * 100}%` }}
        >
          <span
            className={cn(
              "absolute top-[calc(100%+7px)] whitespace-nowrap text-muted-foreground",
              ratio === 0
                ? "translate-x-0"
                : ratio > 0.94
                  ? "-translate-x-full"
                  : "-translate-x-1/2",
              cursor !== undefined && Math.abs(ratio - cursor) * width < 36 && "invisible",
            )}
          >
            {label}
          </span>
        </div>
      ))}
      {cursor !== undefined && <TimingCursor cursor={cursor} label={format(plan.elapsed)} />}
    </div>
  );
}

// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
import { cn } from "@/lib/utils";
import { FileText } from "lucide-react";
import { type ComponentProps, type ReactNode, useId } from "react";

export const beliefTrailVariants =
  "@container box-border w-full min-w-0 rounded-xl bg-card font-sans text-[13px] leading-6 text-muted-foreground tabular-nums shadow-xs ring-1 ring-border [&_*]:box-border [--bt-blue:oklch(from_var(--ui-info,var(--primary))_0.61_0.18_255)] [--bt-pink:oklch(from_var(--ui-destructive,var(--destructive))_0.64_0.22_353)] dark:[--bt-blue:oklch(from_var(--ui-info,var(--primary))_0.72_0.16_255)] dark:[--bt-pink:oklch(from_var(--ui-destructive,var(--destructive))_0.74_0.19_353)]";
export const trailTones = {
  up: "text-(--bt-blue)",
  down: "text-(--bt-pink)",
  even: "text-muted-foreground",
};
export const trailInk =
  "color-mix(in oklch,currentColor 72%,var(--ui-card-foreground,var(--foreground)))";
export const trailChip =
  "inline-flex h-[22px] min-w-0 items-center gap-1.5 rounded-md bg-foreground/[.05] px-1.5 text-[12.5px] leading-5 text-card-foreground no-underline outline-none focus-visible:ring-2 focus-visible:ring-ring dark:bg-foreground/[.065]";
export const trailMotion = `@media (prefers-reduced-motion: no-preference){
 @keyframes matt-belief-draw{from{stroke-dashoffset:1}}
 @keyframes matt-belief-flow{from{stroke-dashoffset:.19}to{stroke-dashoffset:-1;opacity:0}}
 @keyframes matt-belief-in{from{opacity:0;translate:0 3px;filter:blur(2px)}}
 @keyframes matt-belief-pulse{50%{opacity:.32}}
 [data-slot=belief-wire]{stroke-dasharray:1;animation:matt-belief-draw var(--ui-duration-slow) var(--ui-ease-standard)}
 [data-slot=belief-spark]{display:block;animation:matt-belief-flow var(--ui-duration-slow) var(--ui-ease-standard) both}
 [data-slot=belief-appear]{animation:matt-belief-in var(--ui-duration-normal) var(--ui-ease-out)}
 [data-slot=belief-loading], [data-slot=belief-reading] rect{animation:matt-belief-pulse calc(var(--ui-duration-slow)*4) ease-in-out infinite}
 [data-slot=belief-reading] rect:nth-child(even){animation-delay:calc(-1 * var(--ui-duration-slow))}
 [data-slot=belief-reading] rect:nth-child(3n){animation-delay:calc(-2 * var(--ui-duration-slow))}
}`;
export interface BeliefSource {
  id: string;
  title: string;
  domain?: string;
  icon?: ReactNode;
  href?: string;
  belief?: number;
  note?: string;
}

export interface BeliefTrailProps extends Omit<ComponentProps<"section">, "children"> {
  sources: readonly BeliefSource[];
  expected?: number;
  prior?: number;
  labels?: { no: string; yes: string };
  agent?: { id: string; name: string; color?: string };
  question?: string;
}
function beliefHref(raw: string | undefined) {
  if (!raw) return;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {
    return;
  }
}
function TrailSource({ source }: { source: BeliefSource }) {
  const href = beliefHref(source.href);
  const label = (
    <>
      <span
        aria-hidden
        className="inline-flex size-3.5 shrink-0 items-center justify-center [&_svg]:size-full"
      >
        {source.icon ?? <FileText />}
      </span>
      <span className="truncate">{source.title}</span>
    </>
  );
  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(trailChip, "hover:bg-foreground/10")}
    >
      {label}
    </a>
  ) : (
    <span className={trailChip}>{label}</span>
  );
}
function trailMask(agent: TrailAgent) {
  let hash = 0;
  for (let i = 0; i < agent.id.length; i++) hash = (hash * 31 + agent.id.charCodeAt(i)) | 0;
  return [367, 495, 427, 365][hash & 3]!;
}
function TrailMark({ agent, pending }: { agent: TrailAgent; pending: boolean }) {
  const mask = trailMask(agent);
  return (
    <span
      className="inline-flex size-4 shrink-0 items-center justify-center text-(--bt-blue)"
      style={{ color: agent.color }}
    >
      <span className="sr-only">{agent.name}</span>
      <svg
        aria-hidden="true"
        data-slot={pending ? "belief-reading" : "belief-mark"}
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="currentColor"
      >
        {Array.from({ length: 9 }, (_, n) => (
          <rect
            key={n}
            x={(n % 3) * 4}
            y={Math.floor(n / 3) * 4}
            width={3}
            height={3}
            rx={0.4}
            opacity={mask & (1 << n) ? 1 : 0.17}
          />
        ))}
      </svg>
    </span>
  );
}
function TrailBadge({ verdict }: { verdict: NonNullable<TrailPlan["verdict"]> }) {
  return (
    <span
      data-slot="belief-appear"
      className={cn(
        "inline-flex h-5 min-w-0 rounded-md bg-current/10 px-1.5 text-xs leading-5 font-medium",
        trailTones[verdict.tone],
      )}
    >
      <span className="truncate" style={{ color: trailInk }}>
        {verdict.text}
      </span>
    </span>
  );
}
const entryClass = "flex h-9 min-w-0 items-center gap-1.5 px-1.5 whitespace-nowrap";
function TrailEntry({ row, agent, yes }: { row: TrailRow; agent: TrailAgent; yes: string }) {
  const { source, pending, delta, tone, value } = row;
  const shift = delta < 0 ? `−${-delta}` : delta > 0 ? `+${delta}` : "0";
  return (
    <li
      className={entryClass}
      title={[source.title, source.domain, source.note].filter(Boolean).join(" · ")}
      data-slot="belief-appear"
    >
      <TrailMark agent={agent} pending={pending} />
      <span className="shrink-0">{pending ? "正在阅读" : "已读"}</span>
      <TrailSource source={source} />
      {!pending && (
        <>
          <span
            className={cn(
              "ml-auto hidden shrink-0 pl-1.5 text-xs @[480px]:block",
              trailTones[tone],
            )}
            aria-hidden="true"
          >
            <span style={{ color: trailInk }}>{shift}</span>
          </span>
          <span className="sr-only">{`，变化 ${shift} 个百分点，${yes}的概率为 ${value}%。${source.note ?? ""}`}</span>
        </>
      )}
    </li>
  );
}
const placeholderWidths = [60, 46, 68, 43, 55, 64];
function TrailEntries({ plan, agent, yes }: { plan: TrailPlan; agent: TrailAgent; yes: string }) {
  const { rows, count, verdict } = plan;
  return (
    <ol className="m-0 list-none p-0 pl-[calc(var(--trail-width)+8px)]">
      {rows.map((row) => (
        <TrailEntry key={row.source.id} row={row} agent={agent} yes={yes} />
      ))}
      {!verdict &&
        Array.from({ length: count - rows.length + 1 }, (_, n) => {
          const index = rows.length + n;
          return (
            <li key={index} aria-hidden="true" className={entryClass}>
              <span
                data-slot="belief-loading"
                className="h-[7px] rounded-full bg-foreground/[.06] dark:bg-foreground/10"
                style={{
                  width: `${index === count ? 33 : placeholderWidths[index % placeholderWidths.length]}%`,
                }}
              />
            </li>
          );
        })}
      {verdict && (
        <li className={entryClass} data-slot="belief-appear">
          <TrailMark agent={agent} pending={false} />
          结论
          <TrailBadge verdict={verdict} />
        </li>
      )}
    </ol>
  );
}
type TrailLabels = NonNullable<BeliefTrailProps["labels"]>;
type TrailAgent = NonNullable<BeliefTrailProps["agent"]>;
type TrailTone = "up" | "down" | "even";

const beliefPercent = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

function beliefVerdict(value: number, labels: TrailLabels) {
  const tone: TrailTone = value > 55 ? "up" : value < 45 ? "down" : "even";
  const answer = tone === "even" ? "待定" : tone === "up" ? labels.yes : labels.no;
  return { tone, text: `${answer} · ${Math.max(value, 100 - value)}%` };
}

function beliefPlan(
  sources: readonly BeliefSource[],
  expected: number,
  prior: number,
  labels: TrailLabels,
) {
  const count = Math.max(sources.length, Number.isFinite(expected) ? Math.floor(expected) : 0);
  let previous = beliefPercent(prior);
  let read = 0;
  const rows = sources.map((source) => {
    const from = previous;
    const pending = source.belief === undefined;
    if (source.belief !== undefined) {
      previous = beliefPercent(source.belief);
      read++;
    }
    const delta = previous - from;
    const tone: TrailTone = delta > 0 ? "up" : delta < 0 ? "down" : "even";
    return { source, from, value: previous, delta, tone, pending };
  });
  const verdict = count > 0 && read === count ? beliefVerdict(previous, labels) : null;
  const status = verdict?.text ?? (count ? `阅读中 ${read + 1}/${count}` : "等待资料");
  return { rows, count, read, verdict, status };
}

type TrailPlan = ReturnType<typeof beliefPlan>;
type TrailRow = TrailPlan["rows"][number];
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
function TrailRail({ plan }: { plan: TrailPlan }) {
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
function TrailStatus({ plan }: { plan: TrailPlan }) {
  const { read, count, status, verdict } = plan;
  return (
    <output
      aria-atomic="true"
      className="ml-auto flex min-w-0 items-center gap-1.5 text-xs whitespace-nowrap"
    >
      {verdict ? (
        <TrailBadge verdict={verdict} />
      ) : (
        <>
          {count > 0 && (
            <svg
              aria-hidden="true"
              viewBox="0 0 12 12"
              width="12"
              height="12"
              fill="none"
              stroke="currentColor"
            >
              <circle cx={6} cy={6} r={5.25} />
              <circle
                cx={6}
                cy={6}
                r={2}
                pathLength={1}
                strokeWidth={4}
                strokeDasharray={`${read / count} 1`}
                transform="rotate(-90 6 6)"
              />
            </svg>
          )}
          {status}
        </>
      )}
    </output>
  );
}

export function BeliefTrail({
  sources,
  expected = sources.length,
  prior = 50,
  labels = { no: "否", yes: "是" },
  agent = { id: "researcher", name: "研究员" },
  title = "判断轨迹",
  question,
  className,
  ...props
}: BeliefTrailProps) {
  const instance = useId();
  const plan = beliefPlan(sources, expected, prior, labels);
  return (
    <section
      aria-label={`${question ? `${title}：${question}` : title} ${instance}`}
      data-slot="belief-trail"
      className={cn(beliefTrailVariants, className)}
      {...props}
    >
      <style>{trailMotion}</style>
      <div className="flex h-9 items-center gap-2 px-4 pt-3">
        <span className="max-w-1/2 truncate font-medium text-card-foreground">{title}</span>
        {question && (
          <span className="hidden min-w-0 flex-1 truncate @[480px]:block" title={question}>
            {question}
          </span>
        )}
        <TrailStatus plan={plan} />
      </div>
      {plan.count > 0 && (
        <div className="px-4 py-3 [--trail-width:clamp(52px,20cqi,80px)] @[480px]:[--trail-width:112px]">
          <div
            aria-hidden="true"
            className="mb-0.5 flex h-[18px] w-(--trail-width) justify-between gap-1 px-0.5 text-[11px] leading-[18px]"
          >
            <span className="truncate">{labels.no}</span>
            <span className="truncate">{labels.yes}</span>
          </div>
          <div className="relative">
            <TrailRail plan={plan} />
            <TrailEntries plan={plan} agent={agent} yes={labels.yes} />
          </div>
        </div>
      )}
    </section>
  );
}

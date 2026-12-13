import { cn } from "@matt-ui/utils";
import { FileText } from "lucide-react";
import type { BeliefSource } from "./belief-trail.types.js";
import type { TrailAgent, TrailPlan, TrailRow } from "./belief-trail.model.js";
import { trailChip, trailInk, trailTones } from "./belief-trail.variants.js";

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
export function TrailBadge({ verdict }: { verdict: NonNullable<TrailPlan["verdict"]> }) {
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
export function TrailEntries({
  plan,
  agent,
  yes,
}: {
  plan: TrailPlan;
  agent: TrailAgent;
  yes: string;
}) {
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

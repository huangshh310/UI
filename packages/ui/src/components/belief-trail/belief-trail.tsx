import { cn } from "@matt-ui/utils";
import { useId } from "react";
import { TrailBadge, TrailEntries } from "./belief-trail.entries.js";
import { beliefPlan, type TrailPlan } from "./belief-trail.model.js";
import { TrailRail } from "./belief-trail.rail.js";
import type { BeliefTrailProps } from "./belief-trail.types.js";
import { beliefTrailVariants, trailMotion } from "./belief-trail.variants.js";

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

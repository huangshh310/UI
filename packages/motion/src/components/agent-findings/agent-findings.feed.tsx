"use client";
import { cn } from "@matt-ui/utils";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState, useEffect } from "react";
import type {
  AgentFindingsBaseProps,
  AgentFindingsLabels,
  Finding,
  FindingAgent,
} from "./agent-findings.types.js";
import { findingButton, findingColors } from "./agent-findings.variants.js";

export function FindingMark({ severity }: { severity: Finding["severity"] }) {
  return (
    <span aria-hidden="true" className="grid size-2.5 shrink-0 grid-cols-2 gap-px">
      <span className="rounded-[20%] bg-current" />
      <span className={cn("rounded-[20%] bg-current", severity === "note" && "opacity-40")} />
      <span className={cn("rounded-[20%] bg-current", severity !== "critical" && "opacity-40")} />
      <span className="rounded-[20%] bg-current opacity-30" />
    </span>
  );
}

function useFindingClock(now: number | undefined) {
  const [clock, setClock] = useState<number>();
  useEffect(() => {
    if (now !== undefined) return;
    const tick = () => setClock(Date.now());
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [now]);
  return now ?? clock;
}

interface FindingEntryProps {
  finding: Finding;
  name: string;
  now: number | undefined;
  onOpen: AgentFindingsBaseProps["onOpen"];
  labels: AgentFindingsLabels;
}
function FindingEntry({ finding, name, now, onOpen, labels }: FindingEntryProps) {
  const { title, location, severity, at } = finding;
  const content = (
    <>
      <span className={findingColors[severity]}>
        <FindingMark severity={severity} />
      </span>
      <span className="sr-only">{labels.severity[severity]}，</span>
      <span className="truncate text-[13px] leading-5">{title}</span>
      <span className="hidden min-w-0 flex-1 items-center gap-1.5 text-xs leading-4 text-muted-foreground @min-[480px]/findings:flex">
        <span className="truncate">{name}</span>
        {location && (
          <>
            <span aria-hidden="true">·</span>
            <code className="truncate font-mono text-[11.5px]">{location}</code>
          </>
        )}
      </span>
      <span className="ml-auto shrink-0 text-xs leading-4 text-muted-foreground">
        {now === undefined ? null : labels.relativeTime(Math.floor((now - at) / 1000))}
      </span>
    </>
  );
  const row = "flex h-10 w-full items-center gap-2.5 px-2.5";
  const label = [title, name, location].filter(Boolean).join(" · ");
  if (!onOpen)
    return (
      <div title={label} className={row}>
        {content}
      </div>
    );
  return (
    <button
      type="button"
      title={label}
      className={cn(findingButton, row)}
      onClick={() => onOpen(finding)}
    >
      {content}
    </button>
  );
}

interface FeedProps extends Pick<FindingEntryProps, "now" | "onOpen" | "labels"> {
  findings: readonly Finding[];
  agents: readonly FindingAgent[];
}
export function FindingFeed({ findings, agents, now, onOpen, labels }: FeedProps) {
  const reduced = useReducedMotion();
  const clock = useFindingClock(now);
  return (
    <ol
      aria-label={labels.latest}
      aria-live="polite"
      aria-relevant="additions"
      className="relative m-0 list-none overflow-hidden p-0"
      style={{ height: Math.max(1, findings.length) * 40 + 8 }}
    >
      {findings.length === 0 && (
        <li className="flex h-10 items-center px-4 text-muted-foreground">{labels.noFindings}</li>
      )}
      <AnimatePresence initial={false}>
        {findings.map((finding) => (
          <motion.li
            key={finding.id}
            layout={reduced ? false : "position"}
            initial={reduced ? false : { y: -18, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 240, damping: 30 }}
          >
            <FindingEntry
              finding={finding}
              name={agents.find((agent) => agent.id === finding.agentId)?.name ?? finding.agentId}
              now={clock}
              onOpen={onOpen}
              labels={labels}
            />
          </motion.li>
        ))}
      </AnimatePresence>
    </ol>
  );
}

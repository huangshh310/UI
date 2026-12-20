import { cn } from "@matt-ui/utils";
import { Sparkles } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { FleetContent, type FleetView } from "./agent-fleet.card.js";
import type { fleetOverview } from "./agent-fleet.model.js";
import { FleetTree } from "./agent-fleet.tree.js";
import type { AgentFleetLabels } from "./agent-fleet.types.js";
import { fleetCard } from "./agent-fleet.variants.js";

export type FleetOverview = ReturnType<typeof fleetOverview>;

export function FleetHeader({
  titleId,
  title,
  count,
  totals,
  formatValue,
  labels,
  showSummary,
}: {
  titleId: string;
  title: ReactNode;
  count: number;
  totals: FleetOverview["totals"];
  formatValue: (amount: number) => string;
  labels: AgentFleetLabels;
  showSummary: boolean;
}) {
  return (
    <div
      data-slot="agent-fleet-header"
      className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
    >
      <span
        id={titleId}
        className="inline-flex items-center gap-2 text-[13px] leading-5 font-medium"
      >
        <Sparkles aria-hidden size={14} className="text-(--fleet-blue)" />
        {title}
      </span>
      {showSummary && (
        <output
          data-slot="agent-fleet-summary"
          aria-live="polite"
          aria-atomic="true"
          className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-x-3 gap-y-1 tabular-nums text-muted-foreground"
        >
          <span>{labels.summaryCounts(count, totals.count)}</span>
          <span>{labels.summaryRunning(totals.running)}</span>
          {totals.waiting > 0 && <span>{labels.summaryWaiting(totals.waiting)}</span>}
          <span className="ml-1 font-medium text-foreground">{formatValue(totals.cost)}</span>
        </output>
      )}
    </div>
  );
}

function useFleetLayout(count: number, depth: number) {
  const list = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = list.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    setWidth(element.getBoundingClientRect().width);
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(entry.contentRect.width);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const fullWidth = 584 + (depth - 1) * 32;
  const wide = width >= fullWidth;
  const indent = wide ? 32 : Math.min(32, Math.max(0, (width - 165) / depth));
  const mainHeight = Math.max(0, count * 104 - 8);
  return { wide, indent, mainHeight, list };
}

function navigateFleet(event: KeyboardEvent<HTMLButtonElement>, index: number, count: number) {
  const map: Record<string, number> = {
    Home: 0,
    End: count - 1,
    ArrowUp: (index + count - 1) % count,
    ArrowDown: (index + 1) % count,
  };
  const next = map[event.key];
  if (next === undefined) return;
  event.preventDefault();
  const leads =
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("[data-fleet-main]");
  leads?.[next]?.focus();
}

function FleetLeads({
  branches,
  view,
  active,
  wide,
  treeId,
  toggle,
}: {
  branches: FleetOverview["branches"];
  view: FleetView;
  active: number;
  wide: boolean;
  treeId: string;
  toggle: (id: string) => void;
}) {
  const [focused, setFocused] = useState<string | null>(null);
  const tabStop =
    branches.find(({ agent }) => agent.id === focused)?.agent.id ??
    branches[active]?.agent.id ??
    branches[0]?.agent.id;
  return branches.map(({ agent, stats, cost }, index) => {
    const expanded = index === active;
    return (
      <button
        key={agent.id}
        data-slot="agent-fleet-lead"
        data-fleet-main=""
        type="button"
        aria-expanded={expanded}
        aria-controls={expanded && stats.count ? treeId : undefined}
        tabIndex={agent.id === tabStop ? 0 : -1}
        onFocus={() => setFocused(agent.id)}
        onKeyDown={(event) => navigateFleet(event, index, branches.length)}
        onClick={() => toggle(agent.id)}
        style={{ order: index * 2, width: wide ? 288 : undefined }}
        className={cn(
          fleetCard,
          "transition-[box-shadow,color,background-color] duration-(--ui-duration-slow)",
          active !== -1 &&
            !expanded &&
            "bg-card/50 text-muted-foreground shadow-none ring-transparent hover:bg-card hover:text-card-foreground focus-visible:bg-card focus-visible:text-card-foreground",
        )}
      >
        <FleetContent agent={agent} stats={stats} cost={cost} view={view} />
      </button>
    );
  });
}

export function FleetBody({
  branches,
  totals,
  selected,
  toggle,
  view,
}: FleetOverview & { selected: string | null; toggle: (id: string) => void; view: FleetView }) {
  const treeId = useId();
  const reduced = useReducedMotion() === true;
  const { wide, indent, mainHeight, list } = useFleetLayout(branches.length, totals.depth);
  const active = branches.findIndex(({ agent }) => agent.id === selected);
  const branch = branches[active];
  const minHeight = wide ? Math.max(mainHeight, (branch?.stats.count ?? 0) * 106 - 10) : undefined;
  return (
    <div
      ref={list}
      data-slot="agent-fleet-body"
      className="relative flex flex-col gap-2"
      style={{ minHeight }}
    >
      <FleetLeads
        branches={branches}
        active={active}
        toggle={toggle}
        wide={wide}
        treeId={treeId}
        view={view}
      />
      <AnimatePresence initial={false} mode="wait">
        {branch && branch.stats.count > 0 && (
          <FleetTree
            key={branch.agent.id}
            id={treeId}
            agent={branch.agent}
            index={active}
            wide={wide}
            indent={indent}
            mainHeight={mainHeight}
            view={view}
            reduced={reduced}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

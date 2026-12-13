"use client";
import { cn } from "@matt-ui/utils";
import { Sparkles } from "lucide-react";
import { AnimatePresence, useReducedMotion } from "motion/react";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { FleetContent, type FleetView } from "./agent-fleet.card.js";
import { fleetOverview } from "./agent-fleet.model.js";
import { FleetTree } from "./agent-fleet.tree.js";
import type { AgentFleetProps } from "./agent-fleet.types.js";
import { fleetCard } from "./agent-fleet.variants.js";

function fleetDollars(value: number) {
  return "$" + value.toFixed(2);
}
function useFleetClock(now: number | undefined, ticking: boolean) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (now !== undefined || !ticking) return;
    const update = () => setTime(Date.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [now, ticking]);
  return now ?? time;
}
type FleetOverview = ReturnType<typeof fleetOverview>;
function FleetHeader({
  title,
  count,
  totals,
  formatCost,
}: {
  title: string;
  count: number;
  totals: FleetOverview["totals"];
  formatCost: (amount: number) => string;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <span className="inline-flex items-center gap-2 text-[13px] leading-5 font-medium">
        <Sparkles aria-hidden size={14} className="text-(--fleet-blue)" />
        {title}
      </span>
      <output
        aria-live="polite"
        aria-atomic="true"
        className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-x-3 gap-y-1 tabular-nums text-muted-foreground"
      >
        <span>
          {count} 个主智能体 / {totals.count} 个子智能体
        </span>
        <span>{totals.running} 个运行中</span>
        {totals.waiting > 0 && <span>{totals.waiting} 个待确认</span>}
        <span className="ml-1 font-medium text-foreground">{formatCost(totals.cost)}</span>
      </output>
    </div>
  );
}
function useFleetLayout(count: number, depth: number) {
  const list = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = list.current!;
    if (typeof ResizeObserver === "undefined") return;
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
  return { wide, indent, fullWidth, mainHeight, list };
}
function navigateFleet(event: KeyboardEvent<HTMLButtonElement>, index: number, count: number) {
  let next: number;
  switch (event.key) {
    case "Home":
      next = 0;
      break;
    case "End":
      next = count - 1;
      break;
    case "ArrowUp":
      next = (index + count - 1) % count;
      break;
    case "ArrowDown":
      next = (index + 1) % count;
      break;
    default:
      return;
  }
  event.preventDefault();
  const leads =
    event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>("[data-fleet-main]");
  leads?.[next]?.focus();
}
interface FleetPanelProps extends FleetOverview {
  view: FleetView;
  title: string;
  selected: string | null;
  toggle: (id: string) => void;
}
function FleetLeads({
  branches,
  view,
  active,
  wide,
  treeId,
  toggle,
}: Pick<FleetPanelProps, "branches" | "view" | "toggle"> & {
  active: number;
  wide: boolean;
  treeId: string;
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
function FleetPanel({ branches, totals, title, selected, toggle, view }: FleetPanelProps) {
  const treeId = useId();
  const reduced = useReducedMotion() === true;
  const layout = useFleetLayout(branches.length, totals.depth);
  const { wide, indent, mainHeight, list, fullWidth } = layout;
  const active = branches.findIndex(({ agent }) => agent.id === selected);
  const branch = branches[active];
  return (
    <div className="mx-auto" style={{ maxWidth: fullWidth }}>
      <FleetHeader
        count={branches.length}
        totals={totals}
        formatCost={view.formatCost}
        title={title}
      />
      <div
        ref={list}
        className="relative flex flex-col gap-2"
        style={{
          minHeight: wide ? Math.max(mainHeight, (branch?.stats.count ?? 0) * 106 - 10) : undefined,
        }}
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
    </div>
  );
}
export function AgentFleet({
  agents,
  open,
  defaultOpen = agents[0]?.id ?? null,
  onOpenChange,
  onSelect,
  onResolve,
  formatCost = fleetDollars,
  now,
  title = "智能体分组",
  className,
  ...props
}: AgentFleetProps) {
  const [current, setCurrent] = useState(defaultOpen);
  const selected = open === undefined ? current : open;
  const { branches, totals } = useMemo(() => fleetOverview(agents), [agents]);
  const clock = useFleetClock(now, totals.running + totals.waiting > 0);
  const view = { clock, formatCost, onResolve, onSelect };
  function toggle(id: string) {
    const next = selected === id ? null : id;
    if (open === undefined) setCurrent(next);
    onOpenChange?.(next);
  }
  return (
    <section
      {...props}
      data-slot="agent-fleet"
      className={cn(
        "[--fleet-blue:oklch(from_var(--ui-info,var(--primary))_l_c_248)] mx-auto box-border w-full min-w-0 font-sans text-xs leading-4 text-foreground [&_*]:box-border",
        className,
      )}
    >
      <FleetPanel
        branches={branches}
        totals={totals}
        selected={selected}
        toggle={toggle}
        view={view}
        title={title}
      />
    </section>
  );
}

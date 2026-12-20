import { cn } from "@matt-ui/utils";
import { ArrowUpDown, Search } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import {
  callDuration,
  formatCallSize,
  formatDuration,
  matchesFilter,
} from "./tool-calls-network.helpers.js";
import type { NetworkFilterKey, NetworkSortKey } from "./tool-calls-network.helpers.js";
import { AgentPixelMark, CallBrandIcon } from "./tool-calls-network.icons.js";
import type { NetworkAgent, NetworkCall } from "./tool-calls-network.types.js";
import { networkStatusDotVariants } from "./tool-calls-network.variants.js";

const FILTER_OPTIONS: readonly { key: NetworkFilterKey; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "llm", label: "LLM" },
  { key: "tool", label: "工具" },
  { key: "errors", label: "错误" },
  { key: "retries", label: "重试" },
];

function FilterRadioGroup({
  calls,
  filter,
  onFilterChange,
}: {
  calls: readonly NetworkCall[];
  filter: NetworkFilterKey;
  onFilterChange: (next: NetworkFilterKey) => void;
}) {
  const groupName = useId();
  return (
    <fieldset className="m-0 inline-flex flex-wrap items-center gap-0.5 rounded-lg bg-muted/55 p-0.5 border-0">
      <legend className="sr-only">按类型筛选调用</legend>
      {FILTER_OPTIONS.map((opt) => {
        const count = calls.filter((c) => matchesFilter(c, opt.key)).length;
        const active = filter === opt.key;
        return (
          <label
            className={cn(
              "relative inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-ring",
              active
                ? "bg-card font-medium text-foreground shadow-[var(--ui-shadow-xs)]"
                : "text-muted-foreground hover:text-foreground",
            )}
            key={opt.key}
          >
            <input
              checked={active}
              className="absolute inset-0 m-0 cursor-pointer opacity-0"
              name={groupName}
              onChange={() => onFilterChange(opt.key)}
              type="radio"
              value={opt.key}
            />
            <span>{opt.label}</span>
            <span className="text-[11px] tabular-nums text-muted-foreground">{count}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

export function NetworkToolbar({
  calls,
  filter,
  onFilterChange,
  query,
  onQueryChange,
}: {
  calls: readonly NetworkCall[];
  filter: NetworkFilterKey;
  onFilterChange: (next: NetworkFilterKey) => void;
  query: string;
  onQueryChange: (next: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-3 py-2">
      <FilterRadioGroup calls={calls} filter={filter} onFilterChange={onFilterChange} />
      <div className="relative min-w-40 flex-1 sm:max-w-52 sm:flex-none">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          aria-label="筛选调用"
          className="h-7 w-full rounded-lg border border-transparent bg-muted/55 pr-2.5 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus-visible:border-border focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="筛选调用名称或智能体…"
          type="search"
          value={query}
        />
      </div>
    </div>
  );
}

export { NetworkOverviewStrip } from "./tool-calls-network.strip.js";

function getWaterfallBarClass(call: NetworkCall): string {
  if (call.status === "failed") return "bg-destructive/25 ring-1 ring-destructive/70";
  return call.kind === "llm"
    ? "bg-context-file/30 ring-1 ring-context-file/65"
    : "bg-trail/25 ring-1 ring-trail/65";
}

function SortColButton({
  active,
  label,
  alignRight,
  withIcon,
  onClick,
}: {
  active: boolean;
  label: string;
  alignRight?: boolean;
  withIcon?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      className={cn(
        "inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
        active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        alignRight && "justify-end",
      )}
      onClick={onClick}
      type="button"
    >
      <span>{label}</span>
      {withIcon ? <ArrowUpDown aria-hidden="true" className="size-3" /> : null}
    </button>
  );
}

const FULL_COLS: readonly {
  key: NetworkSortKey;
  label: string;
  alignRight?: boolean;
  withIcon?: boolean;
}[] = [
  { key: "name", label: "名称", withIcon: true },
  { key: "size", label: "大小", alignRight: true },
  { key: "duration", label: "耗时", alignRight: true },
  { key: "start", label: "瀑布流" },
];

const COMPACT_COLS: readonly {
  key: NetworkSortKey;
  label: string;
  alignRight?: boolean;
  withIcon?: boolean;
}[] = [
  { key: "name", label: "名称", withIcon: true },
  { key: "duration", label: "耗时", alignRight: true },
];

export function NetworkColumnHeader({
  sortKey,
  onToggleSort,
  compact,
}: {
  sortKey: NetworkSortKey;
  onToggleSort: (key: NetworkSortKey) => void;
  compact: boolean;
}) {
  const cols = compact ? COMPACT_COLS : FULL_COLS;
  return (
    <div
      className={cn(
        "grid items-center gap-2 border-b border-border/70 bg-muted/15 px-3 py-1.5",
        compact
          ? "grid-cols-[minmax(0,1fr)_56px]"
          : "grid-cols-[minmax(0,1.6fr)_62px_62px_minmax(96px,1.2fr)]",
      )}
    >
      {cols.map((col) => (
        <SortColButton
          active={sortKey === col.key}
          alignRight={col.alignRight}
          key={col.key}
          label={col.label}
          onClick={() => onToggleSort(col.key)}
          withIcon={col.withIcon}
        />
      ))}
    </div>
  );
}

interface NetworkCallRowProps {
  call: NetworkCall;
  agentMap: ReadonlyMap<string, NetworkAgent>;
  selected: boolean;
  compact: boolean;
  minStart: number;
  span: number;
  now: number;
  onSelect: () => void;
}

function CallNameCell({ call, agent }: { call: NetworkCall; agent?: NetworkAgent }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span aria-hidden="true" className={networkStatusDotVariants({ status: call.status })} />
      <CallBrandIcon call={call} />
      <span className="flex min-w-0 flex-1 items-baseline gap-1.5">
        <span className="shrink-0 font-medium text-foreground">{call.name}</span>
        {call.detail ? (
          <span className="min-w-0 truncate text-[11px] font-normal text-muted-foreground">
            {call.detail}
          </span>
        ) : null}
      </span>
      {agent ? (
        <span className="hidden shrink-0 items-center gap-1 text-[11px] text-muted-foreground sm:inline-flex">
          <AgentPixelMark color={agent.color} />
          <span>{agent.name}</span>
        </span>
      ) : null}
    </span>
  );
}

export function NetworkCallRow(props: NetworkCallRowProps) {
  const reduced = Boolean(useReducedMotion());
  const { call } = props;
  const duration = callDuration(call, props.now);
  const left = ((call.start - props.minStart) / props.span) * 100;
  const width = Math.min(100 - left, Math.max(3, (duration / props.span) * 100));
  const durationText = call.code && call.status === "failed" ? call.code : formatDuration(duration);

  return (
    <li className="border-b border-border/45 last:border-b-0">
      <button
        aria-expanded={props.selected}
        className={cn(
          "grid w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
          props.compact
            ? "grid-cols-[minmax(0,1fr)_56px]"
            : "grid-cols-[minmax(0,1.6fr)_62px_62px_minmax(96px,1.2fr)]",
          props.selected ? "bg-muted/75" : "hover:bg-muted/35",
        )}
        onClick={props.onSelect}
        type="button"
      >
        <CallNameCell agent={props.agentMap.get(call.agent)} call={call} />
        {!props.compact ? (
          <span className="text-right text-[11px] tabular-nums text-muted-foreground">
            {formatCallSize(call)}
          </span>
        ) : null}
        <span
          className={cn(
            "text-right text-[11px] tabular-nums",
            call.status === "failed" ? "font-medium text-destructive" : "text-muted-foreground",
          )}
        >
          {durationText}
        </span>
        {!props.compact ? (
          <span className="relative flex h-4 items-center">
            <span className="h-[1px] w-full bg-border/50" />
            <motion.span
              animate={{ width: `${width}%`, left: `${left}%` }}
              className={cn("absolute h-2.5 rounded-[3px]", getWaterfallBarClass(call))}
              initial={reduced ? false : { width: 0, left: `${left}%` }}
              transition={reduced ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }}
            />
          </span>
        ) : null}
      </button>
    </li>
  );
}

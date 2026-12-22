import { cn } from "@matt-ui/utils";
import { ArrowUpDown, Search } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import { callDuration, formatCallSize, matchesFilter } from "./tool-calls-network.helpers.js";
import type { NetworkSortKey } from "./tool-calls-network.helpers.js";
import { AgentPixelMark, CallBrandIcon } from "./tool-calls-network.icons.js";
import type { NetworkView } from "./tool-calls-network.model.js";
import type {
  NetworkAgent,
  NetworkCall,
  NetworkFilterKey,
  ToolCallsNetworkLabels,
} from "./tool-calls-network.types.js";
import { networkStatusDotVariants } from "./tool-calls-network.variants.js";

/** 取值为纯文本的文案键 */
type LabelKey = {
  [K in keyof ToolCallsNetworkLabels]: ToolCallsNetworkLabels[K] extends string ? K : never;
}[keyof ToolCallsNetworkLabels];

const FILTER_OPTIONS: readonly { key: NetworkFilterKey; label: LabelKey }[] = [
  { key: "all", label: "filterAll" },
  { key: "llm", label: "filterLlm" },
  { key: "tool", label: "filterTool" },
  { key: "errors", label: "filterErrors" },
  { key: "retries", label: "filterRetries" },
];

function FilterRadioGroup({
  calls,
  filter,
  labels,
  onFilterChange,
}: {
  calls: readonly NetworkCall[];
  filter: NetworkFilterKey;
  labels: ToolCallsNetworkLabels;
  onFilterChange: (next: NetworkFilterKey) => void;
}) {
  const groupName = useId();
  return (
    <fieldset className="m-0 inline-flex min-w-0 max-w-full flex-wrap items-center gap-0.5 rounded-lg bg-muted/55 p-0.5 border-0">
      <legend className="sr-only">{labels.filterLegend}</legend>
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
            <span>{labels[opt.label]}</span>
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
  labels,
  onQueryChange,
}: {
  calls: readonly NetworkCall[];
  filter: NetworkFilterKey;
  onFilterChange: (next: NetworkFilterKey) => void;
  query: string;
  labels: ToolCallsNetworkLabels;
  onQueryChange: (next: string) => void;
}) {
  return (
    <div
      data-slot="tool-calls-network-toolbar"
      className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-3 py-2"
    >
      <FilterRadioGroup
        calls={calls}
        filter={filter}
        labels={labels}
        onFilterChange={onFilterChange}
      />
      <div className="relative min-w-0 basis-40 flex-1 sm:max-w-52 sm:flex-none">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          aria-label={labels.searchLabel}
          className="h-7 w-full rounded-lg border border-transparent bg-muted/55 pr-2.5 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus-visible:border-border focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={labels.searchPlaceholder}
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
        "inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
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
  label: LabelKey;
  alignRight?: boolean;
  withIcon?: boolean;
}[] = [
  { key: "name", label: "columnName", withIcon: true },
  { key: "size", label: "columnSize", alignRight: true },
  { key: "duration", label: "columnDuration", alignRight: true },
  { key: "start", label: "columnWaterfall" },
];

const COMPACT_COLS: readonly {
  key: NetworkSortKey;
  label: LabelKey;
  alignRight?: boolean;
  withIcon?: boolean;
}[] = [
  { key: "name", label: "columnName", withIcon: true },
  { key: "duration", label: "columnDuration", alignRight: true },
];

export function NetworkColumnHeader({
  sortKey,
  onToggleSort,
  compact,
  labels,
}: {
  sortKey: NetworkSortKey;
  onToggleSort: (key: NetworkSortKey) => void;
  compact: boolean;
  labels: ToolCallsNetworkLabels;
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
          label={labels[col.label]}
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
  view: NetworkView;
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

function WaterfallBarCell({
  call,
  left,
  width,
  reduced,
}: {
  call: NetworkCall;
  left: number;
  width: number;
  reduced: boolean;
}) {
  return (
    <span className="relative flex h-4 items-center">
      <span className="h-[1px] w-full bg-border/50" />
      <motion.span
        animate={{ width: `${width}%`, left: `${left}%` }}
        className={cn("absolute h-2.5 rounded-[3px]", getWaterfallBarClass(call))}
        initial={reduced ? false : { width: 0, left: `${left}%` }}
        transition={reduced ? { duration: 0 } : { duration: 0.28, ease: "easeOut" }}
      />
    </span>
  );
}

export function NetworkCallRow(props: NetworkCallRowProps) {
  const reduced = Boolean(useReducedMotion());
  const { call } = props;
  const duration = callDuration(call, props.now);
  const left = ((call.start - props.minStart) / props.span) * 100;
  const width = Math.min(100 - left, Math.max(3, (duration / props.span) * 100));
  const durationText =
    call.code && call.status === "failed" ? call.code : props.view.format(duration);

  return (
    <li data-slot="tool-calls-network-row" className="border-b border-border/45 last:border-b-0">
      <button
        aria-expanded={props.selected}
        className={cn(
          "grid w-full cursor-pointer items-center gap-2 px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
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
          <WaterfallBarCell call={call} left={left} width={width} reduced={reduced} />
        ) : null}
      </button>
    </li>
  );
}

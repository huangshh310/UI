import { cn } from "@matt-ui/utils";
import { ArrowUpDown, Search, Sparkles, Wrench } from "lucide-react";
import { useId } from "react";
import {
  callDuration,
  formatCallSize,
  formatDuration,
  matchesFilter,
} from "./tool-calls-network.helpers.js";
import type { NetworkFilterKey, NetworkSortKey } from "./tool-calls-network.helpers.js";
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
    <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
      <legend className="sr-only">按类型筛选调用</legend>
      {FILTER_OPTIONS.map((opt) => {
        const count = calls.filter((c) => matchesFilter(c, opt.key)).length;
        const active = filter === opt.key;
        return (
          <label
            className={cn(
              "relative inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs transition-colors focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-ring",
              active
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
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
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2.5">
      <FilterRadioGroup calls={calls} filter={filter} onFilterChange={onFilterChange} />
      <div className="relative min-w-40 flex-1 sm:max-w-56 sm:flex-none">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
        />
        <input
          aria-label="筛选调用"
          className="h-7 w-full rounded-md border border-border bg-background pr-2.5 pl-8 text-xs text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring"
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="筛选调用名称或智能体…"
          type="search"
          value={query}
        />
      </div>
    </div>
  );
}

function getBarColor(call: NetworkCall): string {
  if (call.status === "failed") return "bg-destructive";
  return call.kind === "llm" ? "bg-commit-release" : "bg-trail-strong";
}

export function NetworkOverviewStrip({
  calls,
  minStart,
  span,
  now,
}: {
  calls: readonly NetworkCall[];
  minStart: number;
  span: number;
  now: number;
}) {
  return (
    <div
      aria-hidden="true"
      className="relative h-7 w-full border-b border-border/80 bg-muted/25 px-3 py-1.5"
    >
      <div className="relative h-full w-full overflow-hidden rounded bg-muted/40">
        {calls.map((call, idx) => {
          const left = ((call.start - minStart) / span) * 100;
          const width = Math.max(1.5, (callDuration(call, now) / span) * 100);
          return (
            <span
              className={cn("absolute h-1 rounded-full opacity-85", getBarColor(call))}
              key={call.id}
              style={{ left: `${left}%`, width: `${width}%`, top: `${(idx % 3) * 33}%` }}
            />
          );
        })}
      </div>
    </div>
  );
}

export function NetworkColumnHeader({
  sortKey,
  onToggleSort,
}: {
  sortKey: NetworkSortKey;
  onToggleSort: (key: NetworkSortKey) => void;
}) {
  const cls = (key: NetworkSortKey) =>
    cn(
      "inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
      sortKey === key ? "text-foreground" : "text-muted-foreground hover:text-foreground",
    );
  return (
    <div className="grid grid-cols-[minmax(0,1.6fr)_68px_68px_minmax(96px,1.2fr)] items-center gap-2 border-b border-border/80 bg-muted/20 px-3 py-1.5">
      <button className={cls("name")} onClick={() => onToggleSort("name")} type="button">
        <span>名称</span>
        <ArrowUpDown aria-hidden="true" className="size-3" />
      </button>
      <button
        className={cn(cls("size"), "justify-end")}
        onClick={() => onToggleSort("size")}
        type="button"
      >
        <span>大小</span>
      </button>
      <button
        className={cn(cls("duration"), "justify-end")}
        onClick={() => onToggleSort("duration")}
        type="button"
      >
        <span>耗时</span>
      </button>
      <button className={cls("start")} onClick={() => onToggleSort("start")} type="button">
        <span>瀑布流</span>
      </button>
    </div>
  );
}

interface NetworkCallRowProps {
  call: NetworkCall;
  agentMap: ReadonlyMap<string, NetworkAgent>;
  selected: boolean;
  minStart: number;
  span: number;
  now: number;
  onSelect: () => void;
}

function CallNameCell({ call, agent }: { call: NetworkCall; agent?: NetworkAgent }) {
  const KindIcon = call.kind === "llm" ? Sparkles : Wrench;
  const iconTone = call.kind === "llm" ? "text-commit-release" : "text-trail-strong";
  return (
    <span className="flex min-w-0 items-center gap-2">
      <span aria-hidden="true" className={networkStatusDotVariants({ status: call.status })} />
      <KindIcon aria-hidden="true" className={cn("size-3.5 shrink-0", iconTone)} />
      <span className="min-w-0 flex-1 truncate font-medium text-foreground">{call.name}</span>
      {agent ? (
        <span className="hidden shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground sm:inline">
          {agent.name}
        </span>
      ) : null}
    </span>
  );
}

export function NetworkCallRow(props: NetworkCallRowProps) {
  const { call } = props;
  const duration = callDuration(call, props.now);
  const left = ((call.start - props.minStart) / props.span) * 100;
  const width = Math.min(100 - left, Math.max(2, (duration / props.span) * 100));
  const durationText = call.code && call.status === "failed" ? call.code : formatDuration(duration);

  return (
    <li className="border-b border-border/50 last:border-b-0">
      <button
        aria-expanded={props.selected}
        className={cn(
          "grid w-full cursor-pointer grid-cols-[minmax(0,1.6fr)_68px_68px_minmax(96px,1.2fr)] items-center gap-2 px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring",
          props.selected ? "bg-muted/70" : "hover:bg-muted/35",
        )}
        onClick={props.onSelect}
        type="button"
      >
        <CallNameCell agent={props.agentMap.get(call.agent)} call={call} />
        <span className="text-right text-[11px] tabular-nums text-muted-foreground">
          {formatCallSize(call)}
        </span>
        <span
          className={cn(
            "text-right text-[11px] tabular-nums",
            call.status === "failed" ? "font-medium text-destructive" : "text-foreground",
          )}
        >
          {durationText}
        </span>
        <span className="relative flex h-4 items-center">
          <span className="h-1.5 w-full rounded-full bg-muted/60" />
          <span
            className={cn("absolute h-2 rounded-full", getBarColor(call))}
            style={{ left: `${left}%`, width: `${width}%` }}
          />
        </span>
      </button>
    </li>
  );
}

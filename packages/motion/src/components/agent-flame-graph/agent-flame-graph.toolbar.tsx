import { cn } from "@matt-ui/utils";
import { ChevronRight, Play, Search, X } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import {
  FLAME_METRICS,
  type FlameFormats,
  type FlameFrame,
  type flameSearch,
} from "./agent-flame-graph.model.js";
import type { AgentFlameGraphLabels, FlameMetric } from "./agent-flame-graph.types.js";
import { flameButton } from "./agent-flame-graph.variants.js";
import { FlameIcon } from "./agent-flame-graph.icon.js";

interface MetricsProps {
  onBack: React.KeyboardEventHandler<HTMLElement>;
  metric: FlameMetric;
  setMetric: (key: FlameMetric) => void;
  labels: AgentFlameGraphLabels;
}
function MetricPicker({ metric, setMetric, onBack, labels }: MetricsProps) {
  const group = useId();
  return (
    <div
      role="radiogroup"
      aria-label={labels.metricGroup}
      className="flex h-7 shrink-0 rounded-lg bg-foreground/5 p-0.5 text-muted-foreground"
    >
      {FLAME_METRICS.map((key) => (
        <label
          key={key}
          className="relative flex min-w-0 cursor-pointer items-center justify-center rounded-md px-4 has-checked:bg-card has-checked:text-foreground has-checked:shadow-sm has-focus-visible:ring-2 has-focus-visible:ring-ring"
        >
          <input
            className="absolute inset-0 m-0 size-full cursor-pointer opacity-0"
            type="radio"
            name={group}
            checked={metric === key}
            onKeyDown={onBack}
            onChange={() => setMetric(key)}
          />
          {labels.metrics[key]}
        </label>
      ))}
    </div>
  );
}
interface PathProps {
  onBack: React.KeyboardEventHandler<HTMLElement>;
  path: FlameFrame[];
  labels: AgentFlameGraphLabels;
  zoom: (id: string | null) => void;
}
function FlamePath({ path, labels, zoom, onBack }: PathProps) {
  const navId = useId();
  return (
    <nav
      aria-label={`${labels.path} ${navId}`}
      className="flex min-w-0 items-center gap-1 text-muted-foreground"
    >
      {path.map(({ node }, index) => {
        const last = index === path.length - 1;
        return (
          <span
            key={node.id}
            className={cn("flex min-w-0 items-center gap-1", index === 0 && "shrink-0")}
          >
            {index === 1 && path.length > 2 && (
              <span data-ellipsis="" className="hidden items-center gap-1">
                <ChevronRight size={11} aria-hidden="true" />…
              </span>
            )}
            <span
              data-middle={(index > 0 && !last) || undefined}
              className="flex min-w-0 items-center gap-1"
            >
              {index > 0 && <ChevronRight size={11} className="shrink-0" aria-hidden="true" />}
              <button
                type="button"
                onKeyDown={onBack}
                aria-current={last ? "page" : undefined}
                className={cn(flameButton, "h-7 min-w-0 shrink px-1 aria-current:text-foreground")}
                onClick={() => zoom(index ? node.id : null)}
              >
                {index ? <FlameIcon node={node} /> : <Play size={10} aria-hidden="true" />}
                <span className="truncate">{index ? node.name : labels.root}</span>
              </button>
            </span>
          </span>
        );
      })}
    </nav>
  );
}
interface ToolbarProps extends PathProps, MetricsProps {
  title: ReactNode;
  formats: FlameFormats;
  query: string;
  setQuery: (next: string) => void;
  result: ReturnType<typeof flameSearch>;
}
type SearchState = ReturnType<typeof useFlameSearch>;
function GraphHeader({ props, state }: { props: ToolbarProps; state: SearchState }) {
  const { title, path, formats, labels } = props;
  const root = path[0]!;
  const { toggle, open, setOpen, close, input } = state;
  return (
    <div
      data-flame-top=""
      className="flex min-h-[66px] items-center justify-between gap-3 border-0 border-b border-solid border-border px-4 py-3"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-[13px] leading-[18px] font-medium">
          <span className="truncate">{title}</span>
          {root.status === "running" && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-sm bg-(--fg-blue)/10 px-1.5 text-xs font-normal text-(--fg-blue)">
              <span className="size-1.5 rounded-full bg-current" />
              {labels.live}
            </span>
          )}
        </div>
        <div className="truncate text-muted-foreground">
          {formats.time(root.time)} · {labels.tokens(formats.tokens(root.tokens))} ·{" "}
          {formats.cost(root.cost)}
        </div>
      </div>
      <button
        ref={toggle}
        data-open-search=""
        type="button"
        aria-label={labels.search}
        onKeyDown={props.onBack}
        aria-expanded={open}
        className={cn(flameButton, "hidden size-7 bg-muted")}
        onClick={() => {
          if (open) return close();
          setOpen(true);
          requestAnimationFrame(() => input.current?.focus());
        }}
      >
        <Search size={14} />
      </button>
      <MetricPicker {...props} />
    </div>
  );
}
function GraphSearch({ props, state }: { props: ToolbarProps; state: SearchState }) {
  const { query, setQuery, labels } = props;
  const { open, close, input } = state;
  return (
    <div
      data-search=""
      data-open={open || undefined}
      className="flex h-7 w-[200px] min-w-0 items-center gap-1.5 rounded-md border border-solid border-transparent bg-foreground/5 px-2 text-muted-foreground focus-within:border-border"
    >
      <Search size={14} className="shrink-0" aria-hidden="true" />
      <input
        ref={input}
        role="searchbox"
        aria-label={labels.search}
        placeholder={labels.searchPlaceholder}
        className="m-0 w-full min-w-0 appearance-none border-0 bg-transparent p-0 font-[inherit] text-xs text-foreground outline-none placeholder:text-muted-foreground"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") close();
        }}
      />
      {(query || open) && (
        <button
          type="button"
          className={cn(flameButton, "size-5")}
          aria-label={labels.clearSearch}
          onClick={close}
        >
          <X size={13} />
        </button>
      )}
    </div>
  );
}
function useFlameSearch(setQuery: ToolbarProps["setQuery"]) {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => {
    setQuery("");
    setOpen(false);
    toggle.current?.focus();
  };
  return { input, toggle, open, setOpen, close };
}
export function FlameToolbar(props: ToolbarProps) {
  const { path, result, metric, labels } = props;
  const state = useFlameSearch(props.setQuery);
  return (
    <>
      <GraphHeader props={props} state={state} />
      <div data-flame-tools="" className="flex h-11 items-center gap-2 px-3">
        <FlamePath {...props} />
        {path.length === 1 && !result && (
          <span data-hint="" className="truncate text-muted-foreground">
            {labels.zoomHint}
          </span>
        )}
        <output className="ml-auto shrink-0 text-muted-foreground">
          {result && labels.matches(result.matches.size, labels.metrics[metric], result.share)}
        </output>
        <GraphSearch props={props} state={state} />
      </div>
    </>
  );
}

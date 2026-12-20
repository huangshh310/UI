import { cn } from "@matt-ui/utils";
import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { StreamMark } from "./collaboration-stream.mark.js";
import type { CollaborationStreamLabels, StreamAgent } from "./collaboration-stream.types.js";
import { streamButton } from "./collaboration-stream.variants.js";

interface StreamTabsProps {
  label: string;
  agents: readonly StreamAgent[];
  live: boolean;
  active: string | null;
  labels: CollaborationStreamLabels;
  pick: (id: string | null) => void;
}

function useStreamEdges() {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState(0);
  const measure = useCallback(() => {
    const el = ref.current!;
    setEdges(
      Number(el.scrollLeft > 1) + 2 * Number(el.scrollWidth - el.scrollLeft - el.clientWidth > 1),
    );
  }, []);
  useLayoutEffect(() => {
    const el = ref.current!;
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    observer.observe(el.firstElementChild!);
    return () => observer.disconnect();
  }, [measure]);
  return { ref, edges, measure };
}

function cycleTab(event: KeyboardEvent<HTMLButtonElement>, index: number, total: number) {
  const positions: Record<string, number> = {
    ArrowRight: (index + 1) % total,
    ArrowLeft: (index + total - 1) % total,
    Home: 0,
    End: total - 1,
  };
  if (!Object.hasOwn(positions, event.key)) return;
  event.preventDefault();
  const tab = event.currentTarget.parentElement!.querySelectorAll("button")[positions[event.key]!]!;
  tab.focus({ preventScroll: true });
  tab.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  tab.click();
}

function AgentFilter({
  agent,
  index,
  total,
  options,
}: {
  agent: StreamAgent;
  index: number;
  total: number;
  options: StreamTabsProps;
}) {
  const id = index === 0 ? null : agent.id;
  const chosen = options.active === id;
  return (
    <button
      type="button"
      aria-pressed={chosen}
      tabIndex={chosen ? 0 : -1}
      title={agent.model ? `${agent.name} · ${agent.model}` : agent.name}
      className={cn(
        streamButton,
        "h-7 max-w-48 shrink-0 gap-[7px] rounded-md px-2 text-[12.5px] leading-4 whitespace-nowrap text-muted-foreground hover:bg-foreground/[.04] aria-pressed:bg-foreground/[.06] aria-pressed:text-foreground focus-visible:-outline-offset-2",
      )}
      onClick={() => options.pick(chosen ? null : id)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          options.pick(null);
          e.currentTarget.parentElement!.querySelector("button")?.focus();
          return;
        }
        cycleTab(e, index, total);
      }}
    >
      {id && <StreamMark id={id} agents={options.agents} size={12} />}
      <span className="truncate">{agent.name}</span>
    </button>
  );
}

export function StreamTabs(props: StreamTabsProps) {
  const { ref, edges, measure } = useStreamEdges();
  const tabs: StreamAgent[] = [
    { id: "all", name: props.labels.everyone },
    { id: "you", name: props.labels.self },
    ...props.agents,
  ];
  return (
    <div data-slot="stream-tabs" className="flex min-w-0 items-center gap-3 pb-1">
      <div
        ref={ref}
        onScroll={measure}
        className={cn(
          "min-w-0 flex-1 overflow-x-auto overscroll-x-contain [scrollbar-width:none]",
          edges & 1 && "mask-l-from-[calc(100%-16px)]",
          edges & 2 && "mask-r-from-[calc(100%-16px)]",
        )}
      >
        <div role="toolbar" aria-label={props.label} className="flex w-max gap-0.5">
          {tabs.map((agent, index) => (
            <AgentFilter
              key={agent.id}
              agent={agent}
              index={index}
              total={tabs.length}
              options={props}
            />
          ))}
        </div>
      </div>
      {props.live && (
        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-[oklch(from_var(--ui-info,var(--primary))_0.63_0.19_257)] motion-safe:animate-pulse" />
          {props.labels.live}
        </span>
      )}
    </div>
  );
}

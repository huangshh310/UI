import { cn } from "@matt-ui/utils";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { RelayPixelMark } from "./handoff-relay.glyph.js";
import type { RelayAgentSnapshot, RelayView } from "./handoff-relay.model.js";
import type { RelayEvent } from "./handoff-relay.types.js";
import { relayEndBadge } from "./handoff-relay.variants.js";

function RelayLogIcon({
  event,
  snap,
}: {
  event: RelayEvent;
  snap: RelayAgentSnapshot | undefined;
}) {
  if (event.logo) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-5.5 shrink-0 items-center justify-center overflow-hidden rounded-md bg-card text-muted-foreground ring-1 ring-border",
          event.logoFill && "p-0",
        )}
      >
        {event.logo}
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-5.5 shrink-0 items-center justify-center rounded-md bg-muted/70 ring-1 ring-border/70"
    >
      <RelayPixelMark
        agentId={event.agent}
        tone={snap?.tone ?? "blue"}
        status={snap?.status === "waiting" ? "waiting" : "done"}
        size="sm"
      />
    </span>
  );
}

function RelayLogText({
  event,
  agentById,
  view,
}: {
  event: RelayEvent;
  agentById: Map<string, RelayAgentSnapshot>;
  view: RelayView;
}) {
  if (event.to) {
    const fromName = agentById.get(event.agent)?.agent.name ?? event.agent;
    const toName = agentById.get(event.to)?.agent.name ?? event.to;
    return (
      <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
        <span className="shrink-0 font-medium text-foreground">{fromName}</span>
        <ArrowRight aria-hidden="true" className="size-3 shrink-0 text-muted-foreground" />
        <span className="sr-only">{view.labels.handoffToSr}</span>
        <span className="shrink-0 font-medium text-foreground">{toName}</span>
        <span className="truncate text-muted-foreground">{event.text}</span>
      </span>
    );
  }

  if (event.end) {
    const badge = relayEndBadge[event.end];
    return (
      <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate">
        <span
          className={cn(
            "inline-flex shrink-0 items-center rounded-md px-1.5 py-px text-[11px] leading-4 font-medium ring-1 ring-inset",
            badge.cls,
          )}
        >
          {view.labels.endStatus[event.end]}
        </span>
        <span className="truncate text-foreground">{event.text}</span>
      </span>
    );
  }

  return <span className="min-w-0 flex-1 truncate text-muted-foreground">{event.text}</span>;
}

export function RelayLogList({
  events,
  agentById,
  view,
}: {
  events: readonly RelayEvent[];
  agentById: Map<string, RelayAgentSnapshot>;
  view: RelayView;
}) {
  const scrollRef = useRef<HTMLElement | null>(null);
  const count = events.length;

  useEffect(() => {
    const el = scrollRef.current;
    if (el && count >= 0) el.scrollTop = el.scrollHeight;
  }, [count]);

  return (
    <section
      ref={scrollRef}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 纯滚动日志区必须支持键盘聚焦滚动（无障碍规范）
      tabIndex={0}
      aria-label={view.labels.logLabel}
      data-slot="relay-log"
      className="h-[176px] overflow-y-auto border-t border-border/80 px-4 py-2 outline-none [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <ol className="m-0 flex list-none flex-col gap-1 p-0">
        {events.map((ev, idx) => (
          <li
            key={`${ev.at}-${ev.agent}-${idx}`}
            data-slot="relay-log-item"
            className="flex min-h-[30px] items-center justify-between gap-2.5 text-[12.5px] leading-5"
          >
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <RelayLogIcon event={ev} snap={agentById.get(ev.agent)} />
              <RelayLogText event={ev} agentById={agentById} view={view} />
            </div>
            <span className="shrink-0 text-[11.5px] text-muted-foreground tabular-nums">
              {view.formatDuration(ev.at)}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

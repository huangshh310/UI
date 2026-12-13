"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type CSSProperties } from "react";
import { RecapCard, type RecapActions } from "./agent-recap.card.js";
import { RecapChart } from "./agent-recap.chart.js";
import {
  recapBoard,
  recapItems,
  recapPeriod,
  type RecapKind,
  type RecapPeriod,
} from "./agent-recap.model.js";
import type { AgentRecapProps, RecapEvent } from "./agent-recap.types.js";
import { agentRecapVariants, recapAnimations, recapKinds } from "./agent-recap.variants.js";

type Board = ReturnType<typeof recapBoard>;

interface RecapHeaderProps {
  heading: string;
  title: string;
  period: RecapPeriod;
  board: Board;
}

function RecapHeader({ heading, title, period, board }: RecapHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 text-muted-foreground">
      <div className="min-w-0">
        <h2
          className="m-0 text-[15px] leading-6 font-medium wrap-anywhere text-card-foreground"
          id={heading}
        >
          {title}
        </h2>
        <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
          <span>
            自{" "}
            <time dateTime={new Date(period.start).toISOString()}>
              {period.clock.format(period.start)}
            </time>{" "}
            起
          </span>
          <span className="rounded-sm bg-muted px-1.5 py-0.5 text-[11px] font-medium tabular-nums">
            {period.duration}
          </span>
        </div>
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
        {(["done", "needs", "failed"] as const).map((kind) => {
          const { label, icon: Icon } = recapKinds[kind];
          return (
            <span key={kind} className="inline-flex items-center gap-1 whitespace-nowrap">
              <Icon size={13} aria-hidden />
              <span className="font-medium text-card-foreground tabular-nums">
                {period.number.format(kind === "done" ? board.completed : board.counts[kind])}
              </span>
              {label}
            </span>
          );
        })}
      </div>
    </div>
  );
}

interface RecapLaneProps {
  kind: RecapKind;
  board: Board;
  actions: RecapActions;
  changed: ReadonlyMap<string, RecapKind>;
  number: Intl.NumberFormat;
}

function RecapLane({ kind, board, actions, changed, number }: RecapLaneProps) {
  const { label, icon: Icon } = recapKinds[kind];
  const items = board.lanes[kind];
  return (
    <div
      data-slot="recap-lane"
      className="min-w-0 rounded-2xl bg-muted/65 p-1 text-muted-foreground dark:bg-background/70"
    >
      <h3 className="m-0 flex h-8 items-center gap-2 px-2.5 text-xs font-medium">
        <Icon aria-hidden size={13} />
        {label}{" "}
        <span className="ml-auto rounded-md bg-foreground/5 px-1.5 py-0.5 text-[11px] tabular-nums">
          {number.format(board.counts[kind])}
        </span>
      </h3>
      {items.length ? (
        <ul className="m-0 grid list-none gap-1 p-0 text-card-foreground">
          {items.map((item) => (
            <RecapCard
              key={item.event.id}
              item={item}
              actions={actions}
              changed={changed.get(item.event.id) === kind}
              number={number}
            />
          ))}
        </ul>
      ) : (
        <p className="m-0 py-6 text-center">暂无{label}任务</p>
      )}
    </div>
  );
}

function useRecapState() {
  const [changed, setChanged] = useState(() => new Map<string, RecapKind>());
  const [hovered, hover] = useState<string | null>(null);
  const [focused, focus] = useState<string | null>(null);
  const [message, announce] = useState("");
  function toggle({ id, kind }: RecapEvent) {
    setChanged((previous) => {
      const next = new Map(previous);
      if (next.get(id) === kind) next.delete(id);
      else next.set(id, kind);
      return next;
    });
  }
  return {
    changed,
    active: hovered ?? focused,
    message,
    actions: { hover, focus, announce, toggle },
  };
}

function useRecapData(props: AgentRecapProps) {
  const [opened] = useState(Date.now);
  const {
    events,
    since,
    until = opened,
    title = "你离开期间",
    limit = 3,
    replay = 1800,
    locale = "zh-CN",
    onAction,
    onUndo,
    onRedo,
    className,
    style,
    ...rest
  } = props;
  const start = new Date(since).getTime();
  const end = Math.max(start, new Date(until).getTime());
  const period = useMemo(() => recapPeriod(start, end, locale), [start, end, locale]);
  const items = useMemo(() => recapItems(events, period, replay), [events, period, replay]);
  const { changed, active, message, actions } = useRecapState();
  const slots = Math.max(1, Math.floor(limit));
  const board = useMemo(() => recapBoard(items, changed, slots), [items, changed, slots]);
  return {
    items,
    title,
    board,
    changed,
    period,
    active,
    message,
    className,
    rest,
    replay,
    actions: { ...actions, onAction, onUndo, onRedo },
    style: {
      "--recap-replay": `${replay}ms`,
      "--recap-height": `${36 + slots * 94}px`,
      ...style,
    } as CSSProperties,
  };
}

export function AgentRecap(props: AgentRecapProps) {
  const heading = useId();
  const data = useRecapData(props);
  const { period, board, items, changed, active, actions } = data;
  return (
    <section
      data-slot="agent-recap"
      aria-labelledby={props["aria-label"] ? undefined : heading}
      data-replay={data.replay > 0}
      className={cn(agentRecapVariants, data.className)}
      style={data.style}
      {...data.rest}
    >
      {data.replay > 0 && <style>{recapAnimations}</style>}
      <RecapHeader heading={heading} title={data.title} period={period} board={board} />
      <RecapChart items={items} period={period} active={active} changed={changed} />
      <div className="grid grid-cols-1 gap-2 @min-[608px]:min-h-(--recap-height) @min-[608px]:grid-cols-3">
        {(["needs", "failed", "done"] as const).map((kind) => (
          <RecapLane
            key={kind}
            kind={kind}
            board={board}
            actions={actions}
            changed={changed}
            number={period.number}
          />
        ))}
      </div>
      <output aria-live="polite" className="sr-only">
        {data.message}
      </output>
    </section>
  );
}

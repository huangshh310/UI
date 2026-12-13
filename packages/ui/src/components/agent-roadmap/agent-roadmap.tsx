"use client";

import { cn } from "@matt-ui/utils";
import { useId, type CSSProperties } from "react";
import { RoadDetail } from "./agent-roadmap.detail.js";
import type { RoadLayout } from "./agent-roadmap.model.js";
import { useRoadNavigation, useRoadViewport } from "./agent-roadmap.state.js";
import { RoadAxis, RoadConnections, RoadTrack } from "./agent-roadmap.track.js";
import type { AgentRoadmapProps } from "./agent-roadmap.types.js";
import { agentRoadmapVariants, roadMotion, roadSurface } from "./agent-roadmap.variants.js";

function RoadHeader({ title, rows }: { title: string; rows: RoadLayout["rows"] }) {
  const late = rows.filter((row) => row.late > 0 && row.health !== "done").length;
  const waiting = rows.filter((row) => row.health === "waiting" || row.lane.needs).length;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
      <h2 className="m-0 mr-auto text-sm font-medium wrap-anywhere">{title}</h2>
      {late > 0 && <span className="text-destructive">{late} 项延期</span>}
      {waiting > 0 && <span className="text-muted-foreground">{waiting} 项待处理</span>}
    </div>
  );
}

type RoadView = ReturnType<typeof useRoadViewport>;
type RoadNavigation = ReturnType<typeof useRoadNavigation>;
interface RoadBodyProps {
  view: RoadView;
  nav: RoadNavigation;
  cardId: string;
}

function RoadBody({ view, nav, cardId }: RoadBodyProps) {
  const { viewport, calendar, layout, setScroll } = view;
  const { rows, width, height } = layout;
  return (
    <div
      ref={viewport}
      data-slot="road-scroll"
      data-scale={calendar.daily ? "day" : "week"}
      className="relative overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      onScroll={(event) => setScroll(event.currentTarget.scrollLeft)}
    >
      <div
        className="relative min-w-full overflow-clip"
        style={
          {
            width,
            height,
            "--road-links-delay": `calc(${Math.min(rows.length, 12)} * var(--ui-duration-instant) + var(--ui-duration-normal))`,
          } as CSSProperties
        }
      >
        <RoadAxis calendar={calendar} layout={layout} />
        <RoadConnections rows={rows} selected={nav.selected?.lane.id} />
        {rows.map((row) => (
          <RoadTrack
            key={row.lane.id}
            row={row}
            width={width}
            dimmed={!!nav.selected && nav.selected !== row}
            tabIndex={nav.active === row ? 0 : -1}
            aria-expanded={nav.selected === row}
            aria-controls={nav.selected === row ? cardId : undefined}
            onFocus={() => nav.focus(row)}
            onClick={() => nav.toggle(row)}
          />
        ))}
      </div>
    </div>
  );
}

function RoadOverlay({
  view,
  nav,
  cardId,
  onAction,
}: RoadBodyProps & Pick<AgentRoadmapProps, "onAction">) {
  const { width, scroll, layout, calendar } = view;
  const { selected, detailRef } = nav;
  return (
    <>
      {scroll > 1 && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-linear-to-r from-card from-30% to-transparent"
        />
      )}
      {scroll + width < layout.width - 1 && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-linear-to-l from-card from-30% to-transparent"
        />
      )}
      {selected && (
        <RoadDetail
          key={selected.lane.id}
          id={cardId}
          row={selected}
          today={calendar.today}
          ref={detailRef}
          areaHeight={layout.height}
          onAction={
            onAction &&
            ((lane) => {
              nav.returnFocus();
              onAction(lane);
            })
          }
          anchor={selected.startX - scroll}
        />
      )}
    </>
  );
}

export function AgentRoadmap({
  title = "路线图",
  lanes,
  from,
  to,
  today,
  onOpen,
  onAction,
  className,
  ...props
}: AgentRoadmapProps) {
  const cardId = useId();
  const view = useRoadViewport({ lanes, from, to, today });
  const nav = useRoadNavigation(view.layout, view.viewport, onOpen);
  const { rows } = view.layout;
  return (
    <div data-slot="agent-roadmap" className={cn(agentRoadmapVariants, className)} {...props}>
      <style>{roadMotion}</style>
      {title && <RoadHeader title={title} rows={rows} />}
      <div className={roadSurface} dir="ltr" onKeyDownCapture={nav.keyDown}>
        {rows.length ? (
          <>
            <RoadBody view={view} nav={nav} cardId={cardId} />
            <RoadOverlay view={view} nav={nav} cardId={cardId} onAction={onAction} />
          </>
        ) : (
          <p className="m-0 py-10 text-center text-muted-foreground">暂无排期</p>
        )}
      </div>
    </div>
  );
}

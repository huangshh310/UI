"use client";

import { useId, useMemo, useRef, useState, type RefObject } from "react";
import { cn } from "@matt-ui/utils";
import { MetroCanvas } from "./agent-metro-map.canvas.js";
import { MetroDetail, type MetroAnchor } from "./agent-metro-map.detail.js";
import {
  lineExtraText,
  metroLineColor,
  normalizeMetro,
  type NormalizedMetro,
} from "./agent-metro-map.model.js";
import { metroStates } from "./agent-metro-map.variants.js";
import type { AgentMetroMapProps, MetroLine, MetroSelection } from "./agent-metro-map.types.js";

interface OpenedMetro {
  selection: Exclude<MetroSelection, null>;
  anchor: MetroAnchor;
  trigger: HTMLElement;
}

function activeLineIds(
  opened: OpenedMetro | null,
  hoveredLine: string | null,
  metro: NormalizedMetro,
): Set<string> | null {
  if (opened) {
    if ("line" in opened.selection) return new Set([opened.selection.line.id]);
    const list = metro.stationLines.get(opened.selection.station.id) ?? [];
    return new Set(list.map((l) => l.id));
  }
  return hoveredLine ? new Set([hoveredLine]) : null;
}

function useMetroSelection(
  root: RefObject<HTMLElement | null>,
  onSelect: AgentMetroMapProps["onSelect"],
) {
  const [opened, setOpened] = useState<OpenedMetro | null>(null);
  const [hoveredLine, setHoveredLine] = useState<string | null>(null);
  function open(selection: Exclude<MetroSelection, null>, trigger: HTMLElement) {
    const host = root.current?.getBoundingClientRect();
    if (!host) return;
    const rect = trigger.getBoundingClientRect();
    const below = rect.bottom - host.top + 8;
    const top = below + 210 > host.height ? Math.max(8, rect.top - host.top - 210) : below;
    const left = Math.max(8, Math.min(rect.left - host.left, Math.max(8, host.width - 288)));
    setOpened({ selection, anchor: { top, left }, trigger });
    onSelect?.(selection);
  }
  function close() {
    opened?.trigger.focus();
    setOpened(null);
    onSelect?.(null);
  }
  const lineId = opened && "line" in opened.selection ? opened.selection.line.id : undefined;
  const stationId =
    opened && "station" in opened.selection ? opened.selection.station.id : undefined;
  return { opened, hoveredLine, setHoveredLine, lineId, stationId, open, close };
}

function MetroLegend(props: {
  metro: NormalizedMetro;
  focusLines: Set<string> | null;
  selectedLineId?: string;
  onHover: (id: string | null) => void;
  onSelect: (line: MetroLine, trigger: HTMLElement) => void;
}) {
  return (
    <div className={metroStates.legend}>
      {props.metro.lines.map((line, index) => {
        const color = metroLineColor(line, index);
        const dimmed = props.focusLines !== null && !props.focusLines.has(line.id);
        const selected = props.selectedLineId === line.id;
        return (
          <button
            key={line.id}
            type="button"
            aria-expanded={selected}
            className={cn(metroStates.chip, dimmed && "opacity-35", selected && "ring-2 ring-ring")}
            onMouseEnter={() => props.onHover(line.id)}
            onMouseLeave={() => props.onHover(null)}
            onClick={(event) => props.onSelect(line, event.currentTarget)}
          >
            <span
              aria-hidden="true"
              className="h-[3px] w-2.5 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span>{line.name}</span>
            {line.logo ? (
              <span aria-hidden="true" className="inline-flex shrink-0 [&_svg]:size-3.5">
                {line.logo}
              </span>
            ) : null}
            <span className="sr-only">，{lineExtraText(line, props.metro.stationMap)}</span>
          </button>
        );
      })}
    </div>
  );
}

export function AgentMetroMap({
  stations,
  lines,
  title = "智能体运行线路图",
  onApprove,
  onReject,
  onSelect,
  className,
  ...rest
}: AgentMetroMapProps) {
  const root = useRef<HTMLElement>(null);
  const instanceId = useId();
  const sel = useMetroSelection(root, onSelect);
  const metro = useMemo(() => normalizeMetro(stations, lines), [stations, lines]);
  const focusLines = activeLineIds(sel.opened, sel.hoveredLine, metro);
  return (
    <section
      ref={root}
      aria-label={`${title} ${instanceId}`}
      data-slot="agent-metro-map"
      className={cn(metroStates.shell, className)}
      {...rest}
    >
      <h2 className={metroStates.title}>{title}</h2>
      <MetroLegend
        metro={metro}
        focusLines={focusLines}
        selectedLineId={sel.lineId}
        onHover={sel.setHoveredLine}
        onSelect={(line, trigger) => sel.open({ line }, trigger)}
      />
      <MetroCanvas
        metro={metro}
        focusLines={focusLines}
        selectedStationId={sel.stationId}
        onSelectStation={(station, trigger) => sel.open({ station }, trigger)}
      />
      {sel.opened ? (
        <MetroDetail
          selection={sel.opened.selection}
          anchor={sel.opened.anchor}
          metro={metro}
          onApprove={onApprove}
          onReject={onReject}
          onClose={sel.close}
        />
      ) : null}
    </section>
  );
}

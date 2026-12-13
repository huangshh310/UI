import { useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { X } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { MetroPixelMark } from "./agent-metro-map.art.js";
import {
  lineStopIndex,
  metroLineColor,
  stationState,
  stationStateText,
  type DerivedStationState,
  type NormalizedMetro,
} from "./agent-metro-map.model.js";
import { metroStates } from "./agent-metro-map.variants.js";
import type {
  MetroLine,
  MetroSelection,
  MetroStation,
  MetroTool,
} from "./agent-metro-map.types.js";

export interface MetroAnchor {
  top: number;
  left: number;
}

const stateTones: Record<DerivedStationState, string> = {
  waiting: "bg-warning/15 text-warning",
  failed: "bg-destructive/15 text-destructive",
  current: "bg-(--metro-blue)/12 text-(--metro-blue)",
  passed: "bg-success/12 text-success",
  upcoming: "bg-muted text-muted-foreground",
};

function StationLinesList(props: { station: MetroStation; metro: NormalizedMetro }) {
  const passing = props.metro.stationLines.get(props.station.id) ?? [];
  if (passing.length === 0) return null;
  return (
    <div className="flex flex-col gap-1.5 border-t border-border/75 pt-2.5">
      {passing.map((line) => {
        const stopNo = line.stations.indexOf(props.station.id) + 1;
        const color = metroLineColor(line, props.metro.lines.indexOf(line));
        return (
          <div key={line.id} className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-2 font-medium text-foreground">
              <span
                aria-hidden="true"
                className="h-[3px] w-3 rounded-full"
                style={{ backgroundColor: color }}
              />
              <span>{line.name}</span>
            </span>
            <span className="tabular-nums text-[11px] text-muted-foreground">
              第 {stopNo} / {line.stations.length} 站
            </span>
          </div>
        );
      })}
    </div>
  );
}

function StationToolsList({ tools }: { tools?: MetroTool[] }) {
  if (!tools?.length) return null;
  return (
    <div className="flex flex-col gap-1 border-t border-border/75 pt-2">
      {tools.map((tool) => (
        <div
          key={tool.name}
          className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
        >
          {tool.logo ? <span className="shrink-0 [&_svg]:size-3.5">{tool.logo}</span> : null}
          <span className="font-medium text-foreground">{tool.name}</span>
          {tool.description ? <span className="truncate">– {tool.description}</span> : null}
        </div>
      ))}
    </div>
  );
}

function StationApprovalBar(props: {
  station: MetroStation;
  onApprove?: (station: MetroStation) => void;
  onReject?: (station: MetroStation) => void;
  onClose: () => void;
}) {
  if (props.station.status !== "waiting" || (!props.onApprove && !props.onReject)) return null;
  return (
    <div className="flex items-center gap-2 border-t border-border/75 pt-2.5">
      {props.onApprove ? (
        <button
          type="button"
          data-metro-approve=""
          className={cn(metroStates.action, "bg-primary text-primary-foreground hover:opacity-90")}
          onClick={() => {
            props.onApprove?.(props.station);
            props.onClose();
          }}
        >
          批准
        </button>
      ) : null}
      {props.onReject ? (
        <button
          type="button"
          className={cn(metroStates.action, "bg-muted text-foreground hover:bg-accent")}
          onClick={() => {
            props.onReject?.(props.station);
            props.onClose();
          }}
        >
          拒绝
        </button>
      ) : null}
    </div>
  );
}

function StationCardBody(props: {
  station: MetroStation;
  metro: NormalizedMetro;
  onApprove?: (station: MetroStation) => void;
  onReject?: (station: MetroStation) => void;
  onClose: () => void;
}) {
  const { station, metro } = props;
  const passing = metro.stationLines.get(station.id) ?? [];
  const state = stationState(station, passing);
  return (
    <>
      <div className="flex flex-wrap items-center gap-1.5 pr-5">
        {passing.length > 1 ? (
          <span className={cn(metroStates.badge, "bg-muted text-foreground")}>换乘站</span>
        ) : null}
        <span className={cn(metroStates.badge, stateTones[state])}>{stationStateText(state)}</span>
        {station.duration ? (
          <span className="text-[11px] tabular-nums text-muted-foreground">{station.duration}</span>
        ) : null}
      </div>
      <span className="text-sm font-semibold text-foreground">{station.label}</span>
      {station.detail ? (
        <p className="m-0 text-xs leading-4 text-muted-foreground">{station.detail}</p>
      ) : null}
      <StationLinesList station={station} metro={metro} />
      <StationToolsList tools={station.tools} />
      <StationApprovalBar
        station={station}
        onApprove={props.onApprove}
        onReject={props.onReject}
        onClose={props.onClose}
      />
    </>
  );
}

function LineStopRow(props: {
  label: string;
  color: string;
  reached: boolean;
  passedTrack: boolean;
  isCurrent: boolean;
  last: boolean;
}) {
  return (
    <li className="relative flex items-center gap-2.5 py-1">
      {!props.last ? (
        <span
          aria-hidden="true"
          className="absolute top-3.5 left-[4.5px] h-full w-[1.5px]"
          style={{ backgroundColor: props.color, opacity: props.passedTrack ? 1 : 0.25 }}
        />
      ) : null}
      <span
        aria-hidden="true"
        className="relative z-1 size-2.5 shrink-0 rounded-full bg-popover"
        style={{ border: "2px solid " + props.color, opacity: props.reached ? 1 : 0.35 }}
      />
      <span
        className={cn(
          "truncate text-xs",
          props.reached ? "font-medium text-foreground" : "text-muted-foreground",
        )}
      >
        {props.label}
      </span>
      {props.isCurrent ? (
        <span className="rounded bg-(--metro-blue)/12 px-1.5 py-0.5 text-[10px] font-medium text-(--metro-blue)">
          当前
        </span>
      ) : null}
    </li>
  );
}

function LineCardBody(props: { line: MetroLine; metro: NormalizedMetro }) {
  const { line, metro } = props;
  const color = metroLineColor(line, Math.max(0, metro.lines.indexOf(line)));
  const currentIdx = lineStopIndex(line);
  return (
    <>
      <div className="flex items-center gap-2 pr-5">
        <MetroPixelMark id={line.id} color={color} size={14} />
        <span className="text-sm font-semibold text-foreground">{line.name}</span>
      </div>
      {line.model ? (
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          {line.logo ? <span className="shrink-0 [&_svg]:size-3.5">{line.logo}</span> : null}
          <span>{line.model}</span>
        </div>
      ) : null}
      <ol className="m-0 flex list-none flex-col gap-0 border-t border-border/75 pt-2.5 pl-0">
        {line.stations.map((stopId, idx) => (
          <LineStopRow
            key={stopId}
            label={metro.stationMap.get(stopId)?.label ?? stopId}
            color={color}
            reached={idx <= currentIdx}
            passedTrack={idx < currentIdx}
            isCurrent={(line.status ?? "running") === "running" && idx === currentIdx}
            last={idx === line.stations.length - 1}
          />
        ))}
      </ol>
    </>
  );
}

function useDetailDismiss(
  panelRef: React.RefObject<HTMLDialogElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    const approve = panelRef.current?.querySelector<HTMLButtonElement>("[data-metro-approve]");
    if (approve) approve.focus();
    else panelRef.current?.focus();
    const onOutside = (event: PointerEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) onClose();
    };
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, [panelRef, onClose]);
}

function detailTitle(selection: Exclude<MetroSelection, null>): string {
  return "station" in selection
    ? selection.station.label + " 站点详情"
    : selection.line.name + " 线路详情";
}

export function MetroDetail(props: {
  selection: Exclude<MetroSelection, null>;
  anchor: MetroAnchor;
  metro: NormalizedMetro;
  onApprove?: (station: MetroStation) => void;
  onReject?: (station: MetroStation) => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDialogElement>(null);
  useDetailDismiss(panelRef, props.onClose);
  function keyDown(event: ReactKeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    props.onClose();
  }
  return (
    <dialog
      open
      ref={panelRef}
      tabIndex={-1}
      aria-label={detailTitle(props.selection)}
      style={{ top: props.anchor.top, left: props.anchor.left }}
      className={metroStates.panel}
      onKeyDown={keyDown}
    >
      <button
        type="button"
        aria-label="关闭详情"
        className="absolute top-2.5 right-2.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
        onClick={props.onClose}
      >
        <X aria-hidden="true" size={14} />
      </button>
      {"station" in props.selection ? (
        <StationCardBody
          station={props.selection.station}
          metro={props.metro}
          onApprove={props.onApprove}
          onReject={props.onReject}
          onClose={props.onClose}
        />
      ) : (
        <LineCardBody line={props.selection.line} metro={props.metro} />
      )}
    </dialog>
  );
}

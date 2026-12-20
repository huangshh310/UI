import { cn } from "@matt-ui/utils";
import {
  metroLineColor,
  stationState,
  stationStateText,
  type NormalizedMetro,
} from "./agent-metro-map.model.js";
import { metroStates } from "./agent-metro-map.variants.js";
import type {
  AgentMetroMapLabels,
  MetroStation,
  MetroStationState,
  MetroTool,
} from "./agent-metro-map.types.js";

const stateTones: Record<MetroStationState, string> = {
  waiting: "bg-warning/15 text-warning",
  failed: "bg-destructive/15 text-destructive",
  current: "bg-(--metro-blue)/12 text-(--metro-blue)",
  passed: "bg-success/12 text-success",
  upcoming: "bg-muted text-muted-foreground",
};

function StationLinesList(props: {
  station: MetroStation;
  metro: NormalizedMetro;
  labels: AgentMetroMapLabels;
}) {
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
              {props.labels.stopOf(stopNo, line.stations.length)}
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
  labels: AgentMetroMapLabels;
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
          {props.labels.approve}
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
          {props.labels.reject}
        </button>
      ) : null}
    </div>
  );
}

export function StationCardBody(props: {
  station: MetroStation;
  metro: NormalizedMetro;
  labels: AgentMetroMapLabels;
  onApprove?: (station: MetroStation) => void;
  onReject?: (station: MetroStation) => void;
  onClose: () => void;
}) {
  const { station, metro, labels } = props;
  const passing = metro.stationLines.get(station.id) ?? [];
  const state = stationState(station, passing);
  return (
    <>
      <div className="flex flex-wrap items-center gap-1.5 pr-5">
        {passing.length > 1 ? (
          <span className={cn(metroStates.badge, "bg-muted text-foreground")}>
            {labels.interchange}
          </span>
        ) : null}
        <span className={cn(metroStates.badge, stateTones[state])}>
          {stationStateText(state, labels)}
        </span>
        {station.duration ? (
          <span className="text-[11px] tabular-nums text-muted-foreground">{station.duration}</span>
        ) : null}
      </div>
      <span className="text-sm font-semibold text-foreground">{station.label}</span>
      {station.detail ? (
        <p className="m-0 text-xs leading-4 text-muted-foreground">{station.detail}</p>
      ) : null}
      <StationLinesList station={station} metro={metro} labels={labels} />
      <StationToolsList tools={station.tools} />
      <StationApprovalBar
        station={station}
        labels={labels}
        onApprove={props.onApprove}
        onReject={props.onReject}
        onClose={props.onClose}
      />
    </>
  );
}

import {
  useEffect,
  useLayoutEffect,
  useRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
} from "react";
import { X } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { MetroPixelMark } from "./agent-metro-map.art.js";
import { lineStopIndex, metroLineColor, type NormalizedMetro } from "./agent-metro-map.model.js";
import { StationCardBody } from "./agent-metro-map.station.js";
import { metroStates } from "./agent-metro-map.variants.js";
import type {
  AgentMetroMapLabels,
  MetroLine,
  MetroSelection,
  MetroStation,
} from "./agent-metro-map.types.js";

function LineStopRow(props: {
  label: string;
  color: string;
  reached: boolean;
  passedTrack: boolean;
  currentLabel?: string;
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
      {props.currentLabel ? (
        <span className="rounded bg-(--metro-blue)/12 px-1.5 py-0.5 text-[10px] font-medium text-(--metro-blue)">
          {props.currentLabel}
        </span>
      ) : null}
    </li>
  );
}

function LineCardBody(props: {
  line: MetroLine;
  metro: NormalizedMetro;
  labels: AgentMetroMapLabels;
}) {
  const { line, metro } = props;
  const color = metroLineColor(line, Math.max(0, metro.lines.indexOf(line)));
  const currentIdx = lineStopIndex(line);
  const running = (line.status ?? "running") === "running";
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
            currentLabel={running && idx === currentIdx ? props.labels.currentStop : undefined}
            last={idx === line.stations.length - 1}
          />
        ))}
      </ol>
    </>
  );
}

/** 详情卡相对根节点的位置：优先放在触发按钮下方，空间不足时翻到上方 */
function placePanel(panel: HTMLElement, host: HTMLElement, trigger: Element) {
  const box = host.getBoundingClientRect();
  const rect = trigger.getBoundingClientRect();
  const below = rect.bottom - box.top + 8;
  const top = below + 210 > box.height ? Math.max(8, rect.top - box.top - 210) : below;
  const left = Math.max(8, Math.min(rect.left - box.left, Math.max(8, box.width - 288)));
  panel.style.top = `${top}px`;
  panel.style.left = `${left}px`;
}

function useDetailPanel(
  panelRef: RefObject<HTMLDialogElement | null>,
  host: HTMLElement | null,
  triggerSelector: string,
  onClose: () => void,
) {
  const closeRef = useRef(onClose);
  useLayoutEffect(() => {
    closeRef.current = onClose;
  });
  useLayoutEffect(() => {
    const trigger = host?.querySelector(triggerSelector);
    if (panelRef.current && host && trigger) placePanel(panelRef.current, host, trigger);
  }, [panelRef, host, triggerSelector]);
  // 只在打开时聚焦一次；关闭回调经 ref 读取，避免父组件重渲染时反复抢占焦点
  useEffect(() => {
    const approve = panelRef.current?.querySelector<HTMLButtonElement>("[data-metro-approve]");
    if (approve) approve.focus();
    else panelRef.current?.focus();
    const onOutside = (event: PointerEvent) => {
      if (!panelRef.current?.contains(event.target as Node)) closeRef.current();
    };
    document.addEventListener("pointerdown", onOutside);
    return () => document.removeEventListener("pointerdown", onOutside);
  }, [panelRef]);
}

function detailTitle(
  selection: Exclude<MetroSelection, null>,
  labels: AgentMetroMapLabels,
): string {
  return "station" in selection
    ? labels.stationDetail(selection.station.label)
    : labels.lineDetail(selection.line.name);
}

const CloseButton = ({ label, onClose }: { label: string; onClose: () => void }) => (
  <button
    type="button"
    aria-label={label}
    className="absolute top-2.5 right-2.5 inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    onClick={onClose}
  >
    <X aria-hidden="true" size={14} />
  </button>
);

export function MetroDetail(props: {
  selection: Exclude<MetroSelection, null>;
  /** 根节点元素与触发按钮选择器：用于把详情卡定位到触发按钮旁 */
  host: HTMLElement | null;
  triggerSelector: string;
  metro: NormalizedMetro;
  labels: AgentMetroMapLabels;
  onApprove?: (station: MetroStation) => void;
  onReject?: (station: MetroStation) => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDialogElement>(null);
  useDetailPanel(panelRef, props.host, props.triggerSelector, props.onClose);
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
      data-slot="agent-metro-map-detail"
      aria-label={detailTitle(props.selection, props.labels)}
      className={metroStates.panel}
      onKeyDown={keyDown}
    >
      <CloseButton label={props.labels.closeDetail} onClose={props.onClose} />
      {"station" in props.selection ? (
        <StationCardBody
          station={props.selection.station}
          metro={props.metro}
          labels={props.labels}
          onApprove={props.onApprove}
          onReject={props.onReject}
          onClose={props.onClose}
        />
      ) : (
        <LineCardBody line={props.selection.line} metro={props.metro} labels={props.labels} />
      )}
    </dialog>
  );
}

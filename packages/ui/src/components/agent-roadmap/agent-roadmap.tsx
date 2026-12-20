"use client";

/**
 * AgentRoadmap：智能体任务排期。泳道由使用者提供（data，可经 adapter 转换），组件按日或周绘制进度、
 * 里程碑与依赖，详情中展示待办；待办操作经 onAction 交给使用者。数据区域支持加载 / 空 / 错误状态。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, type CSSProperties, type ReactNode } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { RoadDetail } from "./agent-roadmap.detail.js";
import { DEFAULT_AGENT_ROADMAP_LABELS, type RoadText } from "./agent-roadmap.labels.js";
import { formatRoadDate, roadDayDate, type RoadLayout } from "./agent-roadmap.model.js";
import { useRoadNavigation, useRoadViewport } from "./agent-roadmap.state.js";
import { RoadAxis, RoadConnections, RoadTrack } from "./agent-roadmap.track.js";
import type {
  AgentRoadmapBaseProps,
  AgentRoadmapItem,
  AgentRoadmapProps,
} from "./agent-roadmap.types.js";
import { agentRoadmapVariants, roadMotion, roadSurface } from "./agent-roadmap.variants.js";

interface RoadHeaderProps {
  titleId: string;
  title: ReactNode;
  rows: RoadLayout["rows"];
  text: RoadText;
}

function RoadHeader({ titleId, title, rows, text: { labels } }: RoadHeaderProps) {
  const late = rows.filter((row) => row.late > 0 && row.health !== "done").length;
  const waiting = rows.filter((row) => row.health === "waiting" || row.lane.needs).length;
  return (
    <div data-slot="road-header" className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3">
      <h2 id={titleId} className="m-0 mr-auto text-sm font-medium wrap-anywhere">
        {title}
      </h2>
      {late > 0 && <span className="text-destructive">{labels.lateCount(late)}</span>}
      {waiting > 0 && <span className="text-muted-foreground">{labels.waitingCount(waiting)}</span>}
    </div>
  );
}

type RoadView = ReturnType<typeof useRoadViewport>;
type RoadNavigation = ReturnType<typeof useRoadNavigation>;
interface RoadBodyProps {
  view: RoadView;
  nav: RoadNavigation;
  cardId: string;
  text: RoadText;
}

function RoadBody({ view, nav, cardId, text }: RoadBodyProps) {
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
        <RoadAxis calendar={calendar} layout={layout} text={text} />
        <RoadConnections rows={rows} selected={nav.selected?.lane.id} />
        {rows.map((row) => (
          <RoadTrack
            key={row.lane.id}
            row={row}
            width={width}
            text={text}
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
  text,
  onAction,
}: RoadBodyProps & Pick<AgentRoadmapBaseProps, "onAction">) {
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
          text={text}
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

const NO_LANES: AgentRoadmapItem[] = [];

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: AgentRoadmapProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    from: _from,
    to: _to,
    today: _today,
    formatDate: _formatDate,
    labels: _labels,
    onOpen: _onOpen,
    onAction: _onAction,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useRoadText({ labels, formatDate }: AgentRoadmapBaseProps): RoadText {
  return useMemo(() => {
    const format = formatDate ?? formatRoadDate;
    return {
      labels: { ...DEFAULT_AGENT_ROADMAP_LABELS, ...labels },
      date: (day: number) => format(roadDayDate(day)),
    };
  }, [labels, formatDate]);
}

export function AgentRoadmap<TSource = AgentRoadmapItem[]>(props: AgentRoadmapProps<TSource>) {
  const cardId = useId();
  const titleId = useId();
  const lanes = useAdaptedData(props) ?? NO_LANES;
  const text = useRoadText(props);
  const view = useRoadViewport({ lanes, from: props.from, to: props.to, today: props.today });
  const nav = useRoadNavigation(view.layout, view.viewport, props.onOpen);
  const { rows } = view.layout;
  const status = resolveDataStatus(props.status, rows.length === 0);
  const title = props.title === undefined ? "路线图" : props.title;
  return (
    <div
      aria-busy={status === "loading" || undefined}
      data-slot="agent-roadmap"
      data-status={status}
      className={cn(agentRoadmapVariants, props.className)}
      {...nativeDivProps(props)}
    >
      <style>{roadMotion}</style>
      {title && (
        <RoadHeader
          titleId={titleId}
          title={title}
          rows={status === "success" ? rows : []}
          text={text}
        />
      )}
      <div className={roadSurface} dir="ltr" onKeyDownCapture={nav.keyDown}>
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={text.labels}
        >
          <RoadBody view={view} nav={nav} cardId={cardId} text={text} />
          <RoadOverlay
            view={view}
            nav={nav}
            cardId={cardId}
            text={text}
            onAction={props.onAction}
          />
        </DataState>
      </div>
    </div>
  );
}

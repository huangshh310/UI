/**
 * DiffTimeline 的曲线图：叠加新增/删除面积曲线与净变化虚线、时间与数量刻度、
 * 悬停基线标记、实时游标、端点与差异浮层；整个图表是一个可键盘浏览的分组。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import type { FocusEvent, PointerEvent as ReactPointerEvent } from "react";
import { DiffGridLines, DiffXTicks, DiffYAxis } from "./diff-timeline.axis.js";
import type { PreparedTimeline } from "./diff-timeline.model.js";
import { DiffTimelinePopover } from "./diff-timeline.popover.js";
import type { TimelineInteraction } from "./diff-timeline.state.js";
import type { DiffTimelineLabels } from "./diff-timeline.types.js";
import { buildDiffChartGeometry, type DiffChartGeometry } from "./diff-timeline.utils.js";
import { DIFF_TIMELINE_CHART, DIFF_TIMELINE_FOCUS_RING } from "./diff-timeline.variants.js";

const { width: CHART_WIDTH, height: CHART_HEIGHT, samples: CHART_SAMPLES } = DIFF_TIMELINE_CHART;

const DiffChartDefs = ({ gradientId }: { gradientId: string }) => (
  <defs>
    <linearGradient id={`${gradientId}-add`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style={{ stopColor: "var(--dt-add)", stopOpacity: 0.2 }} />
      <stop offset="1" style={{ stopColor: "var(--dt-add)", stopOpacity: 0 }} />
    </linearGradient>
    <linearGradient id={`${gradientId}-del`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style={{ stopColor: "var(--dt-del)", stopOpacity: 0.14 }} />
      <stop offset="1" style={{ stopColor: "var(--dt-del)", stopOpacity: 0 }} />
    </linearGradient>
  </defs>
);

const STROKE_PROPS = {
  fill: "none",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  vectorEffect: "non-scaling-stroke",
} as const;

const DiffSeriesPaths = ({
  geometry,
  gradientId,
}: {
  geometry: DiffChartGeometry;
  gradientId: string;
}) => {
  if (!geometry.hasSeries) return null;
  return (
    <>
      <path d={geometry.addArea} fill={`url(#${gradientId}-add)`} />
      <path d={geometry.removeArea} fill={`url(#${gradientId}-del)`} />
      <path
        {...STROKE_PROPS}
        d={geometry.netLine}
        className="text-muted-foreground"
        stroke="currentColor"
        strokeWidth={1}
        strokeOpacity={0.65}
        strokeDasharray="3 3"
      />
      <path {...STROKE_PROPS} d={geometry.removeLine} style={{ stroke: "var(--dt-del)" }} />
      <path {...STROKE_PROPS} d={geometry.addLine} style={{ stroke: "var(--dt-add)" }} />
    </>
  );
};

const DiffChartSvg = ({
  timeline,
  geometry,
  gradientId,
}: {
  timeline: PreparedTimeline;
  geometry: DiffChartGeometry;
  gradientId: string;
}) => (
  <svg
    aria-hidden="true"
    focusable="false"
    viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
    preserveAspectRatio="none"
    className="pointer-events-none absolute inset-0 size-full overflow-visible"
  >
    <DiffChartDefs gradientId={gradientId} />
    <DiffGridLines timeline={timeline} />
    <DiffSeriesPaths geometry={geometry} gradientId={gradientId} />
  </svg>
);

const DOTTED_LINE = {
  backgroundImage:
    "repeating-linear-gradient(to bottom, color-mix(in oklab, currentColor 30%, transparent) 0 2px, transparent 2px 5px)",
  backgroundSize: "1px 100%",
};

const DiffBaselineMarks = ({
  timeline,
  hoveredFile,
}: {
  timeline: PreparedTimeline;
  hoveredFile: string | null;
}) => {
  if (!hoveredFile) return null;
  return (
    <>
      {timeline.visible
        .filter((edit) => edit.file === hoveredFile)
        .map((edit) => {
          const tone =
            edit.binary || edit.added === edit.removed
              ? "neutral"
              : edit.added > edit.removed
                ? "add"
                : "remove";
          return (
            <span
              key={edit.index}
              data-slot="diff-timeline-baseline-mark"
              data-kind={tone}
              className={cn(
                "pointer-events-none absolute z-10 size-[5px] -translate-x-1/2 -translate-y-1/2 rounded-full",
                tone === "add" && "bg-(--dt-add)",
                tone === "remove" && "bg-(--dt-del)",
                tone === "neutral" && "bg-muted-foreground/60",
              )}
              style={{
                left: `${Math.min(100, (edit.at / timeline.duration) * 100)}%`,
                top: CHART_HEIGHT,
              }}
            />
          );
        })}
    </>
  );
};

const DiffEndpoints = ({ geometry, live }: { geometry: DiffChartGeometry; live: boolean }) => {
  if (!geometry.hasSeries) return null;
  const dots = [
    { key: "added", top: geometry.endAddPercent, tone: "bg-(--dt-add)" },
    { key: "removed", top: geometry.endRemovePercent, tone: "bg-(--dt-del)" },
    { key: "net", top: geometry.endNetPercent, tone: "bg-muted-foreground/65" },
  ];
  return (
    <>
      {dots.map((dot) => (
        <span
          key={dot.key}
          aria-hidden="true"
          data-slot="diff-timeline-end"
          data-series={dot.key}
          data-live={live ? "true" : "false"}
          className={cn(
            "pointer-events-none absolute z-10 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-[1.5px] ring-card",
            dot.tone,
          )}
          style={{ left: `${geometry.endXPercent}%`, top: `${dot.top}%` }}
        />
      ))}
    </>
  );
};

const useChartGeometry = (timeline: PreparedTimeline): DiffChartGeometry =>
  useMemo(
    () =>
      buildDiffChartGeometry(
        timeline.visible,
        timeline.duration,
        timeline.chartElapsed,
        timeline.yScale.max,
        CHART_WIDTH,
        CHART_HEIGHT,
        CHART_SAMPLES,
      ),
    [timeline],
  );

interface DiffPlotStageProps {
  timeline: PreparedTimeline;
  live: boolean;
  geometry: DiffChartGeometry;
  gradientId: string;
  interaction: TimelineInteraction;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
  formatDuration?: (seconds: number) => string;
}

const DiffPlotStage = (props: DiffPlotStageProps) => {
  const { timeline, live, geometry, gradientId, interaction, labels } = props;
  const openEdit = interaction.openEdit;
  const guidePercent = openEdit ? Math.min(100, (openEdit.at / timeline.duration) * 100) : 0;
  return (
    <div data-slot="diff-timeline-plot" className="relative h-[156px]">
      <DiffChartSvg timeline={timeline} geometry={geometry} gradientId={gradientId} />
      {live ? (
        <span
          aria-hidden="true"
          data-slot="diff-timeline-cursor"
          className="pointer-events-none absolute top-0 h-full w-px text-foreground"
          style={{ left: `${geometry.endXPercent}%`, ...DOTTED_LINE }}
        />
      ) : null}
      {openEdit ? (
        <span
          aria-hidden="true"
          data-slot="diff-timeline-guide"
          className="pointer-events-none absolute top-0 h-full w-px text-foreground"
          style={{ left: `${guidePercent}%`, ...DOTTED_LINE }}
        />
      ) : null}
      <DiffBaselineMarks timeline={timeline} hoveredFile={interaction.hoveredFile} />
      <DiffEndpoints geometry={geometry} live={live} />
      <DiffTimelinePopover
        edit={openEdit}
        duration={timeline.duration}
        labels={labels}
        formatValue={props.formatValue}
        formatDuration={props.formatDuration}
      />
      {timeline.all.length === 0 ? (
        <p className="pointer-events-none absolute inset-0 m-0 grid place-items-center text-xs text-muted-foreground">
          {labels.waitingForChanges}
        </p>
      ) : null}
    </div>
  );
};

interface DiffTimelineChartProps {
  timeline: PreparedTimeline;
  live: boolean;
  agentName: string;
  interaction: TimelineInteraction;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
  formatDuration?: (seconds: number) => string;
}

const DiffTimelineChart = (props: DiffTimelineChartProps) => {
  const { timeline, live, agentName, interaction, labels } = props;
  const gradientId = `dt-${useId().replaceAll(":", "")}`;
  const geometry = useChartGeometry(timeline);
  const leaveChart = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(document.activeElement)) interaction.requestOpen(null);
  };
  const blurChart = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      interaction.requestOpen(null);
    }
  };
  return (
    <div className="grid grid-cols-[40px_minmax(0,1fr)] pr-4 pt-[22px] pb-1.5">
      <DiffYAxis timeline={timeline} formatValue={props.formatValue} />
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 图表分组是单一键盘与指针浏览控件，方向键逐条切换编辑 */}
      <div
        data-slot="diff-timeline-chart"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 图表分组使用 WAI-ARIA group；fieldset 会引入表单语义
        role="group"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Tab 聚焦图表后用方向键逐条浏览编辑
        tabIndex={0}
        aria-label={labels.chartAria(agentName)}
        className={cn("relative rounded-sm", DIFF_TIMELINE_FOCUS_RING)}
        onKeyDown={interaction.handleKeyDown}
        onPointerMove={interaction.handlePointer}
        onPointerEnter={interaction.handlePointer}
        onPointerLeave={leaveChart}
        onBlur={blurChart}
      >
        <DiffPlotStage
          timeline={timeline}
          live={live}
          geometry={geometry}
          gradientId={gradientId}
          interaction={interaction}
          labels={labels}
          formatValue={props.formatValue}
          formatDuration={props.formatDuration}
        />
        <DiffXTicks timeline={timeline} formatDuration={props.formatDuration} />
      </div>
    </div>
  );
};

export { DiffTimelineChart };

"use client";

/**
 * Waterfall：智能体多步调用耗时火焰图与嵌套追踪瀑布流。数据由使用者提供（data，可经 adapter 转换），
 * 数据区域支持加载 / 空 / 错误状态，标题与展开控制栏在各状态下保持可见。
 * 遵循 WAI-ARIA treegrid 键盘导航规范，支持嵌套调用展开、里程碑标记与时间窗口缩放。
 */
import { cn } from "@matt-ui/utils";
import {
  Waterfall as SdkWaterfall,
  WaterfallAxis,
  WaterfallBar,
  WaterfallCell,
  WaterfallColumnHeader,
  WaterfallHeaderRow,
  WaterfallIndicator,
  WaterfallMark,
  WaterfallRow,
  WaterfallRowHeader,
  WaterfallTick,
  type WaterfallController,
} from "@ui-sdk/react/waterfall";
import { ChevronRight, ChevronsDownUp, ChevronsUpDown } from "lucide-react";
import type { ReactNode } from "react";
import { useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { nativeShellProps, useWaterfallModel, type WaterfallModel } from "./waterfall-1-helpers.js";
import type {
  WaterfallBaseProps,
  WaterfallItem,
  WaterfallLabels,
  WaterfallMilestone,
  WaterfallProps,
  WaterfallSpanTone,
} from "./waterfall.types.js";
import {
  DEFAULT_WATERFALL_LABELS,
  WATERFALL_BAR_CELL_CLASS,
  WATERFALL_CONTROL_BTN_CLASS,
  WATERFALL_HEADER_ROW_CLASS,
  WATERFALL_INDICATOR_CLASS,
  WATERFALL_MARK_CLASS,
  WATERFALL_META_CELL_CLASS,
  WATERFALL_ROW_CLASS,
  WATERFALL_ROW_HEADER_CLASS,
  WATERFALL_SHELL_CLASS,
  WATERFALL_TICK_CLASS,
  WATERFALL_TOOLBAR_CLASS,
  WATERFALL_TONE_BAR_CLASS,
  waterfallGridVariants,
} from "./waterfall.variants.js";

const WaterfallToolbar = ({
  title,
  showControls,
  disabled,
  controller,
  labels,
}: {
  title?: ReactNode;
  showControls?: boolean;
  disabled: boolean;
  controller: WaterfallController;
  labels: WaterfallLabels;
}) => {
  if (!title && !showControls) return null;
  return (
    <div data-slot="waterfall-toolbar" className={WATERFALL_TOOLBAR_CLASS}>
      <span className="text-xs font-semibold text-foreground">{title ?? labels.title}</span>
      {showControls && (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={disabled}
            onClick={() => controller.expandAll()}
            className={WATERFALL_CONTROL_BTN_CLASS}
          >
            <ChevronsUpDown aria-hidden="true" className="size-3.5 text-muted-foreground" />
            {labels.expandAll}
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => controller.collapseAll()}
            className={WATERFALL_CONTROL_BTN_CLASS}
          >
            <ChevronsDownUp aria-hidden="true" className="size-3.5 text-muted-foreground" />
            {labels.collapseAll}
          </button>
        </div>
      )}
    </div>
  );
};

const WaterfallTableHeader = ({
  hasMeta,
  labels,
  maxTicks,
  milestones,
}: {
  hasMeta: boolean;
  labels: WaterfallLabels;
  maxTicks?: number;
  milestones?: WaterfallMilestone[];
}) => (
  <WaterfallHeaderRow
    className={cn(waterfallGridVariants({ hasMeta }), WATERFALL_HEADER_ROW_CLASS)}
  >
    <WaterfallColumnHeader className="px-3 py-2">{labels.nameColumn}</WaterfallColumnHeader>
    {hasMeta && (
      <WaterfallColumnHeader className="px-2.5 py-2 text-right">
        {labels.metaColumn}
      </WaterfallColumnHeader>
    )}
    <WaterfallColumnHeader
      className={cn(
        "relative overflow-hidden px-3 pr-14",
        milestones && milestones.length > 0 ? "h-10" : "h-7",
      )}
    >
      <span className="sr-only">{labels.timelineColumn}</span>
      <WaterfallAxis maxTicks={maxTicks ?? 4} className="relative h-full w-full">
        {(state) =>
          state.ticks.map((t) => (
            <WaterfallTick key={t.time} time={t.time} className={WATERFALL_TICK_CLASS} />
          ))
        }
      </WaterfallAxis>
      {milestones?.map((m) => (
        <WaterfallMark key={`${m.time}-${m.label}`} time={m.time} className={WATERFALL_MARK_CLASS}>
          {m.label}
        </WaterfallMark>
      ))}
    </WaterfallColumnHeader>
  </WaterfallHeaderRow>
);

const WaterfallFlameBar = ({
  tone,
  durationText,
}: {
  tone: WaterfallSpanTone;
  durationText: string;
}) => (
  <WaterfallBar className={WATERFALL_BAR_CELL_CLASS}>
    <span
      aria-hidden="true"
      className="pointer-events-none relative h-4 w-full rounded-sm bg-muted/50"
    >
      <span
        className={cn(
          "absolute inset-y-0.5 left-(--waterfall-start) w-(--waterfall-size) min-w-1 rounded-xs transition-all duration-(--ui-duration-fast)",
          WATERFALL_TONE_BAR_CLASS[tone],
        )}
      />
    </span>
    <span
      aria-hidden="true"
      className="ml-2 w-12 shrink-0 text-right font-mono text-[11px] text-muted-foreground"
    >
      {durationText}
    </span>
  </WaterfallBar>
);

const WaterfallSpanRow = ({
  span,
  hasMeta,
  formatMs,
  noMeta,
}: {
  span: WaterfallItem;
  hasMeta: boolean;
  formatMs: (ms: number) => string;
  noMeta: string;
}) => {
  const hasChildren = Boolean(span.children && span.children.length > 0);
  return (
    <WaterfallRow
      value={span.value}
      className={cn(waterfallGridVariants({ hasMeta }), WATERFALL_ROW_CLASS)}
    >
      <WaterfallRowHeader className={WATERFALL_ROW_HEADER_CLASS}>
        {hasChildren ? (
          <WaterfallIndicator className={WATERFALL_INDICATOR_CLASS}>
            <ChevronRight aria-hidden="true" className="size-3.5" />
          </WaterfallIndicator>
        ) : (
          <span aria-hidden="true" className="inline-block size-4 shrink-0" />
        )}
        <span className="truncate">{span.label}</span>
      </WaterfallRowHeader>
      {hasMeta && (
        <WaterfallCell className={WATERFALL_META_CELL_CLASS}>{span.meta ?? noMeta}</WaterfallCell>
      )}
      <WaterfallFlameBar tone={span.tone ?? "default"} durationText={formatMs(span.duration)} />
    </WaterfallRow>
  );
};

/** 成功态的树表：表头、刻度、里程碑与可见行 */
const WaterfallTable = ({
  props,
  m,
  labels,
}: {
  props: WaterfallBaseProps;
  m: WaterfallModel;
  labels: WaterfallLabels;
}) => (
  <SdkWaterfall
    aria-label={props.ariaLabel ?? (typeof props.title === "string" ? props.title : labels.region)}
    items={m.sdkItems}
    controller={m.controller}
    range={props.range}
    value={props.value}
    defaultValue={props.defaultValue}
    expanded={m.activeExpanded}
    format={m.formatMs}
    onValueChange={(next) => props.onValueChange?.(next, next ? m.spanLookup.get(next) : undefined)}
    onExpandedChange={(next) => {
      if (props.expanded === undefined) m.setInnerExpanded(next);
      props.onExpandedChange?.(next);
    }}
    className="flex w-full flex-col outline-none"
  >
    <WaterfallTableHeader
      hasMeta={m.hasMeta}
      labels={labels}
      maxTicks={props.maxTicks}
      milestones={props.milestones}
    />
    {m.rows.map(({ item }) => {
      const span = m.spanLookup.get(item.value);
      if (!span) return null;
      return (
        <WaterfallSpanRow
          key={span.value}
          span={span}
          hasMeta={m.hasMeta}
          formatMs={m.formatMs}
          noMeta={labels.noMeta}
        />
      );
    })}
  </SdkWaterfall>
);

export function Waterfall<TSource = WaterfallItem[]>(props: WaterfallProps<TSource>) {
  const items = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !items || items.length === 0);
  const m = useWaterfallModel({ ...props, items });
  const labels = useMemo(() => ({ ...DEFAULT_WATERFALL_LABELS, ...props.labels }), [props.labels]);

  return (
    <div
      data-slot="waterfall-shell"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(WATERFALL_SHELL_CLASS, props.className)}
      {...nativeShellProps(props)}
    >
      <WaterfallToolbar
        title={props.title}
        showControls={props.showControls}
        disabled={status !== "success"}
        controller={m.controller}
        labels={labels}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
      >
        <WaterfallTable props={props} m={m} labels={labels} />
      </DataState>
    </div>
  );
}

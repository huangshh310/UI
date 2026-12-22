// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DiffTimeline：用叠加面积曲线与逐文件差异条展示一次智能体运行的编辑轨迹。
 * 业务数据由使用者通过 data 与可选 adapter 提供，非成功态保持顶栏框架可见。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { File, FileCode2, FileImage } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const diffTimelineVariants = cva(
  [
    "@container box-border w-full min-w-0 rounded-xl border border-solid border-border/40 bg-card",
    "font-sans text-[13px] leading-[18px] text-card-foreground shadow-sm",
    "dark:border-border [&_*]:box-border",
    "[--dt-add:var(--ui-kept,var(--kept))]",
    "[--dt-del:var(--ui-destructive,var(--destructive))]",
  ].join(" "),
  {
    variants: {},
    defaultVariants: {},
  },
);

/** 图表区域的键盘焦点环，偏移色与卡片背景一致 */
export const DIFF_TIMELINE_FOCUS_RING =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card";

/** 列表滚动区焦点环 */
export const DIFF_TIMELINE_SCROLL_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** 轻量统计徽标：新增 / 删除各用语义色 */
export const DIFF_TIMELINE_BADGE =
  "inline-flex h-5 shrink-0 items-center rounded-[5px] px-1.5 text-xs leading-none font-medium tabular-nums";

/** 像素标记的六种语义色调，由 agent.id 稳定选取 */
export const DIFF_TIMELINE_MARK_TONES = [
  "bg-trail",
  "bg-kept",
  "bg-warning",
  "bg-context-file",
  "bg-context-user",
  "bg-info",
] as const;

/** 图表几何常量（用户单位；线宽通过 non-scaling-stroke 保持像素级清晰） */
export const DIFF_TIMELINE_CHART = {
  width: 1000,
  height: 156,
  rowHeight: 30,
  popoverWidth: 236,
  samples: 200,
} as const;

/** 动效只在用户未要求减少动态效果时启用；容器查询与尾线过渡在组件内另附降级 */
export const DIFF_TIMELINE_MOTION = `
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-dt-twinkle {
    0%, 100% { opacity: var(--dt-on, 1); }
    50% { opacity: 0.25; }
  }
  @keyframes matt-dt-halo {
    0% { transform: scale(1); opacity: 0.55; }
    72%, 100% { transform: scale(2.35); opacity: 0; }
  }
  @keyframes matt-dt-row-in {
    from { transform: translateY(6px); }
    to { transform: none; }
  }
  @keyframes matt-dt-bar-grow {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }
  @keyframes matt-dt-piece-in {
    from { transform: scaleX(0); }
    to { transform: scaleX(1); }
  }
  @keyframes matt-dt-pop {
    from { opacity: 0; transform: translateY(3px) scale(0.985); }
    to { opacity: 1; transform: none; }
  }
  [data-slot="diff-timeline-mark"][data-live="true"] i {
    animation: matt-dt-twinkle calc(var(--ui-duration-slow) * 5) ease-in-out infinite;
    animation-delay: calc(var(--dt-i, 0) * var(--ui-duration-fast));
  }
  [data-slot="diff-timeline-end"][data-live="true"]::after {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 9999px;
    background: inherit;
    animation: matt-dt-halo calc(var(--ui-duration-slow) * 4) ease-out infinite;
  }
  [data-slot="diff-timeline-file"] {
    animation: matt-dt-row-in var(--ui-duration-slow) var(--ui-ease-out);
  }
  [data-slot="diff-timeline-bar"] {
    transform-origin: left center;
    animation: matt-dt-bar-grow var(--ui-duration-slow) var(--ui-ease-out);
  }
  [data-slot="diff-timeline-bar-piece"] {
    transform-origin: left center;
    animation: matt-dt-piece-in var(--ui-duration-normal) var(--ui-ease-out);
  }
  [data-slot="diff-timeline-popover-body"] {
    animation: matt-dt-pop var(--ui-duration-fast) var(--ui-ease-out);
  }
}
`;
/** 差异行的类型 */
export type DiffTimelineLineType = "add" | "remove" | "context";

/** 一条可选的差异行，悬停或键盘浏览编辑时展示 */
export interface DiffTimelineLine {
  type: DiffTimelineLineType;
  content: string;
}

/** 一次文件编辑：at 为距运行开始的秒数 */
export interface DiffEdit {
  at: number;
  file: string;
  added: number;
  removed: number;
  diff?: DiffTimelineLine[];
}

/** 执行本次运行的代理；id 用于生成稳定的像素标记 */
export interface DiffTimelineAgent {
  id: string;
  name: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface DiffTimelineData {
  /** 全部编辑；时间轴比例尺由全部编辑推导，播放过程中不会回缩 */
  edits: readonly DiffEdit[];
  /** 可选代理信息，可被顶层 agent 属性覆盖 */
  agent?: DiffTimelineAgent;
  /** 可选上下文文本，可被顶层 context 属性覆盖 */
  context?: string;
  /** 可选已进行秒数，可被顶层 elapsed 属性覆盖 */
  elapsed?: number;
  /** 可选时间轴总长度（秒），可被顶层 duration 属性覆盖 */
  duration?: number;
  /** 可选实时写入状态，可被顶层 live 属性覆盖 */
  live?: boolean;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DiffTimelineLabels extends DataStateLabels {
  defaultAgent: string;
  editingPrefix: string;
  waitingForFirstEdit: string;
  noEditsYet: string;
  doneSummary: (count: number, clock: string) => string;
  acrossFiles: (count: number) => string;
  added: string;
  removed: string;
  net: string;
  changedLines: string;
  filesLabel: string;
  binary: string;
  waitingForChanges: string;
  noFileChanges: string;
  chartAria: (agentName: string) => string;
}

export interface DiffTimelineBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  /** 代理身份与显示名；省略时取 data.agent 或 labels.defaultAgent */
  agent?: DiffTimelineAgent;
  /** 名称后的安静上下文文本，例如 PR 编号 */
  context?: string;
  /** 运行已进行的秒数；缺省为 data.elapsed 或最后一次编辑的时间 */
  elapsed?: number;
  /** 仍在写入：像素标记闪烁、曲线端点呼吸、状态行播报当前文件 */
  live?: boolean;
  /** 时间轴总长度（秒）；缺省为 data.duration 或运行时长向上取整到整分钟 */
  duration?: number;
  /** 文件列表滚动前显示的行数，卡片高度保持不变 */
  maxRows?: number;
  /** 受控打开的编辑在 edits 数组中的索引；null 表示关闭 */
  openEdit?: number | null;
  /** 非受控模式下初始打开的编辑索引 */
  defaultOpenEdit?: number | null;
  /** 打开或关闭编辑时触发；关闭时为 null */
  onOpenEditChange?: (index: number | null) => void;
  /** 覆盖行数/刻度数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖时长（秒）格式化 */
  formatDuration?: (seconds: number) => string;
  /** 覆盖组件内部文案与状态文案 */
  labels?: Partial<DiffTimelineLabels>;
}

export type DiffTimelineProps<TSource = DiffTimelineData> = DiffTimelineBaseProps &
  DataSourceProps<DiffTimelineData, TSource>;
const DiffYAxis = ({
  timeline,
  formatValue,
}: {
  timeline: PreparedTimeline;
  formatValue?: (value: number) => string;
}) => (
  <div className="relative h-[156px] text-right text-[11px] leading-4 text-muted-foreground tabular-nums">
    {timeline.yScale.ticks.map((value) => (
      <span
        key={value}
        className="absolute right-2.5 -translate-y-1/2"
        style={{ top: `${(1 - value / timeline.yScale.max) * 100}%` }}
      >
        {formatValue ? formatValue(value) : formatAxisValue(value)}
      </span>
    ))}
  </div>
);

const DiffGridLines = ({ timeline }: { timeline: PreparedTimeline }) => (
  <>
    {timeline.yScale.ticks.map((value) => {
      const y = 0.5 + (1 - value / timeline.yScale.max) * (DIFF_TIMELINE_CHART.height - 1);
      const base = value === 0;
      return (
        <line
          key={value}
          x1="0"
          x2={DIFF_TIMELINE_CHART.width}
          y1={y}
          y2={y}
          className="text-foreground"
          stroke="currentColor"
          strokeOpacity={base ? 0.13 : 0.08}
          strokeWidth={1}
          strokeDasharray={base ? undefined : "2 4"}
          vectorEffect="non-scaling-stroke"
        />
      );
    })}
  </>
);

const DiffXTicks = ({
  timeline,
  formatDuration,
}: {
  timeline: PreparedTimeline;
  formatDuration?: (seconds: number) => string;
}) => (
  <div className="relative mt-1.5 h-4 text-[11px] leading-4 text-muted-foreground tabular-nums">
    {timeline.xTicks.map((tick, index) => {
      const first = index === 0;
      const last = index === timeline.xTicks.length - 1;
      const percent = Math.min(100, (tick / timeline.duration) * 100);
      return (
        <span
          key={tick}
          className={cn(
            "absolute top-0 whitespace-nowrap",
            first ? "left-0" : last ? "right-0" : "-translate-x-1/2",
          )}
          style={first || last ? undefined : { left: `${percent}%` }}
        >
          {formatDuration ? formatDuration(tick) : formatClock(tick)}
        </span>
      );
    })}
  </div>
);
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
interface PreparedEdit {
  index: number;
  at: number;
  file: string;
  folder: string;
  base: string;
  kind: DiffFileKind;
  added: number;
  removed: number;
  diff: DiffTimelineLine[];
  cumulativeAdded: number;
  cumulativeRemoved: number;
  binary: boolean;
}

interface FileAggregate {
  file: string;
  folder: string;
  base: string;
  kind: DiffFileKind;
  added: number;
  removed: number;
  binary: boolean;
  edits: PreparedEdit[];
}

interface PreparedTimeline {
  all: PreparedEdit[];
  visible: PreparedEdit[];
  files: FileAggregate[];
  totals: { added: number; removed: number; net: number; files: number };
  elapsed: number;
  duration: number;
  chartElapsed: number;
  maxValue: number;
  yScale: { max: number; step: number; ticks: number[] };
  xTicks: number[];
  currentFile?: string;
}

const safeCount = (value: number): number =>
  Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;

const safeTime = (value: number): number => (Number.isFinite(value) ? Math.max(0, value) : 0);

const normalizeEdits = (edits: readonly DiffEdit[]): PreparedEdit[] => {
  const normalized = edits.map((edit, index) => {
    const at = safeTime(edit.at);
    const added = safeCount(edit.added);
    const removed = safeCount(edit.removed);
    const path = splitFilePath(edit.file);
    const diff = Array.isArray(edit.diff)
      ? edit.diff.filter((line) => line && typeof line.content === "string")
      : [];
    return {
      index,
      at,
      file: edit.file || path.folder + path.base,
      folder: path.folder,
      base: path.base,
      kind: resolveFileKind(edit.file),
      added,
      removed,
      diff,
      cumulativeAdded: 0,
      cumulativeRemoved: 0,
      binary: added === 0 && removed === 0,
    };
  });
  normalized.sort((a, b) => a.at - b.at || a.index - b.index);
  let added = 0;
  let removed = 0;
  for (const edit of normalized) {
    added += edit.added;
    removed += edit.removed;
    edit.cumulativeAdded = added;
    edit.cumulativeRemoved = removed;
  }
  return normalized;
};

const aggregateFiles = (visible: readonly PreparedEdit[]): FileAggregate[] => {
  const byFile = new Map<string, FileAggregate>();
  for (const edit of visible) {
    const existing = byFile.get(edit.file);
    if (!existing) {
      byFile.set(edit.file, {
        file: edit.file,
        folder: edit.folder,
        base: edit.base,
        kind: edit.kind,
        added: edit.added,
        removed: edit.removed,
        binary: edit.binary,
        edits: [edit],
      });
      continue;
    }
    existing.added += edit.added;
    existing.removed += edit.removed;
    existing.binary = existing.added === 0 && existing.removed === 0;
    existing.edits.push(edit);
  }
  return [...byFile.values()];
};

function prepareDiffTimeline(
  edits: readonly DiffEdit[],
  elapsedInput?: number,
  durationInput?: number,
): PreparedTimeline {
  const all = normalizeEdits(edits);
  const lastAt = all.at(-1)?.at ?? 0;
  const elapsed = Number.isFinite(elapsedInput) ? safeTime(elapsedInput as number) : lastAt;
  const runDuration = Math.max(60, Math.ceil(lastAt / 60) * 60);
  const explicit =
    Number.isFinite(durationInput) && (durationInput as number) > 0
      ? (durationInput as number)
      : runDuration;
  const duration = Math.max(explicit, lastAt, 1);
  const visible = all.filter((edit) => edit.at <= elapsed);
  const files = aggregateFiles(visible);
  const added = visible.reduce((sum, edit) => sum + edit.added, 0);
  const removed = visible.reduce((sum, edit) => sum + edit.removed, 0);
  const maxValue = all.reduce(
    (max, edit) => Math.max(max, edit.cumulativeAdded, edit.cumulativeRemoved),
    0,
  );
  return {
    all,
    visible,
    files,
    totals: { added, removed, net: added - removed, files: files.length },
    elapsed,
    duration,
    chartElapsed: Math.min(elapsed, duration),
    maxValue,
    yScale: resolveNiceScale(maxValue),
    xTicks: resolveTimeTicks(duration),
    currentFile: visible.at(-1)?.file,
  };
}
type DiffCountSign = "+" | "−" | "net" | "none";

const DEFAULT_DIFF_TIMELINE_LABELS: DiffTimelineLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultAgent: "Agent",
  editingPrefix: "Editing",
  waitingForFirstEdit: "Waiting for first edit",
  noEditsYet: "No edits yet",
  doneSummary: (count, clock) => `Done · ${count} ${count === 1 ? "edit" : "edits"} in ${clock}`,
  acrossFiles: (count) => `across ${count} ${count === 1 ? "file" : "files"}`,
  added: "Added",
  removed: "Removed",
  net: "Net",
  changedLines: "Changed lines",
  filesLabel: "Files",
  binary: "binary",
  waitingForChanges: "Waiting for changes",
  noFileChanges: "No file changes yet",
  chartAria: (agentName) =>
    `${agentName} – lines added and removed over time; use the arrow keys to step through the edits`,
};

/** 计数文本：达到四位数后在 440px 以下容器切换为 4.8k，屏幕阅读器始终读完整值 */
const DiffCount = ({
  value,
  sign,
  formatValue,
}: {
  value: number;
  sign: DiffCountSign;
  formatValue?: (value: number) => string;
}) => {
  const prefix =
    sign === "+" ? "+" : sign === "−" ? "−" : sign === "net" ? (value < 0 ? "−" : "+") : "";
  if (formatValue) {
    return <>{`${prefix}${formatValue(Math.abs(value))}`}</>;
  }
  const full = sign === "none" ? String(value) : formatSigned(value, sign === "net" ? "net" : sign);
  if (Math.abs(value) < 1000) return <>{full}</>;
  const compact = `${prefix}${formatCompactCount(Math.abs(value))}`;
  return (
    <span>
      <span className="sr-only">{full}</span>
      <span aria-hidden="true" className="@max-[440px]:hidden">
        {full}
      </span>
      <span aria-hidden="true" className="hidden @max-[440px]:inline">
        {compact}
      </span>
    </span>
  );
};

/** 文件路径：视觉上目录弱化、文件名强调；窄容器隐藏目录，无障碍名称保留完整路径 */
const DiffPath = ({
  file,
  folder,
  base,
  className,
}: {
  file: string;
  folder: string;
  base: string;
  className?: string;
}) => (
  <span title={file} className={cn("min-w-0", className)}>
    {folder ? <span className="text-muted-foreground @max-[440px]:sr-only">{folder}</span> : null}
    <span className="text-foreground">{base}</span>
  </span>
);

const FILE_TONE_CLASSES = {
  code: "text-trail",
  image: "text-context-user",
  file: "text-muted-foreground",
} satisfies Record<DiffFileKind, string>;

/** 文件图标：代码蓝、图片粉、其余使用弱化色 */
const DiffFileIcon = ({ kind }: { kind: DiffFileKind }) => {
  const Icon = kind === "code" ? FileCode2 : kind === "image" ? FileImage : File;
  return (
    <Icon
      aria-hidden="true"
      className={cn("size-3.5 shrink-0", FILE_TONE_CLASSES[kind])}
      strokeWidth={1.75}
    />
  );
};

/** 3×3 像素标记：agent.id 决定图案、色调与实时闪烁的相位 */
const DiffPixelMark = ({ agentId, live }: { agentId: string; live: boolean }) => {
  const mask = resolveAgentMask(agentId);
  const tone =
    DIFF_TIMELINE_MARK_TONES[hashAgentId(agentId) % DIFF_TIMELINE_MARK_TONES.length] ?? "bg-trail";
  return (
    <span
      data-slot="diff-timeline-mark"
      data-live={live ? "true" : "false"}
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center self-center"
    >
      <span className="grid grid-cols-3 gap-px">
        {Array.from({ length: 9 }, (_, index) => {
          const on = ((mask >> index) & 1) === 1;
          const style = { "--dt-i": index, "--dt-on": on ? 1 : 0.16 } as CSSProperties;
          return (
            <i
              key={index}
              style={style}
              className={cn("size-[3px] rounded-[0.75px]", tone, on ? "opacity-100" : "opacity-20")}
            />
          );
        })}
      </span>
    </span>
  );
};

const statusLabel = (
  timeline: PreparedTimeline,
  live: boolean,
  labels: DiffTimelineLabels,
  formatDuration?: (seconds: number) => string,
): string => {
  if (live) return timeline.currentFile ? labels.editingPrefix : labels.waitingForFirstEdit;
  const count = timeline.visible.length;
  if (count === 0) return labels.noEditsYet;
  const clock = formatDuration ? formatDuration(timeline.elapsed) : formatClock(timeline.elapsed);
  return labels.doneSummary(count, clock);
};

const DiffHeaderIdentity = ({
  agent,
  context,
  timeline,
  live,
  labels,
  formatDuration,
}: {
  agent: DiffTimelineAgent;
  context?: string;
  timeline: PreparedTimeline;
  live: boolean;
  labels: DiffTimelineLabels;
  formatDuration?: (seconds: number) => string;
}) => {
  const current = timeline.currentFile;
  const currentPath = current ? splitFilePath(current) : null;
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <DiffPixelMark agentId={agent.id} live={live} />
      <div className="min-w-0">
        <h2 className="m-0 flex min-w-0 items-baseline gap-1 text-[13px] leading-[18px] font-medium">
          <span className="truncate text-foreground">{agent.name}</span>
          {context ? (
            <span className="min-w-0 truncate text-xs font-normal text-muted-foreground">
              · {context}
            </span>
          ) : null}
        </h2>
        <output
          data-slot="diff-timeline-status"
          aria-live={live ? "polite" : "off"}
          aria-atomic="true"
          className="m-0 block truncate text-xs leading-4 text-muted-foreground tabular-nums"
        >
          {live && current && currentPath ? (
            <>
              {labels.editingPrefix}{" "}
              <DiffPath file={current} folder={currentPath.folder} base={currentPath.base} />
            </>
          ) : (
            statusLabel(timeline, live, labels, formatDuration)
          )}
        </output>
      </div>
    </div>
  );
};

const DiffHeaderTotals = ({
  timeline,
  labels,
  formatValue,
}: {
  timeline: PreparedTimeline;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
}) => (
  <p className="m-0 flex shrink-0 items-center justify-end gap-1 text-xs leading-4 text-muted-foreground tabular-nums @max-[440px]:justify-start @max-[440px]:pl-[26px]">
    <span className={cn(DIFF_TIMELINE_BADGE, "bg-success/12 text-success")}>
      <DiffCount value={timeline.totals.added} sign="+" formatValue={formatValue} />
    </span>
    <span className={cn(DIFF_TIMELINE_BADGE, "bg-destructive/10 text-destructive")}>
      <DiffCount value={timeline.totals.removed} sign="−" formatValue={formatValue} />
    </span>
    <span className="ml-1 @max-[440px]:ml-0">{labels.acrossFiles(timeline.totals.files)}</span>
  </p>
);

/** 顶栏：代理名称与上下文、当前状态活区、可见汇总徽标 */
const DiffTimelineHeader = ({
  agent,
  context,
  timeline,
  live,
  showTotals = true,
  labels,
  formatValue,
  formatDuration,
}: {
  agent: DiffTimelineAgent;
  context?: string;
  timeline: PreparedTimeline;
  live: boolean;
  showTotals?: boolean;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
  formatDuration?: (seconds: number) => string;
}) => (
  <header
    data-slot="diff-timeline-header"
    className="flex items-start justify-between gap-3 px-4 pt-3.5 @max-[440px]:flex-col @max-[440px]:items-stretch @max-[440px]:gap-2"
  >
    <DiffHeaderIdentity
      agent={agent}
      context={context}
      timeline={timeline}
      live={live}
      labels={labels}
      formatDuration={formatDuration}
    />
    {showTotals ? (
      <DiffHeaderTotals timeline={timeline} labels={labels} formatValue={formatValue} />
    ) : null}
  </header>
);

/** 底部图例：新增、删除线段与净变化值 */
const DiffTimelineFooter = ({
  net,
  labels,
  formatValue,
}: {
  net: number;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
}) => (
  <footer
    data-slot="diff-timeline-footer"
    className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 pt-1.5 pb-3.5 text-xs leading-4 text-muted-foreground"
  >
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="h-0.5 w-3 rounded-full bg-(--dt-add)" />
      {labels.added}
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="h-0.5 w-3 rounded-full bg-(--dt-del)" />
      {labels.removed}
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span aria-hidden="true" className="w-3 border-t border-dashed border-muted-foreground/70" />
      <span>
        {labels.net}{" "}
        <b className="font-medium text-foreground tabular-nums">
          <DiffCount value={net} sign="net" formatValue={formatValue} />
        </b>
      </span>
    </span>
  </footer>
);
const LINE_STYLE: Record<DiffTimelineLineType, { bg: string; tint: string; mark: string }> = {
  add: { bg: "bg-success/12", tint: "text-success", mark: "+" },
  remove: { bg: "bg-destructive/10", tint: "text-destructive", mark: "−" },
  context: { bg: "", tint: "text-muted-foreground", mark: " " },
};

const DiffPopoverLine = ({ line }: { line: DiffTimelineLine }) => {
  const style = LINE_STYLE[line.type] ?? LINE_STYLE.context;
  return (
    <code className={cn("flex w-full min-w-0 items-center whitespace-nowrap", style.bg)}>
      <span
        aria-hidden="true"
        className={cn("w-[18px] shrink-0 text-center select-none", style.tint)}
      >
        {style.mark}
      </span>
      <span className="min-w-0 flex-1 truncate">{line.content}</span>
    </code>
  );
};

const PopoverStat = ({
  label,
  total,
  delta,
  sign,
  tone,
  formatValue,
}: {
  label: string;
  total: number;
  delta: number;
  sign: "+" | "−";
  tone: "add" | "remove";
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "flex min-h-9 flex-col justify-center pl-[9px]",
      tone === "add"
        ? "shadow-[inset_2px_0_0_0_var(--dt-add)]"
        : "shadow-[inset_2px_0_0_0_var(--dt-del)]",
    )}
  >
    <dt className="m-0 text-xs leading-[18px] text-muted-foreground">{label}</dt>
    <dd className="m-0 flex items-baseline justify-between gap-2 leading-[18px] tabular-nums">
      <b className="text-[13px] font-medium text-foreground">
        <DiffCount value={total} sign="none" formatValue={formatValue} />
      </b>
      <span
        className={cn("text-xs font-medium", tone === "add" ? "text-success" : "text-destructive")}
      >
        <DiffCount value={delta} sign={sign} formatValue={formatValue} />
      </span>
    </dd>
  </div>
);

interface DiffPopoverBodyProps {
  edit: PreparedEdit;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
  formatDuration?: (seconds: number) => string;
}

const DiffPopoverBody = ({ edit, labels, formatValue, formatDuration }: DiffPopoverBodyProps) => {
  const path = splitFilePath(edit.file);
  return (
    <div
      data-slot="diff-timeline-popover-body"
      className="rounded-xl border border-solid border-border/80 bg-popover p-2.5 text-popover-foreground shadow-lg dark:border-white/10"
    >
      <p className="m-0 flex items-baseline justify-between gap-2 text-xs leading-[18px] font-medium">
        <DiffPath
          file={edit.file}
          folder={path.folder}
          base={path.base}
          className="min-w-0 truncate"
        />
        <span className="shrink-0 font-normal text-muted-foreground tabular-nums">
          {formatDuration ? formatDuration(edit.at) : formatClock(edit.at)}
        </span>
      </p>
      <dl className="m-0 mt-1.5 flex flex-col gap-1 border-t border-solid border-border/70 pt-1.5">
        <PopoverStat
          label={labels.added}
          total={edit.cumulativeAdded}
          delta={edit.added}
          sign="+"
          tone="add"
          formatValue={formatValue}
        />
        <PopoverStat
          label={labels.removed}
          total={edit.cumulativeRemoved}
          delta={edit.removed}
          sign="−"
          tone="remove"
          formatValue={formatValue}
        />
      </dl>
      {edit.diff.length > 0 ? (
        <pre
          aria-label={labels.changedLines}
          className="m-0 mt-2 max-h-[72px] overflow-hidden rounded-[5px] bg-foreground/[0.035] py-0 font-mono text-[10.5px] leading-[18px] text-foreground whitespace-pre ring-1 ring-border/70 ring-inset dark:bg-white/[0.04]"
        >
          {edit.diff.map((line, index) => (
            <DiffPopoverLine key={index} line={line} />
          ))}
        </pre>
      ) : null}
    </div>
  );
};

const resolvePopoverLeft = (percent: number): string => {
  const width = DIFF_TIMELINE_CHART.popoverWidth;
  if (percent > 62) {
    return `max(0px, min(calc(${percent.toFixed(2)}% - ${width + 14}px), calc(100% - ${width}px)))`;
  }
  return `max(0px, min(calc(${percent.toFixed(2)}% + 14px), calc(100% - ${width}px)))`;
};

/** 始终挂载的礼貌播报区：关闭时只保留空状态节点，打开时定位在图表上方 */
const DiffTimelinePopover = ({
  edit,
  duration,
  labels,
  formatValue,
  formatDuration,
}: {
  edit: PreparedEdit | null;
  duration: number;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
  formatDuration?: (seconds: number) => string;
}) => {
  const open = edit !== null;
  const percent = edit ? Math.max(0, Math.min(100, (edit.at / Math.max(duration, 1)) * 100)) : 0;
  const style = open ? ({ left: resolvePopoverLeft(percent) } as CSSProperties) : undefined;
  return (
    <output
      data-slot="diff-timeline-popover"
      data-open={open ? "true" : "false"}
      aria-live="polite"
      aria-atomic="true"
      style={style}
      className={
        open
          ? "pointer-events-none absolute -top-2.5 z-(--ui-z-popover) w-[236px] max-w-full"
          : "sr-only"
      }
    >
      {edit ? (
        <DiffPopoverBody
          key={edit.index}
          edit={edit}
          labels={labels}
          formatValue={formatValue}
          formatDuration={formatDuration}
        />
      ) : null}
    </output>
  );
};
const PIECE_TONE = {
  add: "bg-(--dt-add)",
  remove: "bg-(--dt-del)",
} as const;

interface FileRowProps {
  item: FileAggregate;
  maxTotal: number;
  active: boolean;
  hasActive: boolean;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
  onHoverFile: (file: string | null) => void;
}

const DiffBarPieces = ({ item }: { item: FileAggregate }) => (
  <>
    {item.edits.map((edit) => {
      const editTotal = edit.added + edit.removed;
      if (editTotal <= 0) return null;
      return (
        <span
          key={edit.index}
          className="flex h-1.5 min-w-0"
          style={{ flexGrow: editTotal, flexBasis: 0 }}
        >
          {edit.added > 0 ? (
            <i
              data-slot="diff-timeline-bar-piece"
              data-kind="add"
              className={cn("h-full min-w-px", PIECE_TONE.add)}
              style={{ flexGrow: edit.added, flexBasis: 0 }}
            />
          ) : null}
          {edit.removed > 0 ? (
            <i
              data-slot="diff-timeline-bar-piece"
              data-kind="remove"
              className={cn("h-full min-w-px", PIECE_TONE.remove)}
              style={{ flexGrow: edit.removed, flexBasis: 0 }}
            />
          ) : null}
        </span>
      );
    })}
  </>
);

const FileBar = ({
  item,
  maxTotal,
  active,
}: {
  item: FileAggregate;
  maxTotal: number;
  active: boolean;
}) => {
  if (item.binary) {
    return (
      <span data-slot="diff-timeline-bar" className="flex h-full items-center opacity-70">
        <span
          data-slot="diff-timeline-bar-piece"
          data-kind="binary"
          className="size-1.5 rounded-full bg-muted-foreground/50"
        />
      </span>
    );
  }
  const total = item.added + item.removed;
  const widthPercent = maxTotal > 0 ? Math.min(100, (total / maxTotal) * 100) : 0;
  return (
    <span
      data-slot="diff-timeline-bar"
      className={cn(
        "flex h-full items-center gap-0.5 transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
        active ? "opacity-100" : "opacity-75",
      )}
      style={{ width: `${widthPercent}%` }}
    >
      <DiffBarPieces item={item} />
    </span>
  );
};

const FileRowCounts = ({
  item,
  labels,
  formatValue,
}: {
  item: FileAggregate;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
}) => (
  <span className="flex items-center justify-end gap-1.5 text-xs leading-4 font-medium tabular-nums">
    {item.binary ? (
      <span className="font-normal text-muted-foreground">{labels.binary}</span>
    ) : (
      <>
        <span className="min-w-6 text-right text-[color-mix(in_oklab,var(--ui-success)_80%,var(--ui-card-foreground))]">
          <DiffCount value={item.added} sign="+" formatValue={formatValue} />
        </span>
        <span className="min-w-6 text-right text-[color-mix(in_oklab,var(--ui-destructive)_80%,var(--ui-card-foreground))]">
          <DiffCount value={item.removed} sign="−" formatValue={formatValue} />
        </span>
      </>
    )}
  </span>
);

const FileRow = ({
  item,
  maxTotal,
  active,
  hasActive,
  labels,
  formatValue,
  onHoverFile,
}: FileRowProps) => (
  <li
    data-slot="diff-timeline-file"
    data-file={item.file}
    data-active={active ? "true" : "false"}
    onPointerEnter={() => onHoverFile(item.file)}
    onPointerLeave={() => onHoverFile(null)}
    className={cn(
      "grid h-[30px] grid-cols-[14px_minmax(0,1fr)_46%_auto] items-center gap-2 rounded-lg px-[9px]",
      "transition-opacity duration-(--ui-duration-fast) motion-reduce:transition-none",
      hasActive && !active ? "[&_[data-slot=diff-timeline-bar]]:opacity-40" : "opacity-100",
    )}
  >
    <DiffFileIcon kind={item.kind} />
    <DiffPath
      file={item.file}
      folder={item.folder}
      base={item.base}
      className="truncate text-[12.5px] leading-[18px]"
    />
    <FileBar item={item} maxTotal={maxTotal} active={active} />
    <FileRowCounts item={item} labels={labels} formatValue={formatValue} />
  </li>
);

interface FileListContentProps {
  timeline: PreparedTimeline;
  height: number;
  activeFile: string | undefined;
  maxTotal: number;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
  onHoverFile: (file: string | null) => void;
}

const FileListContent = (props: FileListContentProps) => {
  const { timeline, height, activeFile, maxTotal, labels, formatValue, onHoverFile } = props;
  const activeIndex = activeFile
    ? timeline.files.findIndex((item) => item.file === activeFile)
    : -1;
  return (
    <div className="relative">
      {activeIndex >= 0 ? (
        <span
          aria-hidden="true"
          data-slot="diff-timeline-wash"
          className="pointer-events-none absolute inset-x-0 top-0 h-[30px] rounded-lg bg-foreground/[0.018] transition-transform duration-(--ui-duration-normal) ease-out motion-reduce:transition-none dark:bg-foreground/[0.02]"
          style={{ transform: `translateY(${activeIndex * DIFF_TIMELINE_CHART.rowHeight}px)` }}
        />
      ) : null}
      {timeline.files.length > 0 ? (
        <ul aria-label={labels.filesLabel} className="relative m-0 grid list-none p-0">
          {timeline.files.map((item) => (
            <FileRow
              key={item.file}
              item={item}
              maxTotal={maxTotal}
              active={item.file === activeFile}
              hasActive={Boolean(activeFile)}
              labels={labels}
              formatValue={formatValue}
              onHoverFile={onHoverFile}
            />
          ))}
        </ul>
      ) : (
        <p
          className="m-0 flex items-center justify-center px-4 text-center text-xs text-muted-foreground"
          style={{ minHeight: height }}
        >
          {labels.noFileChanges}
        </p>
      )}
    </div>
  );
};

const DiffTimelineFiles = ({
  timeline,
  maxRows,
  activeFile,
  labels,
  formatValue,
  onHoverFile,
}: {
  timeline: PreparedTimeline;
  maxRows: number;
  activeFile: string | undefined;
  labels: DiffTimelineLabels;
  formatValue?: (value: number) => string;
  onHoverFile: (file: string | null) => void;
}) => {
  const height = maxRows * DIFF_TIMELINE_CHART.rowHeight;
  const scrollable = timeline.files.length > maxRows;
  const maxTotal = timeline.files.reduce(
    (max, item) => Math.max(max, item.added + item.removed),
    0,
  );
  return (
    <div
      data-slot="diff-timeline-file-list"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- WCAG scrollable-region-focusable 要求滚动文件列表可键盘聚焦
      tabIndex={scrollable ? 0 : undefined}
      className={cn(
        "relative mx-2 overflow-y-auto overscroll-contain [scrollbar-width:thin]",
        scrollable && DIFF_TIMELINE_SCROLL_FOCUS,
      )}
      style={{ height }}
    >
      <FileListContent
        timeline={timeline}
        height={height}
        activeFile={activeFile}
        maxTotal={maxTotal}
        labels={labels}
        formatValue={formatValue}
        onHoverFile={onHoverFile}
      />
    </div>
  );
};
interface TimelineStateOptions {
  timeline: PreparedTimeline;
  live: boolean;
  openEdit?: number | null;
  defaultOpenEdit?: number | null;
  onOpenEditChange?: (index: number | null) => void;
}

interface TimelineInteraction {
  openEdit: PreparedEdit | null;
  hoveredFile: string | null;
  activeFile: string | undefined;
  setHoveredFile: (file: string | null) => void;
  requestOpen: (index: number | null) => void;
  handleKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  handlePointer: (event: PointerEvent<HTMLElement>) => void;
}

/** 将受控值（优先）或内部值解析为可见编辑中的位置 */
function resolveOpenPosition(
  timeline: PreparedTimeline,
  rawIndex: number | null | undefined,
): number {
  if (rawIndex === null || rawIndex === undefined) return -1;
  return timeline.visible.findIndex((edit) => edit.index === rawIndex);
}

/** 键盘动作映射：undefined 表示忽略，null 表示关闭，数字为可见编辑位置 */
function keyboardTarget(key: string, position: number, last: number): number | null | undefined {
  switch (key) {
    case "ArrowRight":
      return position < 0 ? 0 : Math.min(last, position + 1);
    case "ArrowLeft":
      return position < 0 ? last : Math.max(0, position - 1);
    case "Home":
      return 0;
    case "End":
      return last;
    case "Escape":
      return position >= 0 ? null : undefined;
    default:
      return undefined;
  }
}

/** 指针横坐标映射到最近一条可见编辑的原始索引 */
function nearestEditIndex(
  visible: readonly PreparedEdit[],
  targetTime: number,
): number | undefined {
  let nearest = visible[0];
  let best = nearest ? Math.abs(nearest.at - targetTime) : Number.POSITIVE_INFINITY;
  for (const edit of visible) {
    const distance = Math.abs(edit.at - targetTime);
    if (distance < best) {
      best = distance;
      nearest = edit;
    }
  }
  return nearest?.index;
}

function pointerRatio(event: PointerEvent<HTMLElement>): number {
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width <= 0) return 0.5;
  return Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
}

function useDiffTimelineInteraction({
  timeline,
  live,
  openEdit,
  defaultOpenEdit,
  onOpenEditChange,
}: TimelineStateOptions): TimelineInteraction {
  const [internalOpen, setInternalOpen] = useState<number | null>(defaultOpenEdit ?? null);
  const [hoveredFile, setHoveredFile] = useState<string | null>(null);
  const controlled = openEdit !== undefined;
  const openPosition = resolveOpenPosition(timeline, controlled ? openEdit : internalOpen);
  const openEntry = openPosition >= 0 ? (timeline.visible[openPosition] ?? null) : null;

  const requestOpen = useCallback(
    (next: number | null) => {
      const current = controlled ? (openEdit ?? null) : internalOpen;
      if (next === current) return;
      if (!controlled) setInternalOpen(next);
      onOpenEditChange?.(next);
    },
    [controlled, internalOpen, onOpenEditChange, openEdit],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.nativeEvent.isComposing || timeline.visible.length === 0) return;
    const target = keyboardTarget(event.key, openPosition, timeline.visible.length - 1);
    if (target === undefined) return;
    event.preventDefault();
    if (target === null) requestOpen(null);
    else {
      const edit = timeline.visible[target];
      if (edit) requestOpen(edit.index);
    }
  };

  const handlePointer = (event: PointerEvent<HTMLElement>) => {
    if (timeline.visible.length === 0) return;
    const index = nearestEditIndex(timeline.visible, pointerRatio(event) * timeline.duration);
    if (index !== undefined) requestOpen(index);
  };

  const activeFile = hoveredFile ?? openEntry?.file ?? (live ? timeline.currentFile : undefined);

  return {
    openEdit: openEntry,
    hoveredFile,
    activeFile,
    setHoveredFile,
    requestOpen,
    handleKeyDown,
    handlePointer,
  };
}
/** 将秒数格式化为 m:ss，超过一小时继续累计分钟 */
function formatClock(seconds: number): string {
  const safe = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${String(rest).padStart(2, "0")}`;
}

/** 窄容器下的紧凑计数：4.8k / 1.2m，去掉多余的 .0 */
function formatCompactCount(value: number): string {
  const abs = Math.abs(value);
  const scaled = abs >= 1_000_000 ? abs / 1_000_000 : abs / 1_000;
  const unit = abs >= 1_000_000 ? "m" : "k";
  const text = scaled.toFixed(1).replace(/\.0$/, "");
  return `${value < 0 ? "−" : ""}${text}${unit}`;
}

/** 带符号的计数：新增恒为 +，删除恒为 −，净值按正负号 */
function formatSigned(value: number, sign: "+" | "−" | "net" = "net"): string {
  const safe = Number.isFinite(value) ? value : 0;
  if (sign === "net") return `${safe < 0 ? "−" : "+"}${Math.abs(safe)}`;
  return `${sign}${Math.abs(safe)}`;
}

/** 轴刻度数字：达到一千后改用紧凑形式 */
function formatAxisValue(value: number): string {
  if (Math.abs(value) >= 1000) return formatCompactCount(value);
  return String(Number.isInteger(value) ? value : value.toFixed(1));
}

/** 生成 Y 轴整齐刻度：0 起步、约 4 段，空数据时回退为 0..4 */
function resolveNiceScale(maxValue: number): {
  max: number;
  step: number;
  ticks: number[];
} {
  if (!Number.isFinite(maxValue) || maxValue <= 0) {
    return { max: 4, step: 1, ticks: [0, 1, 2, 3, 4] };
  }
  const rawStep = maxValue / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / magnitude;
  const nice = [1, 2, 2.5, 5, 10].find((step) => normalized <= step) ?? 10;
  const step = Math.max(1, Math.round(nice * magnitude));
  const max = Math.ceil(maxValue / step) * step;
  const ticks: number[] = [];
  for (let value = 0; value <= max; value += step) ticks.push(value);
  return { max, step, ticks };
}

const TIME_TICK_STEPS = [
  1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 14400, 21600, 43200, 86400,
];

/** 生成时间轴刻度：最多约 6 个标签，并始终包含终点 */
function resolveTimeTicks(duration: number): number[] {
  const safe = Number.isFinite(duration) && duration > 0 ? duration : 60;
  const step = TIME_TICK_STEPS.find((candidate) => safe / candidate <= 5) ?? safe / 4;
  const ticks: number[] = [];
  for (let at = 0; at <= safe + 1e-6; at += step) ticks.push(Math.min(at, safe));
  if (safe - (ticks.at(-1) ?? 0) > 1e-6) ticks.push(safe);
  return ticks;
}

/** FNV-1a 哈希：从 agent.id 稳定派生像素图案与色调 */
function hashAgentId(id: string): number {
  let hash = 2166136261;
  for (let index = 0; index < id.length; index += 1) {
    hash ^= id.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** 9 位像素图案；若亮起少于 4 格则取补集，保证标记清晰可辨 */
function resolveAgentMask(id: string): number {
  const raw = hashAgentId(id) & 0x1ff;
  let bits = 0;
  for (let value = raw; value > 0; value >>= 1) bits += value & 1;
  return bits >= 4 ? raw : ~raw & 0x1ff;
}

type DiffFileKind = "code" | "image" | "file";

const IMAGE_EXTENSIONS: Record<string, true> = {
  png: true,
  jpg: true,
  jpeg: true,
  gif: true,
  webp: true,
  svg: true,
  avif: true,
  ico: true,
  bmp: true,
};
const CODE_EXTENSIONS: Record<string, true> = {
  ts: true,
  tsx: true,
  js: true,
  jsx: true,
  mjs: true,
  cjs: true,
  css: true,
  scss: true,
  less: true,
  html: true,
  json: true,
  md: true,
  mdx: true,
  py: true,
  go: true,
  rs: true,
  rb: true,
  java: true,
  kt: true,
  swift: true,
  sh: true,
  yml: true,
  yaml: true,
  toml: true,
  xml: true,
  vue: true,
  svelte: true,
};

/** 按扩展名分辨文件图标类别 */
function resolveFileKind(file: string): DiffFileKind {
  const base = splitFilePath(file).base;
  const dot = base.lastIndexOf(".");
  if (dot <= 0) return "file";
  const ext = base.slice(dot + 1).toLowerCase();
  if (Object.hasOwn(IMAGE_EXTENSIONS, ext)) return "image";
  if (Object.hasOwn(CODE_EXTENSIONS, ext)) return "code";
  return "file";
}

/** 拆分目录前缀（含结尾斜杠）与文件名 */
function splitFilePath(file: string): { folder: string; base: string } {
  const normalized = (file || "Untitled").replaceAll("\\", "/");
  const slash = normalized.lastIndexOf("/");
  if (slash < 0) return { folder: "", base: normalized };
  return { folder: normalized.slice(0, slash + 1), base: normalized.slice(slash + 1) };
}

const smoothStep = (value: number): number => {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value * value * (3 - 2 * value);
};

interface SeriesSource {
  at: number;
  added: number;
  removed: number;
}

/** 在时刻 t 处求累计值：每次编辑在 ±3.6% 时长内平滑过渡，最新编辑在终点仍连续 */
function seriesValueAt(
  edits: readonly SeriesSource[],
  key: "added" | "removed" | "net",
  at: number,
  halfWindow: number,
): number {
  let total = 0;
  for (const edit of edits) {
    if (edit.at - halfWindow > at) break;
    const delta = key === "net" ? edit.added - edit.removed : edit[key];
    if (!delta) continue;
    const progress =
      edit.at <= 0 ? 1 : smoothStep((at - (edit.at - halfWindow)) / (2 * halfWindow));
    total += delta * progress;
  }
  return total;
}

interface DiffChartGeometry {
  addLine: string;
  addArea: string;
  removeLine: string;
  removeArea: string;
  netLine: string;
  endXPercent: number;
  endAddPercent: number;
  endRemovePercent: number;
  endNetPercent: number;
  hasSeries: boolean;
}

const EMPTY_GEOMETRY: DiffChartGeometry = {
  addLine: "",
  addArea: "",
  removeLine: "",
  removeArea: "",
  netLine: "",
  endXPercent: 0,
  endAddPercent: 100,
  endRemovePercent: 100,
  endNetPercent: 100,
  hasSeries: false,
};

interface SampledSeries {
  addPoints: string[];
  removePoints: string[];
  netPoints: string[];
  endX: number;
  lastAdd: number;
  lastRemove: number;
  lastNet: number;
}

function sampleDiffSeries(
  visible: readonly SeriesSource[],
  duration: number,
  elapsed: number,
  yMax: number,
  width: number,
  height: number,
  samples: number,
): SampledSeries {
  const safeDuration = Math.max(duration, 1);
  const endX = Math.max(0, Math.min(1, elapsed / safeDuration)) * width;
  const halfWindow = Math.max(0.5, safeDuration * 0.015);
  const count = Math.max(1, Math.round((samples * endX) / width));
  const addPoints: string[] = [];
  const removePoints: string[] = [];
  const netPoints: string[] = [];
  let lastAdd = 0;
  let lastRemove = 0;
  let lastNet = 0;
  for (let index = 0; index <= count; index += 1) {
    const x = index === count ? endX : (endX * index) / count;
    const at = (x / width) * safeDuration;
    lastAdd = seriesValueAt(visible, "added", at, halfWindow);
    lastRemove = seriesValueAt(visible, "removed", at, halfWindow);
    lastNet = seriesValueAt(visible, "net", at, halfWindow);
    addPoints.push(`${x.toFixed(1)} ${(height - (lastAdd / yMax) * height).toFixed(1)}`);
    removePoints.push(`${x.toFixed(1)} ${(height - (lastRemove / yMax) * height).toFixed(1)}`);
    netPoints.push(`${x.toFixed(1)} ${(height - (lastNet / yMax) * height).toFixed(1)}`);
  }
  return { addPoints, removePoints, netPoints, endX, lastAdd, lastRemove, lastNet };
}

const pointsToPath = (points: readonly string[]): string =>
  `M${points[0]}${points
    .slice(1)
    .map((point) => `L${point}`)
    .join("")}`;

/** 采样生成叠加面积曲线：添加、删除与净值共用同一组时间刻度与 Y 轴 */
function buildDiffChartGeometry(
  visible: readonly SeriesSource[],
  duration: number,
  elapsed: number,
  yMax: number,
  width: number,
  height: number,
  samples: number,
): DiffChartGeometry {
  if (visible.length === 0) return EMPTY_GEOMETRY;
  const { addPoints, removePoints, netPoints, endX, lastAdd, lastRemove, lastNet } =
    sampleDiffSeries(visible, duration, elapsed, yMax, width, height, samples);
  const addLine = pointsToPath(addPoints);
  const removeLine = pointsToPath(removePoints);
  const netLine = pointsToPath(netPoints);
  const closeArea = (line: string): string => `${line}L${endX.toFixed(1)} ${height}L0 ${height}Z`;
  const toPercentY = (value: number) => Math.max(0, Math.min(100, (1 - value / yMax) * 100));
  return {
    addLine,
    addArea: closeArea(addLine),
    removeLine,
    removeArea: closeArea(removeLine),
    netLine,
    endXPercent: Math.max(0, Math.min(100, (endX / width) * 100)),
    endAddPercent: toPercentY(lastAdd),
    endRemovePercent: toPercentY(lastRemove),
    endNetPercent: toPercentY(lastNet),
    hasSeries: true,
  };
}
const EMPTY_EDITS: readonly DiffEdit[] = [];

function nativeSectionProps<TSource>(props: DiffTimelineProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    agent: _agent,
    context: _context,
    elapsed: _elapsed,
    live: _live,
    duration: _duration,
    maxRows: _maxRows,
    openEdit: _openEdit,
    defaultOpenEdit: _defaultOpenEdit,
    onOpenEditChange: _onOpenEditChange,
    formatValue: _formatValue,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function resolveRowLimit(maxRows: number | undefined): number {
  const raw = maxRows ?? 7;
  return Number.isFinite(raw) ? Math.min(50, Math.max(1, Math.floor(raw))) : 7;
}

function resolveRunConfig(
  props: Pick<DiffTimelineProps<unknown>, "agent" | "context" | "elapsed" | "duration" | "live">,
  adapted: DiffTimelineData | undefined,
  defaultAgentName: string,
) {
  const base = adapted ?? { edits: EMPTY_EDITS };
  return {
    edits: base.edits,
    elapsed: props.elapsed ?? base.elapsed,
    duration: props.duration ?? base.duration,
    live: props.live ?? base.live ?? false,
    agent: props.agent ?? base.agent ?? { id: "agent", name: defaultAgentName },
    context: props.context ?? base.context,
  };
}

function useDiffTimelineController<TSource>(props: DiffTimelineProps<TSource>) {
  const adapted = useAdaptedData(props);
  const labels = useMemo(
    () => ({ ...DEFAULT_DIFF_TIMELINE_LABELS, ...props.labels }),
    [props.labels],
  );
  const run = resolveRunConfig(props, adapted, labels.defaultAgent);
  const status = resolveDataStatus(props.status, adapted === undefined || run.edits.length === 0);
  const timeline = useMemo(
    () => prepareDiffTimeline(run.edits, run.elapsed, run.duration),
    [run.edits, run.elapsed, run.duration],
  );
  const interaction = useDiffTimelineInteraction({
    timeline,
    live: run.live,
    openEdit: props.openEdit,
    defaultOpenEdit: props.defaultOpenEdit,
    onOpenEditChange: props.onOpenEditChange,
  });
  return {
    labels,
    agent: run.agent,
    context: run.context,
    live: run.live,
    status,
    timeline,
    rowLimit: resolveRowLimit(props.maxRows),
    interaction,
  };
}

type DiffController = ReturnType<typeof useDiffTimelineController>;

const DiffTimelineBody = ({
  c,
  formatValue,
  formatDuration,
}: {
  c: DiffController;
  formatValue?: (value: number) => string;
  formatDuration?: (seconds: number) => string;
}) => (
  <>
    <DiffTimelineChart
      timeline={c.timeline}
      live={c.live}
      agentName={c.agent.name}
      interaction={c.interaction}
      labels={c.labels}
      formatValue={formatValue}
      formatDuration={formatDuration}
    />
    <DiffTimelineFiles
      timeline={c.timeline}
      maxRows={c.rowLimit}
      activeFile={c.interaction.activeFile}
      labels={c.labels}
      formatValue={formatValue}
      onHoverFile={c.interaction.setHoveredFile}
    />
    <DiffTimelineFooter net={c.timeline.totals.net} labels={c.labels} formatValue={formatValue} />
  </>
);

export function DiffTimeline<TSource = DiffTimelineData>(props: DiffTimelineProps<TSource>) {
  const c = useDiffTimelineController(props);
  return (
    <section
      data-slot="diff-timeline"
      data-status={c.status}
      aria-busy={c.status === "loading" || undefined}
      className={cn(diffTimelineVariants(), props.className)}
      {...nativeSectionProps(props)}
    >
      <style>{DIFF_TIMELINE_MOTION}</style>
      <DiffTimelineHeader
        agent={c.agent}
        context={c.context}
        timeline={c.timeline}
        live={c.status === "success" && c.live}
        showTotals={c.status === "success"}
        labels={c.labels}
        formatValue={props.formatValue}
        formatDuration={props.formatDuration}
      />
      <DataState
        status={c.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={c.labels}
        className="m-4"
      >
        <DiffTimelineBody
          c={c}
          formatValue={props.formatValue}
          formatDuration={props.formatDuration}
        />
      </DataState>
    </section>
  );
}

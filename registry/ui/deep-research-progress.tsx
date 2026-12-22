// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DeepResearchProgress：深度研究进度与引用视图。
 * 数据由使用者提供（data，可经 adapter 从自有接口数据转换），
 * 支持来源阅读状态、章节撰写进度、引用连线、深入研究与加载/空/错误状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  AlignLeft,
  BookOpen,
  Check,
  CircleDashed,
  FileText,
  Globe,
  Library,
  LoaderCircle,
  Minus,
  Quote,
  Square,
  ZoomIn,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const deepResearchProgressVariants =
  "@container/research relative mx-auto box-border w-full max-w-[756px] min-w-0 rounded-2xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border";
export const researchAction =
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-2 rounded-lg border-0 bg-card px-2.5 font-sans text-[13px] leading-5 text-inherit shadow-xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";
export const researchGroup = "min-w-0";
export const researchHeading =
  "mb-1 flex h-6 items-center gap-1.5 px-1.5 text-xs leading-5 text-muted-foreground";
/** 来源阅读状态 */
export type ResearchSourceStatus = "queued" | "reading" | "read" | "skipped";

/** 报告章节撰写状态 */
export type ResearchSectionStatus = "queued" | "writing" | "done";

/** 研究任务运行阶段 */
export type DeepResearchPhase = "running" | "done" | "stopped";

/** 执行研究的智能体信息 */
export interface ResearchAgent {
  id: string;
  name: string;
  icon?: ReactNode;
  model?: string;
  logo?: ReactNode;
}

/** 参与研究的单条信息来源 */
export interface ResearchSource {
  id: string;
  title: string;
  domain: string;
  logo?: ReactNode;
  full?: boolean;
  color?: string;
  status: ResearchSourceStatus;
  quote?: string;
  mark?: string;
  sections?: readonly string[];
}

/** 报告中的单个章节 */
export interface ResearchSection {
  id: string;
  title: string;
  status: ResearchSectionStatus;
  summary?: string;
  words?: number;
  cites?: readonly string[];
  deeper?: boolean;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface DeepResearchProgressData {
  question: string;
  sources: readonly ResearchSource[];
  sections: readonly ResearchSection[];
  agent?: ResearchAgent;
  elapsed?: number;
  phase?: DeepResearchPhase;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DeepResearchProgressLabels extends DataStateLabels {
  defaultAgentName: string;
  ready: string;
  stopped: string;
  stop: string;
  sourcesHeading: string;
  reportHeading: string;
  reading: string;
  noSources: string;
  sourcesMetric: string;
  citationsMetric: string;
  wordsMetric: string;
  openReport: string;
  sectionsUnit: string;
  deeperBadge: string;
  digDeeperTitle: string;
  digDeeper: (title: string) => string;
  wordsCount: (formatted: string) => string;
  writingFallback: string;
  waitingFallback: string;
  citedIn: string;
  citationsCount: (count: number) => string;
  regionLabel: (question: string) => string;
  sourceStatus: Record<ResearchSourceStatus, string>;
  readingAnnouncement: (title: string) => string;
  writingAnnouncement: (title: string) => string;
  reportReady: string;
  researchStopped: string;
}

export interface DeepResearchProgressBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  /** 覆盖顶部标题内容；非成功态下保持可见 */
  title?: ReactNode;
  /** 框架级研究者信息；非成功态下保持可见 */
  agent?: ResearchAgent;
  /** 研究任务运行阶段；省略时使用 data.phase，默认为 "running" */
  phase?: DeepResearchPhase;
  /** 已运行秒数；省略时使用 data.elapsed，默认为 0 */
  elapsed?: number;
  /** 来源列表最少展示的行数 */
  rows?: number;
  /** 受控的当前聚焦来源 ID；null 表示未选中 */
  activeSourceId?: string | null;
  /** 非受控的初始聚焦来源 ID */
  defaultActiveSourceId?: string | null;
  /** 聚焦来源变化时触发 */
  onActiveSourceIdChange?: (sourceId: string | null) => void;
  /** 点击或选中来源条目时回调原始来源数据 */
  onSourceSelect?: (source: ResearchSource) => void;
  /** 运行中提供时渲染停止按钮 */
  onStop?: () => void;
  /** 运行中提供时为未完成章节渲染深入研究按钮 */
  onDeeper?: (sectionId: string) => void;
  /** 完成后提供时渲染打开报告按钮 */
  onOpen?: () => void;
  /** 覆盖字数与统计数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖耗时格式化（参数为秒数） */
  formatDuration?: (seconds: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<DeepResearchProgressLabels>;
}

export type DeepResearchProgressProps<TSource = DeepResearchProgressData> =
  DeepResearchProgressBaseProps & DataSourceProps<DeepResearchProgressData, TSource>;
function phaseText(
  phase: DeepResearchPhase,
  elapsed: number,
  labels: DeepResearchProgressLabels,
  formatDuration: (seconds: number) => string,
) {
  if (phase === "running") return formatDuration(elapsed);
  return phase === "done" ? labels.ready : labels.stopped;
}

function AgentModelBadge({ agent }: { agent?: ResearchAgent }) {
  if (!agent?.model) return null;
  return (
    <span className="hidden h-[22px] min-w-0 items-center gap-[5px] rounded-md bg-foreground/5 px-1.5 text-muted-foreground @min-[460px]/research:flex [&_svg]:size-3">
      {agent.logo}
      {agent.model}
    </span>
  );
}

function ResearchHeader({
  title,
  agent,
  elapsed,
  phase,
  dataStatus,
  labels,
  formatDuration,
  onStop,
}: {
  title?: ReactNode;
  agent?: ResearchAgent;
  elapsed: number;
  phase: DeepResearchPhase;
  dataStatus: DataStatus;
  labels: DeepResearchProgressLabels;
  formatDuration: (seconds: number) => string;
  onStop?: () => void;
}) {
  const ready = dataStatus === "success";
  const showStop = ready && phase === "running" && Boolean(onStop);
  const heading = title ?? agent?.name ?? labels.defaultAgentName;
  return (
    <div
      data-slot="deep-research-header"
      className="flex items-center gap-2 px-3.5 pt-3.5 @min-[620px]/research:pl-[18px]"
    >
      {agent?.icon ?? <Library aria-hidden size={16} className="shrink-0 text-trail-strong" />}
      <span className="truncate text-[13px] font-medium">{heading}</span>
      <AgentModelBadge agent={agent} />
      {ready && (
        <span className="ml-auto text-muted-foreground tabular-nums">
          {phaseText(phase, elapsed, labels, formatDuration)}
        </span>
      )}
      {showStop && (
        <button type="button" className={researchAction} onClick={onStop}>
          <Square size={9} fill="currentColor" aria-hidden />
          {labels.stop}
        </button>
      )}
    </div>
  );
}

function buildMetrics(
  sources: readonly ResearchSource[],
  sections: readonly ResearchSection[],
  labels: DeepResearchProgressLabels,
  formatValue: (value: number) => string,
) {
  const readCount = sources.filter((s) => s.status === "read").length;
  const citationCount = sections.reduce((n, s) => n + (s.cites?.length ?? 0), 0);
  const wordCount = sections.reduce((n, s) => n + (s.words ?? 0), 0);
  return [
    { icon: Globe, name: labels.sourcesMetric, value: `${readCount} / ${sources.length}` },
    { icon: Quote, name: labels.citationsMetric, value: formatValue(citationCount) },
    { icon: AlignLeft, name: labels.wordsMetric, value: formatValue(wordCount) },
  ];
}

function ResearchFooter({
  sections,
  sources,
  phase,
  labels,
  formatValue,
  onOpen,
}: {
  sections: readonly ResearchSection[];
  sources: readonly ResearchSource[];
  phase: DeepResearchPhase;
  labels: DeepResearchProgressLabels;
  formatValue: (value: number) => string;
  onOpen?: () => void;
}) {
  const done = sections.filter((s) => s.status === "done").length;
  const metrics = buildMetrics(sources, sections, labels, formatValue);
  return (
    <div
      data-slot="deep-research-footer"
      className="flex min-h-[52px] flex-wrap items-center gap-3 border-0 border-t border-solid border-border px-3.5 py-2 tabular-nums @min-[620px]/research:gap-[18px] @min-[620px]/research:pl-[18px]"
    >
      {metrics.map(({ icon: Icon, name, value }) => (
        <span key={name} className="inline-flex items-center gap-1.5">
          <Icon size={13} className="text-muted-foreground" aria-hidden />
          <span className="sr-only text-muted-foreground @min-[500px]/research:not-sr-only">
            {name}
          </span>
          <span className="font-medium">{value}</span>
        </span>
      ))}
      <div className="ml-auto">
        {phase === "done" && onOpen ? (
          <button type="button" className={researchAction} onClick={onOpen}>
            <BookOpen size={13} aria-hidden />
            {labels.openReport}
          </button>
        ) : (
          <SectionCount done={done} total={sections.length} unit={labels.sectionsUnit} />
        )}
      </div>
    </div>
  );
}

function SectionCount({ done, total, unit }: { done: number; total: number; unit: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <svg
        aria-hidden
        width="18"
        height="18"
        viewBox="0 0 18 18"
        className="-rotate-90"
        fill="none"
        strokeWidth={2.5}
      >
        <circle cx={9} cy={9} r={7} className="stroke-border" />
        <circle
          cx={9}
          cy={9}
          r={7}
          className="stroke-trail"
          pathLength={1}
          strokeDasharray={`${done / Math.max(1, total)} 1`}
        />
      </svg>
      {done}/{total}
      <span className="hidden text-muted-foreground @min-[500px]/research:inline">{unit}</span>
    </span>
  );
}

function ResearchStatus({
  phase,
  sections,
  sources,
  labels,
}: {
  phase: DeepResearchPhase;
  sections: readonly ResearchSection[];
  sources: readonly ResearchSource[];
  labels: DeepResearchProgressLabels;
}) {
  const reading = sources.find((s) => s.status === "reading");
  const writing = sections.find((s) => s.status === "writing");
  const runningText = [
    reading && labels.readingAnnouncement(reading.title),
    writing && labels.writingAnnouncement(writing.title),
  ]
    .filter(Boolean)
    .join("。");
  return (
    <output className="sr-only">
      {phase === "running"
        ? runningText
        : phase === "done"
          ? labels.reportReady
          : labels.researchStopped}
    </output>
  );
}
interface Line {
  key: string;
  d: string;
  source: string;
}

function measure(
  root: HTMLElement,
  sources: readonly ResearchSource[],
  sections: readonly ResearchSection[],
  active: string | null,
) {
  const bounds = root.getBoundingClientRect();
  const lines: Line[] = [];
  const dest = root.querySelectorAll("[data-research-section]");
  root.querySelectorAll("[data-research-source]").forEach((el, i) => {
    const source = sources[i];
    if (!source) return;
    if (active !== null ? source.id !== active : source.status !== "reading") return;
    const row = el.getBoundingClientRect();
    const box = el.parentElement!.getBoundingClientRect();
    const mid = row.y + row.height / 2;
    if (mid < box.top || mid > box.bottom) return;
    sections.forEach((section, j) => {
      if (!section.cites?.includes(source.id) && !source.sections?.includes(section.id)) return;
      const targetEl = dest[j];
      if (!targetEl) return;
      const target = targetEl.getBoundingClientRect();
      const x = row.right - bounds.x;
      const y = mid - bounds.y;
      const x2 = target.left - bounds.x;
      const y2 = target.top + target.height / 2 - bounds.y;
      const middle = (x + x2) / 2;
      lines.push({
        key: `${i}-${j}`,
        d: `M ${x} ${y} C ${middle} ${y} ${middle} ${y2} ${x2} ${y2}`,
        source: source.id,
      });
    });
  });
  return lines;
}

function useResearchLines(
  root: RefObject<HTMLDivElement | null>,
  sources: readonly ResearchSource[],
  sections: readonly ResearchSection[],
  active: string | null,
) {
  const [lines, setLines] = useState<Line[]>([]);

  useEffect(() => {
    const node = root.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    let frame = 0;
    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (node.clientWidth >= 592) setLines(measure(node, sources, sections, active));
      });
    };
    const observer = new ResizeObserver(refresh);
    observer.observe(node);
    node.querySelectorAll("[data-research-section]").forEach((el) => observer.observe(el));
    node.addEventListener("scroll", refresh, true);
    refresh();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      node.removeEventListener("scroll", refresh, true);
    };
  }, [root, sources, sections, active]);
  return lines;
}

function ResearchLines({
  root,
  sections,
  sources,
  active,
  running,
}: {
  root: RefObject<HTMLDivElement | null>;
  sections: readonly ResearchSection[];
  sources: readonly ResearchSource[];
  active: string | null;
  running: boolean;
}) {
  const reduced = useReducedMotion();
  const lines = useResearchLines(root, sources, sections, active);
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-0 hidden size-full @min-[620px]/research:block"
    >
      {lines.map((line) => {
        const strong = active === line.source;
        return (
          <g key={line.key} className="text-trail">
            <path
              d={line.d}
              stroke="currentColor"
              fill="none"
              strokeOpacity={strong ? 0.65 : 0.35}
              strokeWidth={1.25}
            />
            {running && !reduced && (
              <motion.path
                d={line.d}
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
                strokeDasharray="6 80"
                animate={{ strokeDashoffset: [86, 0] }}
                transition={{ repeat: Infinity, duration: 1.4, ease: "linear" }}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
const defaultNumberFormat = new Intl.NumberFormat();

export const formatResearchNumber = (value: number): string => defaultNumberFormat.format(value);

export const formatResearchDuration = (seconds: number): string => {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = String(safe % 60).padStart(2, "0");
  return `${mins}:${secs}`;
};

export const DEFAULT_DEEP_RESEARCH_LABELS: DeepResearchProgressLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无研究任务数据",
  defaultAgentName: "研究智能体",
  ready: "已完成",
  stopped: "已停止",
  stop: "停止",
  sourcesHeading: "来源",
  reportHeading: "报告",
  reading: "阅读中",
  noSources: "暂无来源",
  sourcesMetric: "来源",
  citationsMetric: "引用",
  wordsMetric: "字数",
  openReport: "打开报告",
  sectionsUnit: "章节",
  deeperBadge: "深入",
  digDeeperTitle: "深入研究",
  digDeeper: (title) => `深入研究：${title}`,
  wordsCount: (formatted) => `${formatted} 字`,
  writingFallback: "撰写中…",
  waitingFallback: "等待来源",
  citedIn: "引用位置",
  citationsCount: (count) => `${count} 处引用`,
  regionLabel: (question) => (question ? `深度研究：${question}` : "深度研究"),
  sourceStatus: {
    queued: "排队中",
    reading: "阅读中",
    read: "已读",
    skipped: "已跳过",
  },
  readingAnnouncement: (title) => `正在阅读 ${title}`,
  writingAnnouncement: (title) => `正在撰写 ${title}`,
  reportReady: "报告已生成",
  researchStopped: "研究已停止",
};
function SourceLogo({ source, small }: { source: ResearchSource; small?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-6 shrink-0 place-items-center overflow-hidden rounded-md bg-card text-[11px] font-semibold uppercase shadow-xs ring-1 ring-border [&_svg]:size-3.5",
        small && "size-[18px] [&_svg]:size-3",
        source.full && "[&_svg]:size-full",
        !source.logo && source.color && "text-background",
      )}
      style={{ backgroundColor: source.logo ? undefined : source.color }}
    >
      {source.logo ?? (
        <span data-initial={source.domain.at(0)} className="before:content-[attr(data-initial)]" />
      )}
    </span>
  );
}

function SourceQuote({ quote, mark }: { quote: string; mark?: string }) {
  const index = mark ? quote.indexOf(mark) : -1;
  return (
    <div className="mt-2 rounded-lg bg-foreground/[0.025] p-2 break-words ring-1 ring-border">
      {index < 0 || !mark ? (
        quote
      ) : (
        <>
          {quote.slice(0, index)}
          <mark className="rounded-sm bg-warning/15 text-inherit">{mark}</mark>
          {quote.slice(index + mark.length)}
        </>
      )}
    </div>
  );
}

function SourceNote({
  source,
  id,
  sections,
  labels,
  offset,
}: {
  source: ResearchSource;
  id: string;
  sections: readonly ResearchSection[];
  labels: DeepResearchProgressLabels;
  offset: number;
}) {
  const related = sections.filter(
    (section) => section.cites?.includes(source.id) || source.sections?.includes(section.id),
  );
  return (
    <div
      role="tooltip"
      id={id}
      data-slot="deep-research-source-note"
      className="pointer-events-none absolute -inset-x-1.5 z-(--ui-z-popover) rounded-xl bg-popover p-3 leading-[18px] text-popover-foreground shadow-lg ring-1 ring-border"
      style={offset < 0 ? { bottom: -offset } : { top: offset }}
    >
      <div className="flex items-center gap-2">
        <SourceLogo source={source} />
        <span className="min-w-0">
          <span className="block font-medium break-words">{source.title}</span>
          <span className="block text-muted-foreground">{source.domain}</span>
        </span>
      </div>
      {source.quote && <SourceQuote quote={source.quote} mark={source.mark} />}
      {!!related.length && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-muted-foreground">
          {labels.citedIn}{" "}
          {related.map((s) => (
            <span key={s.id} className="rounded-sm bg-foreground/5 px-1.5 text-[11px]">
              {s.title}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
interface ReportProps {
  sections: readonly ResearchSection[];
  sources: readonly ResearchSource[];
  labels: DeepResearchProgressLabels;
  formatValue: (value: number) => string;
  onDeeper?: DeepResearchProgressBaseProps["onDeeper"];
  running: boolean;
  active: string | null;
}

function Citations({
  items,
  labels,
}: {
  items: ResearchSource[];
  labels: DeepResearchProgressLabels;
}) {
  if (!items.length) return null;
  return (
    <span className="flex shrink-0 items-center -space-x-1">
      <span className="sr-only">{labels.citationsCount(items.length)}</span>
      {items.slice(0, 3).map((source) => (
        <SourceLogo source={source} small key={source.id} />
      ))}
      {items.length > 3 && (
        <span className="pl-2 text-[11.5px] text-muted-foreground">+{items.length - 3}</span>
      )}
    </span>
  );
}

function SectionCard({
  section,
  index,
  cited,
  highlight,
  running,
  labels,
  formatValue,
  onDeeper,
}: {
  section: ResearchSection;
  index: number;
  cited: ResearchSource[];
  highlight: boolean;
  running: boolean;
  labels: DeepResearchProgressLabels;
  formatValue: (value: number) => string;
  onDeeper?: DeepResearchProgressBaseProps["onDeeper"];
}) {
  return (
    <div
      data-research-section={section.id}
      className={cn(
        "group/section relative flex min-h-[61px] min-w-0 items-start gap-2.5 rounded-xl bg-card p-2.5 pl-3 ring-1 ring-border/70 transition-colors duration-(--ui-duration-normal) motion-reduce:transition-none",
        section.status === "queued" ? "text-muted-foreground" : "shadow-xs",
        highlight && "bg-trail/[0.025] ring-trail/25 shadow-xs",
      )}
    >
      <SectionMark status={section.status} running={running} />
      <div className="min-w-0 flex-1">
        <SectionContent
          index={index}
          section={section}
          cited={cited}
          labels={labels}
          formatValue={formatValue}
          deeper={running ? onDeeper : undefined}
        />
      </div>
    </div>
  );
}

function Report({
  sections,
  sources,
  labels,
  formatValue,
  onDeeper,
  running,
  active,
}: ReportProps) {
  const map = new Map(sources.map((s) => [s.id, s]));
  const linked = active === null ? undefined : map.get(active)?.sections;
  const citations = (section: ResearchSection) =>
    section.cites?.flatMap((id) => map.get(id) ?? []) ?? [];
  return (
    <div data-slot="deep-research-report" className={researchGroup}>
      <div className={researchHeading}>
        <FileText size={13} aria-hidden />
        {labels.reportHeading}
      </div>
      <div className="grid gap-1.5">
        {sections.map((section, i) => {
          const selected =
            active !== null && (section.cites?.includes(active) || linked?.includes(section.id));
          return (
            <SectionCard
              key={section.id}
              section={section}
              index={i}
              cited={citations(section)}
              highlight={selected || (running && section.status === "writing")}
              running={running}
              labels={labels}
              formatValue={formatValue}
              onDeeper={onDeeper}
            />
          );
        })}
      </div>
    </div>
  );
}

function DeeperButton({
  section,
  labels,
  deeper,
}: {
  section: ResearchSection;
  labels: DeepResearchProgressLabels;
  deeper: NonNullable<ReportProps["onDeeper"]>;
}) {
  return (
    <button
      type="button"
      aria-label={labels.digDeeper(section.title)}
      title={labels.digDeeperTitle}
      onClick={() => deeper(section.id)}
      className={cn(
        researchAction,
        "-mr-0.5 ml-auto size-[22px] p-0 text-muted-foreground shadow-none ring-0 after:absolute after:inset-y-0 after:right-0 after:w-9 hover:text-foreground @min-[620px]/research:opacity-0 @min-[620px]/research:group-hover/section:opacity-100 @min-[620px]/research:focus:opacity-100 pointer-coarse:opacity-100",
      )}
    >
      <ZoomIn aria-hidden size={14} />
    </button>
  );
}

function SectionContent({
  section,
  cited,
  index,
  labels,
  formatValue,
  deeper,
}: {
  section: ResearchSection;
  cited: ResearchSource[];
  index: number;
  labels: DeepResearchProgressLabels;
  formatValue: (value: number) => string;
  deeper: ReportProps["onDeeper"];
}) {
  const showDeeper = deeper && section.status !== "done" && !section.deeper;
  return (
    <>
      <div className="flex h-5 items-center gap-1.5">
        <span className="truncate text-[13px] leading-5 font-medium" title={section.title}>
          <span className="mr-1.5 text-muted-foreground">{index + 1}</span>
          {section.title}
        </span>
        {section.deeper && (
          <span className="shrink-0 rounded-sm bg-trail/5 px-1 text-trail-strong">
            {labels.deeperBadge}
          </span>
        )}
        {showDeeper && <DeeperButton section={section} labels={labels} deeper={deeper} />}
        {section.words !== undefined && (
          <span className="ml-auto shrink-0 text-muted-foreground">
            {labels.wordsCount(formatValue(section.words))}
          </span>
        )}
      </div>
      <div className="mt-px flex h-5 items-center gap-2.5 leading-[18px] text-muted-foreground">
        <span className="min-w-0 flex-1 truncate">
          {section.summary ??
            (section.status === "writing" ? labels.writingFallback : labels.waitingFallback)}
        </span>
        <Citations items={cited} labels={labels} />
      </div>
    </>
  );
}

function SectionMark({ status, running }: { status: ResearchSection["status"]; running: boolean }) {
  const Icon = status === "done" ? Check : status === "writing" ? LoaderCircle : CircleDashed;
  return (
    <Icon
      size={16}
      aria-hidden
      className={cn(
        "mt-0.5 shrink-0 rounded-full text-muted-foreground motion-reduce:animate-none",
        status === "queued" && "p-0.5 text-foreground/30",
        status === "done" && "bg-success/10 p-0.5 text-success",
        status === "writing" && "text-trail",
        running && status === "writing" && "motion-safe:animate-spin",
      )}
    />
  );
}
interface SourcesProps {
  sources: readonly ResearchSource[];
  sections: readonly ResearchSection[];
  rows: number;
  running: boolean;
  labels: DeepResearchProgressLabels;
  highlight: (id: string | null) => void;
  onSourceSelect?: (source: ResearchSource) => void;
  active: string | null;
}

function SourceLine({ source, running }: { source: ResearchSource; running: boolean }) {
  return (
    <>
      <SourceLogo source={source} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] leading-[15px]">{source.title}</span>
        <span className="block truncate text-[11.5px] leading-[15px] text-muted-foreground">
          {source.domain}
        </span>
      </span>
      {source.status === "read" && (
        <Check aria-hidden size={11} strokeWidth={2.5} className="shrink-0 text-success" />
      )}
      {source.status === "skipped" && <Minus aria-hidden size={13} />}
      {source.status === "reading" && (
        <LoaderCircle
          aria-hidden
          size={13}
          className={cn(
            "shrink-0 text-trail-strong motion-reduce:animate-none",
            running && "motion-safe:animate-spin",
          )}
        />
      )}
    </>
  );
}

function computeOffset(el: HTMLElement) {
  const box = el.parentElement!.getBoundingClientRect();
  const row = el.getBoundingClientRect();
  return row.top - box.top > box.height / 2 ? row.top - box.bottom - 5 : row.bottom - box.top + 5;
}

function useSourceSelection({ highlight, sources, active, onSourceSelect }: SourcesProps) {
  const [pin, setPin] = useState<string | null>(null);
  const [cursor, setCursor] = useState(0);
  const [offset, place] = useState(0);
  const show = (el: HTMLElement, id: string) => {
    place(computeOffset(el));
    highlight(id);
  };
  const close = () => {
    setPin(null);
    highlight(null);
  };
  const toggle = (el: HTMLElement, source: ResearchSource) => {
    onSourceSelect?.(source);
    if (pin === source.id) return close();
    setPin(source.id);
    show(el, source.id);
  };
  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") return close();
    const target = sourceKeys(cursor, sources.length - 1);
    if (!Object.hasOwn(target, e.key)) return;
    e.preventDefault();
    setPin(null);
    const nextIndex = target[e.key]!;
    const el = e.currentTarget.children[nextIndex] as HTMLElement | undefined;
    if (!el || !sources[nextIndex]) return;
    el.scrollIntoView?.({ block: "nearest" });
    el.focus();
    show(el, sources[nextIndex].id);
  };
  const source = active === null ? undefined : sources.find((s) => s.id === active);
  return { cursor, setCursor, pin, offset, show, close, toggle, move, source };
}

function useSourceScroll(sources: readonly ResearchSource[]) {
  const list = useRef<HTMLDivElement>(null);
  const [fade, setFade] = useState(false);
  const current = sources.findIndex((s) => s.status === "reading");
  useEffect(() => {
    const node = list.current;
    if (!node) return;
    const refresh = () =>
      setFade(sources.length > 0 && node.scrollHeight - node.scrollTop > node.clientHeight + 1);
    refresh();
    node.addEventListener("scroll", refresh);
    const observer =
      typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(refresh);
    observer?.observe(node);
    return () => {
      node.removeEventListener("scroll", refresh);
      observer?.disconnect();
    };
  }, [sources.length]);
  useEffect(() => {
    const node = list.current;
    const row = node?.children[current] as HTMLElement | undefined;
    if (!node || !row || !row.offsetHeight || node.matches(":hover,:focus-within")) return;
    if (row.offsetTop + row.offsetHeight > node.scrollTop + node.clientHeight)
      node.scrollTop =
        row.offsetTop - Math.floor(node.clientHeight / row.offsetHeight / 2) * row.offsetHeight;
  }, [current]);
  return { list, fade };
}

function SourceListHeader({
  labels,
  running,
  sources,
}: Pick<SourcesProps, "labels" | "running" | "sources">) {
  return (
    <div className={researchHeading}>
      {labels.sourcesHeading}
      {running && sources.some((s) => s.status === "reading") && (
        <span className="ml-auto text-trail-strong">{labels.reading}</span>
      )}
    </div>
  );
}

interface ViewportProps {
  props: SourcesProps;
  sel: ReturnType<typeof useSourceSelection>;
  id: string;
  optionEvents: ReturnType<typeof bindSources>;
}

function ViewportOverlays({
  fade,
  empty,
  emptyLabel,
  source,
  id,
  sections,
  labels,
  offset,
}: {
  fade: boolean;
  empty: boolean;
  emptyLabel: string;
  source?: ResearchSource;
  id: string;
  sections: readonly ResearchSection[];
  labels: DeepResearchProgressLabels;
  offset: number;
}) {
  return (
    <>
      {fade && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-linear-to-b from-transparent to-card"
        />
      )}
      {empty && <div className="px-2 text-muted-foreground">{emptyLabel}</div>}
      {source && (
        <SourceNote source={source} id={id} sections={sections} labels={labels} offset={offset} />
      )}
    </>
  );
}

function SourceViewport({ props, sel, id, optionEvents }: ViewportProps) {
  const { sources, sections, labels, highlight } = props;
  const { list, fade } = useSourceScroll(sources);
  const listboxAttrs = {
    role: "listbox",
    "aria-label": labels.sourcesHeading,
    onKeyDown: sel.move,
  };
  return (
    <div className="relative min-h-0 flex-1 @max-[620px]/research:min-h-[184px]">
      <div
        ref={list}
        {...listboxAttrs}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) sel.close();
        }}
        onMouseLeave={(e) => {
          if (!e.currentTarget.querySelector(":focus-visible[aria-describedby]"))
            highlight(sel.pin);
        }}
        className="absolute inset-0 overflow-y-auto rounded-lg outline-none [scrollbar-width:none] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <SourceOptions
          {...props}
          pin={sel.pin}
          cursor={sel.cursor}
          id={id}
          optionEvents={optionEvents}
        />
      </div>
      <ViewportOverlays
        fade={fade}
        empty={!sources.length}
        emptyLabel={labels.noSources}
        source={sel.source}
        id={id}
        sections={sections}
        labels={labels}
        offset={sel.offset}
      />
    </div>
  );
}

function SourceList(props: SourcesProps) {
  const { rows, sources, labels } = props;
  const sel = useSourceSelection(props);
  const id = useId();
  const optionEvents = bindSources(sel.setCursor, sel.show, sel.pin, sel.toggle);

  return (
    <div
      data-slot="deep-research-sources"
      className={cn(researchGroup, "relative flex flex-col")}
      style={{ minHeight: Math.min(rows, sources.length) * 36 + 28 }}
    >
      <SourceListHeader labels={labels} running={props.running} sources={sources} />
      <SourceViewport props={props} sel={sel} id={id} optionEvents={optionEvents} />
    </div>
  );
}

function SourceOptions({
  sources,
  running,
  active,
  labels,
  pin,
  cursor,
  id,
  optionEvents,
}: Pick<SourcesProps, "sources" | "running" | "active" | "labels"> & {
  pin: string | null;
  cursor: number;
  id: string;
  optionEvents: ReturnType<typeof bindSources>;
}) {
  return (
    <>
      {sources.map((s, i) => (
        <button
          key={s.id}
          type="button"
          data-research-source={s.id}
          {...{ role: "option", "aria-selected": pin === s.id || active === s.id }}
          aria-describedby={s.id === active ? id : undefined}
          tabIndex={i === Math.min(cursor, Math.max(0, sources.length - 1)) ? 0 : -1}
          {...optionEvents(s, i)}
          className={cn(
            "m-0 flex h-9 w-full cursor-pointer appearance-none items-center gap-2.5 rounded-lg border-0 bg-transparent py-0 pr-2 pl-1.5 text-left font-sans text-inherit outline-none transition-colors duration-(--ui-duration-fast) hover:bg-foreground/[0.035] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
            s.id === active && "bg-foreground/[0.035]",
            s.status === "reading" && running && "bg-trail/5",
            (s.status === "queued" || s.status === "skipped") && "text-muted-foreground",
          )}
        >
          <SourceLine source={s} running={running} />
          <span className="sr-only">{labels.sourceStatus[s.status]}</span>
        </button>
      ))}
    </>
  );
}

function sourceKeys(cursor: number, end: number): Record<string, number> {
  const safeEnd = Math.max(0, end);
  return {
    Home: 0,
    End: safeEnd,
    ArrowUp: Math.max(0, cursor - 1),
    ArrowDown: Math.min(safeEnd, cursor + 1),
  };
}

function bindSources(
  setCursor: (i: number) => void,
  show: (el: HTMLElement, id: string) => void,
  pin: string | null,
  toggle: (el: HTMLElement, source: ResearchSource) => void,
) {
  return (s: ResearchSource, i: number) => ({
    onFocus: (e: React.FocusEvent<HTMLButtonElement>) => {
      setCursor(i);
      show(e.currentTarget, s.id);
    },
    onMouseMove: (e: React.MouseEvent<HTMLButtonElement>) => {
      if (!pin && !e.currentTarget.hasAttribute("aria-describedby")) show(e.currentTarget, s.id);
    },
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => toggle(e.currentTarget, s),
  });
}
function nativeSectionProps<TSource>(props: DeepResearchProgressProps<TSource>) {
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
    agent: _agent,
    phase: _phase,
    elapsed: _elapsed,
    rows: _rows,
    activeSourceId: _activeSourceId,
    defaultActiveSourceId: _defaultActiveSourceId,
    onActiveSourceIdChange: _onActiveSourceIdChange,
    onSourceSelect: _onSourceSelect,
    onStop: _onStop,
    onDeeper: _onDeeper,
    onOpen: _onOpen,
    formatValue: _formatValue,
    formatDuration: _formatDuration,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useActiveSource({
  activeSourceId,
  defaultActiveSourceId = null,
  onActiveSourceIdChange,
}: Pick<
  DeepResearchProgressProps,
  "activeSourceId" | "defaultActiveSourceId" | "onActiveSourceIdChange"
>) {
  const [inner, setInner] = useState<string | null>(defaultActiveSourceId);
  const active = activeSourceId !== undefined ? activeSourceId : inner;
  const setActive = (next: string | null) => {
    if (activeSourceId === undefined) setInner(next);
    onActiveSourceIdChange?.(next);
  };
  return { active, setActive };
}

interface ContentProps {
  data: DeepResearchProgressData;
  phase: DeepResearchPhase;
  rows: number;
  active: string | null;
  setActive: (id: string | null) => void;
  labels: DeepResearchProgressLabels;
  formatValue: (value: number) => string;
  onDeeper?: (sectionId: string) => void;
  onSourceSelect?: (source: ResearchSource) => void;
  onOpen?: () => void;
}

function ResearchContent(p: ContentProps) {
  const root = useRef<HTMLDivElement>(null);
  const shared = {
    sources: p.data.sources,
    sections: p.data.sections,
    running: p.phase === "running",
    active: p.active,
  };
  return (
    <>
      <div className="px-2.5 pt-3 pb-3.5 @min-[620px]/research:px-3.5">
        <div
          ref={root}
          data-slot="deep-research-body"
          className="relative grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3.5 @min-[620px]/research:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] @min-[620px]/research:gap-9"
        >
          <SourceList
            {...shared}
            labels={p.labels}
            highlight={p.setActive}
            onSourceSelect={p.onSourceSelect}
            rows={p.rows}
          />
          <Report {...shared} labels={p.labels} formatValue={p.formatValue} onDeeper={p.onDeeper} />
          <ResearchLines {...shared} root={root} />
        </div>
      </div>
      <ResearchFooter
        sections={p.data.sections}
        sources={p.data.sources}
        phase={p.phase}
        labels={p.labels}
        formatValue={p.formatValue}
        onOpen={p.onOpen}
      />
      <ResearchStatus
        phase={p.phase}
        sections={p.data.sections}
        sources={p.data.sources}
        labels={p.labels}
      />
    </>
  );
}

function resolveFormatters<TSource>(props: DeepResearchProgressProps<TSource>) {
  return {
    formatValue: props.formatValue ?? formatResearchNumber,
    formatDuration: props.formatDuration ?? formatResearchDuration,
  };
}

function resolveRuntime<TSource>(
  props: DeepResearchProgressProps<TSource>,
  data: DeepResearchProgressData | undefined,
) {
  return {
    phase: props.phase ?? data?.phase ?? "running",
    elapsed: props.elapsed ?? data?.elapsed ?? 0,
    agent: props.agent ?? data?.agent,
    ...resolveFormatters(props),
  };
}

function useResearchConfig<TSource>(props: DeepResearchProgressProps<TSource>) {
  const data = useAdaptedData(props);
  const isEmpty = !data || (data.sources.length === 0 && data.sections.length === 0);
  const dataStatus = resolveDataStatus(props.status, isEmpty);
  const labels = useMemo(
    () => ({ ...DEFAULT_DEEP_RESEARCH_LABELS, ...props.labels }),
    [props.labels],
  );
  const { active, setActive } = useActiveSource(props);
  return { data, dataStatus, labels, active, setActive, ...resolveRuntime(props, data) };
}

function ResearchDataRegion<TSource>({
  props,
  cfg,
}: {
  props: DeepResearchProgressProps<TSource>;
  cfg: ReturnType<typeof useResearchConfig<TSource>>;
}) {
  return (
    <DataState
      status={cfg.dataStatus}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={cfg.labels}
      skeletonRows={4}
      className="px-3.5 py-6"
    >
      {cfg.data && (
        <ResearchContent
          data={cfg.data}
          phase={cfg.phase}
          rows={props.rows ?? 4}
          active={cfg.active}
          setActive={cfg.setActive}
          labels={cfg.labels}
          formatValue={cfg.formatValue}
          onDeeper={props.onDeeper}
          onSourceSelect={props.onSourceSelect}
          onOpen={props.onOpen}
        />
      )}
    </DataState>
  );
}

export function DeepResearchProgress<TSource = DeepResearchProgressData>(
  props: DeepResearchProgressProps<TSource>,
) {
  const uid = useId();
  const cfg = useResearchConfig(props);
  const regionName = `${cfg.labels.regionLabel(cfg.data?.question ?? "")} ${uid}`;

  return (
    <section
      {...nativeSectionProps(props)}
      data-slot="deep-research-progress"
      data-status={cfg.dataStatus}
      data-phase={cfg.phase}
      aria-busy={cfg.dataStatus === "loading" || undefined}
      aria-label={props["aria-label"] ?? regionName}
      className={cn(deepResearchProgressVariants, props.className)}
    >
      <ResearchHeader
        title={props.title}
        agent={cfg.agent}
        elapsed={cfg.elapsed}
        phase={cfg.phase}
        dataStatus={cfg.dataStatus}
        labels={cfg.labels}
        formatDuration={cfg.formatDuration}
        onStop={props.onStop}
      />
      <ResearchDataRegion props={props} cfg={cfg} />
    </section>
  );
}

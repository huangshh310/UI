// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const agcRootClass = (surface: AgentGallerySurface, className?: string) =>
  cn(
    "@container/agc relative box-border flex w-full min-w-0 flex-col items-center font-sans text-foreground antialiased",
    surface === "classic"
      ? "rounded-2xl border border-border bg-card px-4 py-6 shadow-xs @[680px]/agc:px-7 @[680px]/agc:py-8"
      : "bg-transparent",
    className,
  );

export const agcHeaderClass = () =>
  "mb-6 flex w-full max-w-[600px] flex-col items-center gap-2 text-center";

export const agcTitleClass = (surface: AgentGallerySurface) =>
  cn(
    "m-0 text-foreground",
    surface === "classic"
      ? "text-2xl leading-8 font-semibold tracking-tight @[640px]/agc:text-[30px] @[640px]/agc:leading-9"
      : "text-2xl leading-8 font-medium tracking-tight @[640px]/agc:text-[28px] @[640px]/agc:leading-9",
  );

export const agcSubtitleClass = () => "m-0 text-sm leading-6 text-muted-foreground";

export const agcStageClass = () =>
  "relative flex h-[430px] w-full items-stretch justify-center gap-2 overflow-hidden rounded-2xl @[640px]/agc:h-[468px] @[640px]/agc:gap-2.5";

export const agcPanelClass = (active: boolean, surface: AgentGallerySurface, distance: number) =>
  cn(
    "group/panel relative box-border shrink-0 overflow-hidden rounded-2xl transition-[width,filter,box-shadow] duration-(--ui-duration-slow) ease-(--ui-ease-standard) motion-reduce:transition-none",
    active ? "w-[min(64%,600px)] saturate-100" : "w-[48px] @[640px]/agc:w-[74px]",
    !active && (distance <= 1 ? "saturate-[0.45]" : "saturate-[0.2]"),
    !active && "hover:saturate-100 focus-within:saturate-100",
    active
      ? surface === "classic"
        ? "border border-border shadow-md"
        : "shadow-[0_0_0_0.5px_var(--ui-border),0_12px_36px_-18px_rgba(0,0,0,0.18)]"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
    !active && surface === "classic" && "border border-border/60",
  );

export const agcCollapsedBtnClass = () =>
  "relative box-border flex h-full w-full cursor-pointer appearance-none items-end justify-center border-0 bg-transparent p-0 pb-5 text-center outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-3px] focus-visible:outline-ring";

export const agcCollapsedLabelClass = () =>
  "pointer-events-none [writing-mode:vertical-rl] text-[13px] font-medium tracking-[0.08em] text-[#18181b]/70 transition-colors duration-(--ui-duration-fast) group-hover/panel:text-[#18181b] select-none";

export const agcFooterClass = () =>
  "mt-4 flex w-[min(64%,600px)] min-w-[260px] items-start justify-between gap-4";

export const agcCaptionClass = () => "m-0 min-w-0 flex-1 text-sm leading-6 text-muted-foreground";

export const agcNavBtnClass = (surface: AgentGallerySurface) =>
  cn(
    "box-border inline-flex size-8 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full text-foreground transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
    surface === "classic"
      ? "border border-border bg-card shadow-xs hover:bg-secondary"
      : "border-0 bg-secondary/75 shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary",
  );

export const agcFileBadgeClass = (kind: "pdf" | "csv") =>
  kind === "pdf"
    ? "inline-flex h-5 shrink-0 items-center rounded-sm bg-palette-red/12 px-1.5 font-mono text-[10px] font-semibold tracking-wide text-palette-red uppercase"
    : "inline-flex h-5 shrink-0 items-center rounded-sm bg-palette-green/12 px-1.5 font-mono text-[10px] font-semibold tracking-wide text-palette-green uppercase";

export const AGC_SCREEN_SHELL_CLASS =
  "flex h-full w-full flex-col overflow-hidden rounded-t-[14px] bg-white text-[#18181b] shadow-[0_18px_42px_-12px_rgba(0,0,0,0.3)] ring-1 ring-black/8 select-none";

export const AGC_SCREEN_TAB_ACTIVE_CLASS =
  "truncate rounded-md bg-white px-2 py-0.5 font-medium text-[#18181b] shadow-[0_1px_2px_rgba(0,0,0,0.08)]";

export const AGC_SCREEN_TAB_IDLE_CLASS = "truncate rounded-md px-2 py-0.5 text-[#71717a]";

export const AGC_SCREEN_KPI_CLASS =
  "flex min-w-0 flex-col gap-1 rounded-lg border border-black/8 bg-[#fafafa] px-2.5 py-2";

export const AGC_SCREEN_SEARCH_CLASS =
  "flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded-md border border-black/10 bg-[#fafafa] px-2 text-[11px] text-[#71717a]";

export const AGC_SCREEN_FILTER_CLASS =
  "inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-black/10 bg-white px-2 text-[11px] text-[#52525b]";

export const AGC_SCREEN_ADD_BTN_CLASS =
  "inline-flex h-6 shrink-0 items-center rounded-md bg-[#18181b] px-2 text-[10px] font-medium text-white";

export const AGC_SCREEN_ROW_CLASS =
  "flex items-center gap-2 px-2.5 py-1.5 text-[11px] text-[#27272a]";
export type AgentGallerySurface = "clean" | "classic";

export interface GalleryKpiItem {
  label: string;
  value: string;
  points?: readonly number[];
}

export interface GallerySharedFile {
  name: string;
  kind: "pdf" | "csv";
  meta?: string;
}

export interface GalleryItem {
  id: string;
  name: string;
  description: string;
  colors: readonly [string, string];
  trigger: string;
  guardrail: string;
  owner?: string;
  syncedAgo?: string;
  steps: readonly string[];
  kpis?: readonly GalleryKpiItem[];
  files?: readonly GallerySharedFile[];
}

export interface AgentGalleryData {
  title?: ReactNode;
  subtitle?: ReactNode;
  items: readonly GalleryItem[];
}

export interface AgentGalleryLabels extends DataStateLabels {
  regionLabel: string;
  previousLabel: string;
  nextLabel: string;
  selectAgentAria: (name: string) => string;
  newAgentLabel: string;
  triggerPrefix: string;
  ownerPrefix: string;
  defaultOwner: string;
  defaultSyncedAgo: string;
  tabs: readonly [string, string, string, string];
  searchPlaceholder: string;
  filterLabel: string;
  addRulePrefix: string;
  addContextLabel: string;
}

export interface AgentGalleryBaseProps
  extends Omit<ComponentProps<"section">, "title">, DataStatusProps {
  surface?: AgentGallerySurface;
  title?: ReactNode;
  subtitle?: ReactNode;
  items?: readonly GalleryItem[];
  activeIndex?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number, item: GalleryItem) => void;
  label?: string;
  labels?: Partial<AgentGalleryLabels>;
}

export type AgentGalleryProps<TSource = AgentGalleryData> = AgentGalleryBaseProps &
  DataSourceProps<AgentGalleryData, TSource>;
const AGC_MAX_VISIBLE_PANELS = 7;

const DEFAULT_AGENT_GALLERY_LABELS: AgentGalleryLabels = {
  loading: "正在加载智能体画廊…",
  empty: "暂无可展示的智能体",
  error: "智能体画廊加载失败",
  retry: "重新加载",
  regionLabel: "智能体画廊",
  previousLabel: "上一个智能体",
  nextLabel: "下一个智能体",
  selectAgentAria: (name) => `切换到「${name}」智能体`,
  newAgentLabel: "新建智能体",
  triggerPrefix: "触发条件：",
  ownerPrefix: "负责人",
  defaultOwner: "林致远",
  defaultSyncedAgo: "3 分钟前",
  tabs: ["运行记录", "工具", "上下文", "设置"],
  searchPlaceholder: "搜索规则或关联文档…",
  filterLabel: "筛选",
  addRulePrefix: "添加规则约束，例如：",
  addContextLabel: "添加上下文",
};

const DEFAULT_GALLERY_SPARKLINES: readonly (readonly number[])[] = [
  [18, 26, 23, 34, 41, 38, 52, 64],
  [88, 90, 91, 93, 92, 95, 96, 98],
  [12, 16, 19, 22, 28, 31, 36, 42],
  [14, 13, 11, 10, 9, 8, 6, 5],
];

const DEFAULT_GALLERY_KPIS: readonly GalleryKpiItem[] = [
  { label: "运行次数", value: "1,284", points: DEFAULT_GALLERY_SPARKLINES[0] },
  { label: "成功率", value: "98.2%", points: DEFAULT_GALLERY_SPARKLINES[1] },
  { label: "节省工时", value: "42.5h", points: DEFAULT_GALLERY_SPARKLINES[2] },
  { label: "转人工", value: "3.4%", points: DEFAULT_GALLERY_SPARKLINES[3] },
];

const DEFAULT_GALLERY_FILES: readonly GallerySharedFile[] = [
  { name: "业务处理标准手册.pdf", kind: "pdf", meta: "1.8 MB" },
  { name: "近期执行准确率样本.csv", kind: "csv", meta: "420 行" },
];

interface GalleryVisibleSlot {
  item: GalleryItem;
  index: number;
  active: boolean;
  distance: number;
}

interface GallerySparklineGeometry {
  path: string;
  endX: number;
  endY: number;
}

const wrapGalleryIndex = (index: number, count: number): number => {
  if (count <= 0) return 0;
  return ((index % count) + count) % count;
};

const resolveDefaultGalleryIndex = (count: number, defaultIndex?: number): number => {
  if (count <= 0) return 0;
  if (typeof defaultIndex === "number" && Number.isFinite(defaultIndex)) {
    return wrapGalleryIndex(Math.trunc(defaultIndex), count);
  }
  return Math.floor(count / 2);
};

const buildVisibleGallerySlots = (
  items: readonly GalleryItem[],
  activeIndex: number,
): readonly GalleryVisibleSlot[] => {
  const total = items.length;
  if (total === 0) return [];
  const safeActive = wrapGalleryIndex(activeIndex, total);
  const visibleCount = Math.min(total, AGC_MAX_VISIBLE_PANELS);
  const leftCount = Math.floor((visibleCount - 1) / 2);
  const rightCount = visibleCount - 1 - leftCount;
  const slots: GalleryVisibleSlot[] = [];

  for (let offset = -leftCount; offset <= rightCount; offset += 1) {
    const index = wrapGalleryIndex(safeActive + offset, total);
    const item = items[index];
    if (item) {
      slots.push({ item, index, active: offset === 0, distance: Math.abs(offset) });
    }
  }
  return slots;
};

const resolveGalleryKpis = (item: GalleryItem): readonly GalleryKpiItem[] => {
  const source = item.kpis && item.kpis.length > 0 ? item.kpis.slice(0, 4) : DEFAULT_GALLERY_KPIS;
  return source.map((kpi, idx) => ({
    ...kpi,
    points: kpi.points && kpi.points.length >= 2 ? kpi.points : DEFAULT_GALLERY_SPARKLINES[idx % 4],
  }));
};

const resolveGalleryFiles = (item: GalleryItem): readonly GallerySharedFile[] =>
  item.files && item.files.length > 0 ? item.files : DEFAULT_GALLERY_FILES;

const getGalleryOwnerInitial = (owner: string): string => {
  const trimmed = owner.trim();
  return trimmed.length > 0 ? trimmed.slice(0, 1).toUpperCase() : "A";
};

const AGC_SCREEN_EASE = [0.22, 1, 0.36, 1] as const;

const buildAgcSlideMotion = (reducedMotion: boolean, delay: number) => ({
  initial: reducedMotion ? (false as const) : { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: reducedMotion ? 0 : 0.3,
    delay: reducedMotion ? 0 : delay,
    ease: AGC_SCREEN_EASE,
  },
});

const buildAgcBadgeGrad = (colors: readonly [string, string]) => ({
  backgroundImage: `linear-gradient(135deg, ${colors[0]}, ${colors[1]})`,
});

const buildGallerySparkline = (
  points: readonly number[],
  width = 48,
  height = 18,
): GallerySparklineGeometry => {
  const padX = 2.5;
  const padY = 3;
  const safe = points.length >= 2 ? points : [0, 1];
  const min = Math.min(...safe);
  const max = Math.max(...safe);
  const span = max - min || 1;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const coords = safe.map((val, idx) => {
    const x = padX + (innerW * idx) / (safe.length - 1);
    const y = padY + innerH - ((val - min) / span) * innerH;
    return [Number(x.toFixed(2)), Number(y.toFixed(2))] as const;
  });

  const path = coords.map(([x, y], idx) => `${idx === 0 ? "M" : "L"}${x} ${y}`).join(" ");
  const last = coords[coords.length - 1] ?? [width - padX, height / 2];
  return { path, endX: last[0], endY: last[1] };
};
interface AgcSparklineProps {
  points: readonly number[];
  color: string;
  reducedMotion: boolean;
  delay: number;
}

function AgcKpiSparkline({ points, color, reducedMotion, delay }: AgcSparklineProps) {
  const geo = buildGallerySparkline(points, 48, 18);
  return (
    <svg width="48" height="18" viewBox="0 0 48 18" className="shrink-0 overflow-visible">
      <motion.path
        d={geo.path}
        fill="none"
        stroke={color}
        strokeWidth={1.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? false : { pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.48, delay, ease: AGC_SCREEN_EASE }}
      />
      <motion.circle
        cx={geo.endX}
        cy={geo.endY}
        r={2.1}
        fill={color}
        initial={reducedMotion ? false : { scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: reducedMotion ? 0 : 0.22, delay: delay + 0.36 }}
      />
    </svg>
  );
}

interface AgcScreenMetaProps {
  item: GalleryItem;
  owner: string;
  labels: AgentGalleryLabels;
}

function AgcScreenTopBar({ item, owner, labels }: AgcScreenMetaProps) {
  return (
    <div className="flex h-[50px] shrink-0 items-center justify-between gap-2 border-b border-black/8 px-3.5">
      <div className="flex min-w-0 items-center gap-2">
        <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-[6px] bg-[#18181b] text-white">
          <Sparkles size={12} strokeWidth={2} />
        </span>
        <span className="inline-flex h-7 min-w-0 items-center gap-1.5 rounded-full border border-black/10 bg-[#fafafa] px-2.5 text-[11px] font-medium text-[#18181b]">
          <span style={buildAgcBadgeGrad(item.colors)} className="size-4 shrink-0 rounded-[5px]" />
          <span className="truncate">{item.name}</span>
          <ChevronDown size={11} className="shrink-0 text-[#71717a]" />
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <span className="inline-flex h-7 items-center gap-1 rounded-full bg-[#18181b] px-2.5 text-[11px] font-medium text-white">
          <Plus size={11} strokeWidth={2.2} />
          <span>{labels.newAgentLabel}</span>
        </span>
        <span className="inline-flex size-6 items-center justify-center rounded-full bg-[#f4f4f5] text-[10px] font-semibold text-[#3f3f46] ring-1 ring-black/10">
          {getGalleryOwnerInitial(owner)}
        </span>
      </div>
    </div>
  );
}

function AgcScreenHeader({ item, owner, labels }: AgcScreenMetaProps) {
  const syncedAgo = item.syncedAgo ?? labels.defaultSyncedAgo;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <span
          style={buildAgcBadgeGrad(item.colors)}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-white shadow-xs"
        >
          <Sparkles size={15} strokeWidth={2} />
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-[#71717a]">
          <RefreshCw size={11} strokeWidth={1.8} />
          <span>{syncedAgo}</span>
        </span>
      </div>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h3 className="m-0 truncate text-[14px] leading-5 font-semibold tracking-tight text-[#18181b]">
          {item.name}
        </h3>
        <p className="m-0 truncate text-[11px] leading-4 text-[#71717a]">
          {`${labels.triggerPrefix}“${item.trigger}” · ${labels.ownerPrefix} ${owner}`}
        </p>
      </div>
    </div>
  );
}

interface AgcScreenKpiRowProps {
  kpis: readonly GalleryKpiItem[];
  accentColor: string;
  reducedMotion: boolean;
}

function AgcScreenKpiRow({ kpis, accentColor, reducedMotion }: AgcScreenKpiRowProps) {
  return (
    <div className="grid grid-cols-2 gap-1.5 @[460px]/agc:grid-cols-4">
      {kpis.map((kpi, idx) => (
        <div key={kpi.label} className={AGC_SCREEN_KPI_CLASS}>
          <span className="truncate text-[10px] leading-3.5 text-[#71717a]">{kpi.label}</span>
          <div className="flex items-end justify-between gap-1">
            <span className="text-[13px] leading-4 font-semibold tracking-tight text-[#18181b] tabular-nums">
              {kpi.value}
            </span>
            <AgcKpiSparkline
              points={kpi.points ?? [0, 1]}
              color={accentColor}
              reducedMotion={reducedMotion}
              delay={reducedMotion ? 0 : 0.14 + idx * 0.05}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

interface AgcScreenFileRowProps {
  file: GallerySharedFile;
}

function AgcScreenFileRow({ file }: AgcScreenFileRowProps) {
  const Icon = file.kind === "pdf" ? FileText : FileSpreadsheet;
  return (
    <div className={`${AGC_SCREEN_ROW_CLASS} justify-between`}>
      <span className="flex min-w-0 items-center gap-2">
        <Icon size={12} className="shrink-0 text-[#71717a]" />
        <span className="truncate">{file.name}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1.5">
        {file.meta ? <span className="text-[10px] text-[#71717a]">{file.meta}</span> : null}
        <span className={agcFileBadgeClass(file.kind)}>{file.kind}</span>
      </span>
    </div>
  );
}

interface AgcScreenContextAreaProps {
  item: GalleryItem;
  files: readonly GallerySharedFile[];
  labels: AgentGalleryLabels;
}

function AgcScreenContextArea({ item, files, labels }: AgcScreenContextAreaProps) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex items-center gap-1.5">
        <span className={AGC_SCREEN_SEARCH_CLASS}>
          <Search size={11} className="shrink-0" />
          <span className="truncate">{labels.searchPlaceholder}</span>
        </span>
        <span className={AGC_SCREEN_FILTER_CLASS}>
          <SlidersHorizontal size={11} />
          <span>{labels.filterLabel}</span>
        </span>
      </div>
      <div className="flex items-center gap-1.5 rounded-lg border border-black/10 bg-white p-1 pl-2.5">
        <span className="min-w-0 flex-1 truncate text-[11px] text-[#71717a]">
          {`${labels.addRulePrefix}“${item.guardrail}”`}
        </span>
        <span className={AGC_SCREEN_ADD_BTN_CLASS}>{labels.addContextLabel}</span>
      </div>
      <div className="flex flex-col divide-y divide-black/6 overflow-hidden rounded-lg border border-black/8 bg-white">
        {item.steps.slice(0, 2).map((step) => (
          <div key={step} className={AGC_SCREEN_ROW_CLASS}>
            <CheckCircle2 size={12} style={{ color: item.colors[0] }} className="shrink-0" />
            <span className="truncate">{step}</span>
          </div>
        ))}
        {files.slice(0, 2).map((file) => (
          <AgcScreenFileRow key={file.name} file={file} />
        ))}
      </div>
    </div>
  );
}

interface AgentGalleryScreenProps {
  item: GalleryItem;
  labels: AgentGalleryLabels;
  reducedMotion: boolean;
}

function AgentGalleryScreen({ item, labels, reducedMotion }: AgentGalleryScreenProps) {
  const owner = item.owner ?? labels.defaultOwner;
  const kpis = resolveGalleryKpis(item);
  const files = resolveGalleryFiles(item);

  return (
    <motion.div
      aria-hidden="true"
      data-slot="agent-gallery-screen"
      initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: reducedMotion ? 0 : 0.36, ease: AGC_SCREEN_EASE }}
      className={AGC_SCREEN_SHELL_CLASS}
    >
      <AgcScreenTopBar item={item} owner={owner} labels={labels} />
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden px-4 py-3.5">
        <motion.div {...buildAgcSlideMotion(reducedMotion, 0.06)}>
          <AgcScreenHeader item={item} owner={owner} labels={labels} />
        </motion.div>
        <motion.div {...buildAgcSlideMotion(reducedMotion, 0.12)}>
          <AgcScreenKpiRow kpis={kpis} accentColor={item.colors[0]} reducedMotion={reducedMotion} />
        </motion.div>
        <motion.div
          {...buildAgcSlideMotion(reducedMotion, 0.18)}
          className="flex min-h-0 flex-1 flex-col gap-2.5"
        >
          <div className="grid grid-cols-4 gap-0.5 rounded-lg bg-[#f4f4f5] p-0.5 text-center text-[11px] leading-5">
            {labels.tabs.map((tab, idx) => (
              <span
                key={tab}
                className={idx === 2 ? AGC_SCREEN_TAB_ACTIVE_CLASS : AGC_SCREEN_TAB_IDLE_CLASS}
              >
                {tab}
              </span>
            ))}
          </div>
          <AgcScreenContextArea item={item} files={files} labels={labels} />
        </motion.div>
      </div>
    </motion.div>
  );
}
const buildAgcPanelGradient = (colors: readonly [string, string]): CSSProperties => {
  const [strong, soft] = colors;
  return {
    backgroundColor: "#f4f4f6",
    backgroundImage: [
      "linear-gradient(118deg, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0) 42%)",
      `radial-gradient(96% 74% at 10% 6%, color-mix(in srgb, ${strong} 58%, transparent) 0%, transparent 62%)`,
      `radial-gradient(88% 72% at 92% 94%, color-mix(in srgb, ${soft} 82%, transparent) 0%, transparent 64%)`,
      `radial-gradient(76% 62% at 50% 100%, color-mix(in srgb, ${strong} 24%, transparent) 0%, transparent 65%)`,
      "linear-gradient(180deg, #f6f6f7 0%, #ededf0 100%)",
    ].join(", "),
  };
};

interface AgentGalleryPanelProps {
  item: GalleryItem;
  index: number;
  active: boolean;
  distance: number;
  surface: AgentGallerySurface;
  labels: AgentGalleryLabels;
  reducedMotion: boolean;
  onSelect: (index: number) => void;
}

function AgentGalleryPanel({
  item,
  index,
  active,
  distance,
  surface,
  labels,
  reducedMotion,
  onSelect,
}: AgentGalleryPanelProps) {
  return (
    <div
      data-slot="agent-gallery-panel"
      data-active={active ? "true" : "false"}
      data-agent-id={item.id}
      style={buildAgcPanelGradient(item.colors)}
      className={agcPanelClass(active, surface, distance)}
    >
      {active ? (
        <div className="box-border flex h-full w-full flex-col justify-end px-3.5 pt-4 @[640px]/agc:px-5 @[640px]/agc:pt-5">
          <AgentGalleryScreen
            key={item.id}
            item={item}
            labels={labels}
            reducedMotion={reducedMotion}
          />
        </div>
      ) : (
        <button
          type="button"
          aria-label={labels.selectAgentAria(item.name)}
          onClick={() => onSelect(index)}
          className={agcCollapsedBtnClass()}
        >
          <span className={agcCollapsedLabelClass()}>{item.name}</span>
        </button>
      )}
    </div>
  );
}
const EMPTY_GALLERY_ITEMS: readonly GalleryItem[] = [];

const pickAgcSectionAttrs = (
  props: AgentGalleryProps<unknown>,
): Omit<ComponentProps<"section">, "title"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    surface: _sf,
    title: _t,
    subtitle: _sub,
    items: _it,
    activeIndex: _ai,
    defaultIndex: _di,
    onIndexChange: _oic,
    label: _la,
    labels: _lb,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

interface AgcHeaderProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  surface: AgentGallerySurface;
}

function AgcHeader({ title, subtitle, surface }: AgcHeaderProps) {
  if (!title && !subtitle) return null;
  return (
    <header data-slot="agent-gallery-header" className={agcHeaderClass()}>
      {title ? <h2 className={agcTitleClass(surface)}>{title}</h2> : null}
      {subtitle ? <p className={agcSubtitleClass()}>{subtitle}</p> : null}
    </header>
  );
}

interface AgcFooterProps {
  item: GalleryItem;
  surface: AgentGallerySurface;
  labels: AgentGalleryLabels;
  onPrev: () => void;
  onNext: () => void;
}

function AgcFooter({ item, surface, labels, onPrev, onNext }: AgcFooterProps) {
  return (
    <div data-slot="agent-gallery-footer" className={agcFooterClass()}>
      <p className={agcCaptionClass()}>
        <strong className="font-semibold text-foreground">{item.name}。</strong> {item.description}
      </p>
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          aria-label={labels.previousLabel}
          onClick={onPrev}
          className={agcNavBtnClass(surface)}
        >
          <ChevronLeft size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={labels.nextLabel}
          onClick={onNext}
          className={agcNavBtnClass(surface)}
        >
          <ChevronRight size={16} strokeWidth={1.8} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

interface AgcGalleryBodyProps {
  items: readonly GalleryItem[];
  activeIndex: number;
  surface: AgentGallerySurface;
  labels: AgentGalleryLabels;
  reducedMotion: boolean;
  onSelect: (nextIndex: number) => void;
}

function AgcGalleryBody({
  items,
  activeIndex,
  surface,
  labels,
  reducedMotion,
  onSelect,
}: AgcGalleryBodyProps) {
  const slots = useMemo(() => buildVisibleGallerySlots(items, activeIndex), [items, activeIndex]);
  const activeItem = items[activeIndex];
  if (!activeItem) return null;

  return (
    <>
      <div data-slot="agent-gallery-stage" className={agcStageClass()}>
        {slots.map((slot) => (
          <AgentGalleryPanel
            key={slot.item.id}
            item={slot.item}
            index={slot.index}
            active={slot.active}
            distance={slot.distance}
            surface={surface}
            labels={labels}
            reducedMotion={reducedMotion}
            onSelect={onSelect}
          />
        ))}
      </div>
      <AgcFooter
        item={activeItem}
        surface={surface}
        labels={labels}
        onPrev={() => onSelect(activeIndex - 1)}
        onNext={() => onSelect(activeIndex + 1)}
      />
    </>
  );
}

function useAgcGalleryState<TSource>(props: AgentGalleryProps<TSource>) {
  const adapted = useAdaptedData<AgentGalleryData, TSource>(props);
  const items = props.items ?? adapted?.items ?? EMPTY_GALLERY_ITEMS;
  const [internalIndex, setInternalIndex] = useState(() =>
    resolveDefaultGalleryIndex(items.length, props.defaultIndex),
  );
  const isControlled = props.activeIndex !== undefined;
  const activeIndex = wrapGalleryIndex(
    isControlled ? (props.activeIndex ?? 0) : internalIndex,
    items.length,
  );
  const { onIndexChange } = props;

  const selectIndex = useCallback(
    (nextRaw: number) => {
      if (items.length === 0) return;
      const next = wrapGalleryIndex(nextRaw, items.length);
      if (!isControlled) setInternalIndex(next);
      const nextItem = items[next];
      if (nextItem) onIndexChange?.(next, nextItem);
    },
    [isControlled, items, onIndexChange],
  );

  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_GALLERY_LABELS, ...props.labels }),
    [props.labels],
  );

  return {
    items,
    title: props.title ?? adapted?.title,
    subtitle: props.subtitle ?? adapted?.subtitle,
    activeIndex,
    selectIndex,
    labels,
    status: resolveDataStatus(props.status, items.length === 0),
  };
}

function useAgcKeyboardNav(activeIndex: number, selectIndex: (nextRaw: number) => void) {
  return useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        selectIndex(activeIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        selectIndex(activeIndex + 1);
      }
    },
    [activeIndex, selectIndex],
  );
}

export function AgentGallery<TSource = AgentGalleryData>(props: AgentGalleryProps<TSource>) {
  const regionId = useId();
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const state = useAgcGalleryState(props);
  const handleKeyDown = useAgcKeyboardNav(state.activeIndex, state.selectIndex);

  return (
    <section
      aria-label={props.label ?? `${state.labels.regionLabel} ${regionId}`}
      data-slot="agent-gallery"
      data-surface={surface}
      data-status={state.status}
      aria-busy={state.status === "loading" || undefined}
      onKeyDownCapture={handleKeyDown}
      className={agcRootClass(surface, props.className)}
      {...pickAgcSectionAttrs(props as AgentGalleryProps<unknown>)}
    >
      <AgcHeader title={state.title} subtitle={state.subtitle} surface={surface} />
      <DataState
        status={state.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        skeletonRows={4}
        className="flex w-full flex-col items-center"
      >
        <AgcGalleryBody
          items={state.items}
          activeIndex={state.activeIndex}
          surface={surface}
          labels={state.labels}
          reducedMotion={reducedMotion}
          onSelect={state.selectIndex}
        />
      </DataState>
    </section>
  );
}

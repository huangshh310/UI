import {
  CheckCircle2,
  ChevronDown,
  FileSpreadsheet,
  FileText,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import {
  AGC_SCREEN_EASE,
  buildAgcBadgeGrad,
  buildAgcSlideMotion,
  buildGallerySparkline,
  getGalleryOwnerInitial,
  resolveGalleryFiles,
  resolveGalleryKpis,
} from "./agent-gallery.a-model.js";
import type {
  AgentGalleryLabels,
  GalleryItem,
  GalleryKpiItem,
  GallerySharedFile,
} from "./agent-gallery.types.js";
import {
  AGC_SCREEN_ADD_BTN_CLASS,
  AGC_SCREEN_FILTER_CLASS,
  AGC_SCREEN_KPI_CLASS,
  AGC_SCREEN_ROW_CLASS,
  AGC_SCREEN_SEARCH_CLASS,
  AGC_SCREEN_SHELL_CLASS,
  AGC_SCREEN_TAB_ACTIVE_CLASS,
  AGC_SCREEN_TAB_IDLE_CLASS,
  agcFileBadgeClass,
} from "./agent-gallery.variants.js";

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

export interface AgentGalleryScreenProps {
  item: GalleryItem;
  labels: AgentGalleryLabels;
  reducedMotion: boolean;
}

export function AgentGalleryScreen({ item, labels, reducedMotion }: AgentGalleryScreenProps) {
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

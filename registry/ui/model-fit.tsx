// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/** ModelFit：评估本机可用显存对多款本地开源模型在不同量化精度下的适配度。 */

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
import { Cpu, Laptop, Layers } from "lucide-react";
import {
  animate,
  motion,
  type MotionValue,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";

export const mfitRoot = [
  "group/mfit @container/mfit box-border grid grid-cols-1 min-w-0 w-full max-w-[33.5rem] gap-4 overflow-hidden rounded-[14px] bg-card p-4 font-sans text-[13px] text-card-foreground antialiased tabular-nums",
  "shadow-[0_0_0_1px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_2px_8px_rgba(0,0,0,0.45)]",
  "data-[surface=classic]:max-w-[35rem] data-[surface=classic]:gap-[18px] data-[surface=classic]:rounded-[18px] data-[surface=classic]:p-[18px]",
  "data-[surface=classic]:shadow-[0_0_0_1px_var(--ui-border),0_2px_8px_rgba(0,0,0,0.06)] dark:data-[surface=classic]:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_4px_12px_rgba(0,0,0,0.5)]",
].join(" ");

export const mfitIconBox = [
  "inline-flex size-[30px] shrink-0 items-center justify-center rounded-lg border border-border/75 bg-muted/35 text-foreground",
  "group-data-[surface=classic]/mfit:size-[34px] group-data-[surface=classic]/mfit:rounded-[10px]",
].join(" ");

export const mfitSwitchWrap = [
  "inline-flex shrink-0 items-center gap-0.5 rounded-lg bg-muted/75 p-0.5",
  "group-data-[surface=classic]/mfit:rounded-full group-data-[surface=classic]/mfit:p-1",
].join(" ");

export const mfitSwitchBtn = [
  "relative inline-flex h-6 cursor-pointer items-center justify-center rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors",
  "hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
  "data-[active=true]:text-foreground",
  "group-data-[surface=classic]/mfit:rounded-full group-data-[surface=classic]/mfit:px-2.5",
].join(" ");

export const mfitFooter = [
  "flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted/65 px-3 py-2 text-xs text-muted-foreground",
  "group-data-[surface=classic]/mfit:rounded-xl group-data-[surface=classic]/mfit:border group-data-[surface=classic]/mfit:border-border/75 group-data-[surface=classic]/mfit:bg-muted/45 group-data-[surface=classic]/mfit:px-3.5 group-data-[surface=classic]/mfit:py-2.5 group-data-[surface=classic]/mfit:shadow-2xs",
].join(" ");

export const TIER_COLOR_VAR: Record<ModelFitTier, string> = {
  fast: "var(--ui-context-summary)",
  well: "var(--ui-trail)",
  tight: "var(--ui-context-tools)",
  no: "var(--ui-destructive)",
};
export type ModelFitSurface = "clean" | "classic";

export type ModelFitTier = "fast" | "well" | "tight" | "no";

export interface FitQuant {
  id: string;
  label: string;
  /** 每个参数占用的位数，用于未指定实测体积时估算内存占用 */
  bitsPerWeight: number;
}

export interface FitModel {
  id: string;
  name: string;
  /** 参数量（十亿 B），如 8、14、70 */
  params: number;
  context?: string;
  icon?: ReactNode;
  /** 可选按量化 id 指定的实测内存占用（GB） */
  sizes?: Record<string, number>;
}

export interface FitMachine {
  name: string;
  detail?: string;
  /** 机器总内存（GB） */
  total: number;
  /** 可供模型使用的内存上限（GB） */
  free: number;
  icon?: ReactNode;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface ModelFitData {
  /** 评估所在的机器 */
  machine: FitMachine;
  /** 待评估的模型 */
  models: FitModel[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ModelFitLabels extends DataStateLabels {
  /** 区域无障碍名称，无数据时也作为标题展示 */
  title: string;
  /** 量化切换组的无障碍名称 */
  quantGroup: string;
  /** 机器未提供 detail 时的内存说明，参数为已格式化的总内存 */
  machineMemory: (total: string) => string;
  /** 模型行的可用内存后缀，参数为已格式化的可用内存 */
  ofFree: (free: string) => string;
  /** 底部汇总：当前量化下可运行的模型数 */
  summary: (quant: string, fitCount: number, total: number) => string;
  /** 底部可用内存，参数为已格式化的可用内存 */
  available: (free: string) => string;
  /** 适配等级的读屏文案 */
  tiers: Record<ModelFitTier, string>;
}

export interface ModelFitBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 量化档位（UI 配置），默认 Q4 / Q5 / Q8 / F16 */
  quants?: FitQuant[];
  /** 受控的当前量化 id */
  quant?: string;
  /** 非受控的初始量化 id，默认第一档 */
  defaultQuant?: string;
  /** 切换量化时调用 */
  onQuantChange?: (quant: string) => void;
  surface?: ModelFitSurface;
  /** 覆盖内存数值（GB）格式化 */
  formatValue?: (gb: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ModelFitLabels>;
}

export type ModelFitProps<TSource = ModelFitData> = ModelFitBaseProps &
  DataSourceProps<ModelFitData, TSource>;
function nextQuantIndex(key: string, index: number, total: number): number {
  if (key === "ArrowRight") return (index + 1) % total;
  if (key === "ArrowLeft") return (index - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return -1;
}

const QuantOptionButton = ({
  item,
  active,
  layoutId,
  reducedMotion,
  onSelect,
  onKeyDown,
}: {
  item: FitQuant;
  active: boolean;
  layoutId: string;
  reducedMotion: boolean;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent) => void;
}) => {
  const spring = reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 520, damping: 36 };
  return (
    <button
      type="button"
      aria-pressed={active}
      data-active={active}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={mfitSwitchBtn}
    >
      {active && (
        <motion.span
          layoutId={reducedMotion ? undefined : layoutId}
          transition={spring}
          className="absolute inset-0 rounded-md bg-card shadow-2xs group-data-[surface=classic]/mfit:rounded-full"
        />
      )}
      <span className="relative z-10">{item.label}</span>
    </button>
  );
};

const QuantSwitcher = ({
  quants,
  activeId,
  onSelect,
  layoutId,
  view,
}: {
  quants: readonly FitQuant[];
  activeId: string;
  onSelect: (id: string) => void;
  layoutId: string;
  view: FitView;
}) => {
  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const next = nextQuantIndex(event.key, index, quants.length);
    if (next < 0) return;
    event.preventDefault();
    const target = quants[next];
    if (target) onSelect(target.id);
  };

  return (
    <fieldset
      aria-label={view.labels.quantGroup}
      data-slot="model-fit-quants"
      className={`m-0 border-0 ${mfitSwitchWrap}`}
    >
      {quants.map((item, index) => (
        <QuantOptionButton
          key={item.id}
          item={item}
          active={item.id === activeId}
          layoutId={layoutId}
          reducedMotion={view.reducedMotion}
          onSelect={() => onSelect(item.id)}
          onKeyDown={(e) => handleKeyDown(e, index)}
        />
      ))}
    </fieldset>
  );
};

const FitMachineHeader = ({
  machine,
  quants,
  activeId,
  onSelect,
  layoutId,
  view,
}: {
  machine?: FitMachine | undefined;
  quants: readonly FitQuant[];
  activeId: string;
  onSelect: (id: string) => void;
  layoutId: string;
  view: FitView;
}) => (
  <div data-slot="model-fit-header" className="flex flex-wrap items-center justify-between gap-2.5">
    <div className="flex min-w-0 items-center gap-2.5">
      <div className={mfitIconBox} aria-hidden="true">
        {machine?.icon ?? <Laptop className="size-4" />}
      </div>
      <div className="min-w-0">
        <p className="truncate font-semibold text-foreground group-data-[surface=clean]/mfit:font-medium">
          {machine?.name ?? view.labels.title}
        </p>
        {machine && (
          <p className="truncate text-xs text-muted-foreground">
            {machine.detail ?? view.labels.machineMemory(view.formatCapacity(machine.total))}
          </p>
        )}
      </div>
    </div>
    <QuantSwitcher
      quants={quants}
      activeId={activeId}
      onSelect={onSelect}
      layoutId={layoutId}
      view={view}
    />
  </div>
);
export const DEFAULT_MODEL_FIT_LABELS: ModelFitLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无可评估的模型",
  title: "模型显存适配",
  quantGroup: "量化精度",
  machineMemory: (total) => `${total} GB 内存`,
  ofFree: (free) => ` / ${free} GB`,
  summary: (quant, fitCount, total) => `${quant} 下 ${fitCount} / ${total} 款可运行`,
  available: (free) => `${free} GB 可用`,
  tiers: { fast: "流畅运行", well: "可良好运行", tight: "勉强运行", no: "内存不足" },
};

export const DEFAULT_FIT_QUANTS: FitQuant[] = [
  { id: "Q4", label: "Q4", bitsPerWeight: 4.5 },
  { id: "Q5", label: "Q5", bitsPerWeight: 5.5 },
  { id: "Q8", label: "Q8", bitsPerWeight: 8.5 },
  { id: "F16", label: "F16", bitsPerWeight: 16 },
];

interface EvaluatedFitModel {
  model: FitModel;
  sizeGb: number;
  ratio: number;
  tier: ModelFitTier;
  fits: boolean;
  bars: number;
  fillPct: number;
  overflowPct: number;
}

const FREE_LINE_PCT = 76;

export function estimateModelMemoryGb(model: FitModel, quant: FitQuant): number {
  const explicit = model.sizes?.[quant.id];
  if (explicit !== undefined) return explicit;
  return Number(((model.params * quant.bitsPerWeight) / 8 + 0.6).toFixed(1));
}

export function classifyFitTier(ratio: number): {
  tier: ModelFitTier;
  bars: number;
  fits: boolean;
} {
  if (ratio < 0.5) return { tier: "fast", bars: 4, fits: true };
  if (ratio < 0.8) return { tier: "well", bars: 3, fits: true };
  if (ratio <= 1) return { tier: "tight", bars: 2, fits: true };
  return { tier: "no", bars: 1, fits: false };
}

export function formatGbValue(gb: number): string {
  if (gb >= 100) return String(Math.round(gb));
  return gb.toFixed(1);
}

export function evaluateFitModels(
  models: readonly FitModel[],
  machine: FitMachine,
  quant: FitQuant,
): { items: EvaluatedFitModel[]; fitCount: number } {
  const safeFree = Math.max(0.1, machine.free);
  const items: EvaluatedFitModel[] = models.map((model) => {
    const sizeGb = estimateModelMemoryGb(model, quant);
    const ratio = sizeGb / safeFree;
    const { tier, bars, fits } = classifyFitTier(ratio);
    const fillPct = Math.min(FREE_LINE_PCT, ratio * FREE_LINE_PCT);
    const overflowPct =
      ratio > 1 ? Math.min(100 - FREE_LINE_PCT, (ratio - 1) * (100 - FREE_LINE_PCT) * 1.1) : 0;
    return { model, sizeGb, ratio, tier, fits, bars, fillPct, overflowPct };
  });
  const fitCount = items.filter((item) => item.fits).length;
  return { items, fitCount };
}
/** 渲染所需的文案、格式化与动效偏好 */
interface FitView {
  labels: ModelFitLabels;
  /** 模型内存占用格式化 */
  formatSize: (gb: number) => string;
  /** 机器内存容量格式化 */
  formatCapacity: (gb: number) => string;
  reducedMotion: boolean;
}

const SignalMeter = ({ bars, tier }: { bars: number; tier: ModelFitTier }) => {
  const heights = [4, 6, 8, 10];
  return (
    <span className="inline-flex shrink-0 items-end gap-[2px]" aria-hidden="true">
      {heights.map((height, idx) => (
        <span
          key={height}
          style={{
            height: `${height}px`,
            backgroundColor: idx < bars ? TIER_COLOR_VAR[tier] : "var(--ui-border)",
          }}
          className="w-[2.5px] rounded-full transition-colors duration-(--ui-duration-fast)"
        />
      ))}
    </span>
  );
};

/** 数值补间只驱动 MotionValue，不在每帧 setState */
function useTweenText(
  target: number,
  reducedMotion: boolean,
  format: (value: number) => string,
): MotionValue<string> {
  const value = useMotionValue(target);
  useEffect(() => {
    if (reducedMotion) {
      value.set(target);
      return;
    }
    const ctrl = animate(value, target, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
    return () => ctrl.stop();
  }, [value, target, reducedMotion]);
  return useTransform(value, format);
}

const FitProgressTrack = ({
  item,
  reducedMotion,
}: {
  item: EvaluatedFitModel;
  reducedMotion: boolean;
}) => {
  const color = TIER_COLOR_VAR[item.tier];
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted group-data-[surface=classic]/mfit:h-[7px]">
      <motion.span
        initial={false}
        animate={{ width: `${item.fillPct}%`, backgroundColor: color }}
        transition={transition}
        className="absolute inset-y-0 left-0 rounded-l-full"
      />
      {item.overflowPct > 0 && (
        <motion.span
          initial={false}
          animate={{ width: `${item.overflowPct}%` }}
          transition={transition}
          style={{
            left: `${FREE_LINE_PCT}%`,
            background: `linear-gradient(90deg, ${color}, color-mix(in srgb, ${color} 22%, transparent))`,
          }}
          className="absolute inset-y-0 rounded-r-full"
        />
      )}
      <span
        aria-hidden="true"
        style={{ left: `${FREE_LINE_PCT}%` }}
        className="pointer-events-none absolute -top-0.5 -bottom-0.5 w-px border-l border-dashed border-muted-foreground/60"
      />
    </div>
  );
};

const FitModelRow = ({
  item,
  freeGb,
  view,
}: {
  item: EvaluatedFitModel;
  freeGb: number;
  view: FitView;
}) => {
  const { reducedMotion, labels } = view;
  const shownGb = useTweenText(item.sizeGb, reducedMotion, view.formatSize);
  return (
    <div
      data-slot="model-fit-item"
      data-tier={item.tier}
      className="grid grid-cols-1 min-w-0 gap-1.5"
    >
      <div className="flex min-w-0 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground">
            {item.model.icon ?? <Cpu className="size-3.5" aria-hidden="true" />}
          </span>
          <span title={item.model.name} className="truncate font-medium text-foreground">
            {item.model.name}
          </span>
          <SignalMeter bars={item.bars} tier={item.tier} />
          <span className="sr-only">{labels.tiers[item.tier]}</span>
        </div>
        <span className="shrink-0 text-xs tabular-nums">
          <motion.strong className="font-semibold text-foreground">{shownGb}</motion.strong>
          <span className="text-muted-foreground">
            {labels.ofFree(view.formatCapacity(freeGb))}
          </span>
        </span>
      </div>
      <FitProgressTrack item={item} reducedMotion={reducedMotion} />
    </div>
  );
};

const FitFooterBar = ({
  fitCount,
  totalCount,
  quantLabel,
  freeGb,
  view,
}: {
  fitCount: number;
  totalCount: number;
  quantLabel: string;
  freeGb: number;
  view: FitView;
}) => (
  <div data-slot="model-fit-summary" className={mfitFooter}>
    <span className="inline-flex items-center gap-1.5 text-foreground">
      <Layers className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <span>{view.labels.summary(quantLabel, fitCount, totalCount)}</span>
    </span>
    <span className="inline-flex items-center gap-1.5 tabular-nums">
      <Cpu className="size-3.5" aria-hidden="true" />
      <span>{view.labels.available(view.formatCapacity(freeGb))}</span>
    </span>
  </div>
);
const formatCapacityGb = (gb: number): string =>
  Number.isInteger(gb) ? String(gb) : formatGbValue(gb);

function stripModelFitProps<TSource>(props: ModelFitProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    quants: _q,
    quant: _qt,
    defaultQuant: _dq,
    onQuantChange: _oq,
    surface: _s,
    formatValue: _fv,
    labels: _lb,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function useFitView(props: Pick<ModelFitBaseProps, "labels" | "formatValue">): FitView {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo(
    () => ({
      ...DEFAULT_MODEL_FIT_LABELS,
      ...props.labels,
      tiers: { ...DEFAULT_MODEL_FIT_LABELS.tiers, ...props.labels?.tiers },
    }),
    [props.labels],
  );
  return {
    labels,
    formatSize: props.formatValue ?? formatGbValue,
    formatCapacity: props.formatValue ?? formatCapacityGb,
    reducedMotion,
  };
}

function useQuantState(
  props: Pick<ModelFitBaseProps, "quants" | "quant" | "defaultQuant" | "onQuantChange">,
) {
  const quants = props.quants ?? DEFAULT_FIT_QUANTS;
  const [innerQuant, setInnerQuant] = useState(props.defaultQuant ?? quants[0]?.id ?? "Q4");
  const activeId = props.quant ?? innerQuant;
  const activeQuant = quants.find((q) => q.id === activeId) ?? quants[0] ?? DEFAULT_FIT_QUANTS[0]!;
  const handleSelect = (nextId: string) => {
    if (props.quant === undefined) setInnerQuant(nextId);
    props.onQuantChange?.(nextId);
  };
  return { quants, activeQuant, handleSelect };
}

function ModelFitDataRegion<TSource>({
  props,
  status,
  settled,
  view,
}: {
  props: ModelFitProps<TSource>;
  status: ReturnType<typeof resolveDataStatus>;
  settled: { data: ModelFitData; evaluated: ReturnType<typeof evaluateFitModels> } | null;
  view: FitView;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={view.labels}
      skeletonRows={4}
    >
      {settled && (
        <div
          data-slot="model-fit-grid"
          className="grid grid-cols-1 min-w-0 gap-x-5 gap-y-3.5 @min-[26rem]/mfit:grid-cols-2"
        >
          {settled.evaluated.items.map((item) => (
            <FitModelRow
              key={item.model.id}
              item={item}
              freeGb={settled.data.machine.free}
              view={view}
            />
          ))}
        </div>
      )}
    </DataState>
  );
}

export function ModelFit<TSource = ModelFitData>(props: ModelFitProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.models.length === 0);
  const surface = props.surface ?? "clean";
  const layoutId = `mfit-pill-${useId()}`;
  const view = useFitView(props);
  const { quants, activeQuant, handleSelect } = useQuantState(props);
  const evaluated = useMemo(
    () => (data ? evaluateFitModels(data.models, data.machine, activeQuant) : null),
    [data, activeQuant],
  );
  const settled = status === "success" && data && evaluated ? { data, evaluated } : null;

  return (
    <article
      aria-label={view.labels.title}
      aria-busy={status === "loading" || undefined}
      data-slot="model-fit"
      data-surface={surface}
      data-status={status}
      className={cn(mfitRoot, props.className)}
      {...stripModelFitProps(props)}
    >
      <FitMachineHeader
        machine={data?.machine}
        quants={quants}
        activeId={activeQuant.id}
        onSelect={handleSelect}
        layoutId={layoutId}
        view={view}
      />
      <ModelFitDataRegion props={props} status={status} settled={settled} view={view} />
      {settled && (
        <FitFooterBar
          fitCount={settled.evaluated.fitCount}
          totalCount={settled.data.models.length}
          quantLabel={activeQuant.label}
          freeGb={settled.data.machine.free}
          view={view}
        />
      )}
    </article>
  );
}

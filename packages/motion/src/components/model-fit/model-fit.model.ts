import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type {
  FitMachine,
  FitModel,
  FitQuant,
  ModelFitLabels,
  ModelFitTier,
} from "./model-fit.types.js";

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

export interface EvaluatedFitModel {
  model: FitModel;
  sizeGb: number;
  ratio: number;
  tier: ModelFitTier;
  fits: boolean;
  bars: number;
  fillPct: number;
  overflowPct: number;
}

export const FREE_LINE_PCT = 76;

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

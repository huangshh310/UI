"use client";

/** ModelFit：评估本机可用显存对多款本地开源模型在不同量化精度下的适配度。 */
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import { FitMachineHeader } from "./model-fit.header.js";
import {
  DEFAULT_FIT_QUANTS,
  DEFAULT_MODEL_FIT_LABELS,
  evaluateFitModels,
  formatGbValue,
} from "./model-fit.model.js";
import { FitFooterBar, FitModelRow, type FitView } from "./model-fit.parts.js";
import type { ModelFitBaseProps, ModelFitData, ModelFitProps } from "./model-fit.types.js";
import { mfitRoot } from "./model-fit.variants.js";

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

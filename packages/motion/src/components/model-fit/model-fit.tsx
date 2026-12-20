"use client";

/** ModelFit：评估本机可用显存对多款本地开源模型在不同量化精度下的适配度。 */
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import { DEFAULT_FIT_QUANTS, evaluateFitModels } from "./model-fit.model.js";
import { FitFooterBar, FitMachineHeader, FitModelRow } from "./model-fit.parts.js";
import type { ModelFitProps } from "./model-fit.types.js";
import { mfitRoot } from "./model-fit.variants.js";

function stripModelFitProps(props: ModelFitProps) {
  const {
    models: _m,
    machine: _mc,
    quants: _q,
    quant: _qt,
    defaultQuant: _dq,
    onQuantChange: _oq,
    surface: _s,
    title: _t,
    className: _c,
    ...rest
  } = props;
  return rest;
}

function useModelFitState(props: ModelFitProps) {
  const quants = props.quants ?? DEFAULT_FIT_QUANTS;
  const [innerQuant, setInnerQuant] = useState(props.defaultQuant ?? quants[0]?.id ?? "Q4");
  const activeId = props.quant ?? innerQuant;
  const activeQuant = quants.find((q) => q.id === activeId) ?? quants[0] ?? DEFAULT_FIT_QUANTS[0]!;
  const { items, fitCount } = useMemo(
    () => evaluateFitModels(props.models, props.machine, activeQuant),
    [props.models, props.machine, activeQuant],
  );
  const handleSelect = (nextId: string) => {
    if (props.quant === undefined) setInnerQuant(nextId);
    props.onQuantChange?.(nextId);
  };
  return { quants, activeQuant, items, fitCount, handleSelect };
}

export function ModelFit(props: ModelFitProps) {
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const layoutId = `mfit-pill-${useId()}`;
  const state = useModelFitState(props);

  return (
    <article
      aria-label={props.title ?? "模型显存适配"}
      data-slot="model-fit"
      data-surface={surface}
      className={cn(mfitRoot, props.className)}
      {...stripModelFitProps(props)}
    >
      <FitMachineHeader
        machine={props.machine}
        quants={state.quants}
        activeId={state.activeQuant.id}
        onSelect={state.handleSelect}
        layoutId={layoutId}
        reducedMotion={reducedMotion}
      />
      <div className="grid grid-cols-1 min-w-0 gap-x-5 gap-y-3.5 @min-[26rem]/mfit:grid-cols-2">
        {state.items.map((item) => (
          <FitModelRow
            key={item.model.id}
            item={item}
            freeGb={props.machine.free}
            reducedMotion={reducedMotion}
          />
        ))}
      </div>
      <FitFooterBar
        fitCount={state.fitCount}
        totalCount={props.models.length}
        quantLabel={state.activeQuant.label}
        freeGb={props.machine.free}
      />
    </article>
  );
}

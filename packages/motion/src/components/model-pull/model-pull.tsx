"use client";

/** ModelPull：展示本地模型分片下载、摘要校验、载入显存与就绪/重试全生命周期的拉取进度卡片。 */
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useMemo } from "react";
import { PullFooterBar } from "./model-pull.footer.js";
import { computePullTotals } from "./model-pull.model.js";
import { PullHeader, PullLayerRow } from "./model-pull.parts.js";
import type { ModelPullProps } from "./model-pull.types.js";
import { mplRoot } from "./model-pull.variants.js";

function stripModelPullProps(props: ModelPullProps) {
  const {
    model: _m,
    layers: _l,
    phase: _p,
    speed: _sp,
    eta: _e,
    loaded: _ld,
    error: _er,
    onRun: _or,
    onRetry: _rt,
    surface: _sf,
    title: _t,
    className: _c,
    ...rest
  } = props;
  return rest;
}

export function ModelPull(props: ModelPullProps) {
  const surface = props.surface ?? "clean";
  const reducedMotion = Boolean(useReducedMotion());
  const totals = useMemo(
    () => computePullTotals(props.layers, props.phase, props.loaded ?? 0),
    [props.layers, props.phase, props.loaded],
  );

  return (
    <article
      aria-label={props.title ?? "模型拉取进度"}
      data-slot="model-pull"
      data-surface={surface}
      data-phase={props.phase}
      className={cn(mplRoot, props.className)}
      {...stripModelPullProps(props)}
    >
      <PullHeader
        model={props.model}
        totalBytes={totals.totalBytes}
        phase={props.phase}
        pullPct={totals.pullPct}
        loadPct={totals.loadPct}
      />
      <ul className="m-0 grid grid-cols-1 min-w-0 list-none gap-1.5 p-0">
        {props.layers.map((layer) => (
          <PullLayerRow
            key={layer.id}
            layer={layer}
            phase={props.phase}
            reducedMotion={reducedMotion}
          />
        ))}
      </ul>
      <PullFooterBar
        phase={props.phase}
        speed={props.speed}
        eta={props.eta}
        loadPct={totals.loadPct}
        verifiedCount={totals.verifiedCount}
        totalLayers={props.layers.length}
        error={props.error ?? "下载已中断"}
        reducedMotion={reducedMotion}
        onRun={props.onRun}
        onRetry={props.onRetry}
      />
    </article>
  );
}

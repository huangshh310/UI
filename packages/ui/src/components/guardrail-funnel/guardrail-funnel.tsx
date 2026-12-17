"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { GuardrailDetailPanel } from "./guardrail-funnel.detail.js";
import { GuardrailHeader } from "./guardrail-funnel.header.js";
import { computeFunnelGeometry } from "./guardrail-funnel.model.js";
import { GuardrailStageList } from "./guardrail-funnel.stages.js";
import { useGuardrailFunnelState } from "./guardrail-funnel.state.js";
import type { GuardrailFunnelProps } from "./guardrail-funnel.types.js";
import { guardrailFunnelMotion, guardrailFunnelVariants } from "./guardrail-funnel.variants.js";

function extractSectionRest(props: GuardrailFunnelProps) {
  const {
    stages: _s,
    title: _t,
    agent: _a,
    live: _l,
    liveLabel: _ll,
    surface: _sf,
    ranges: _rs,
    range: _r,
    defaultRange: _dr,
    onRangeChange: _orc,
    stage: _st,
    defaultStage: _ds,
    onStageChange: _osc,
    onAction: _oa,
    resolvedLabel: _rl,
    detailSlots: _dsl,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function GuardrailFunnelBody({
  props,
  baseId,
  headingId,
}: {
  props: GuardrailFunnelProps;
  baseId: string;
  headingId: string;
}) {
  const surface = props.surface ?? "clean";
  const controller = useGuardrailFunnelState(props);
  const geometry = useMemo(() => computeFunnelGeometry(props.stages), [props.stages]);
  const active = geometry.find((item) => item.stage.id === controller.previewStageId);

  return (
    <>
      <GuardrailHeader
        headingId={headingId}
        title={props.title ?? "安全护栏"}
        agent={props.agent}
        live={props.live ?? false}
        liveLabel={props.liveLabel ?? "实时"}
        surface={surface}
        ranges={props.ranges}
        selectedRangeId={controller.selectedRangeId}
        onSelectRange={controller.selectRange}
      />
      <GuardrailStageList
        listboxId={`${baseId}-listbox`}
        headingId={headingId}
        geometry={geometry}
        selectedStageId={controller.selectedStageId}
        activeStageId={controller.activeStageId}
        onSelectStage={controller.selectStage}
        onFocusStage={controller.focusStage}
        onResetPreview={controller.resetPreview}
      />
      <GuardrailDetailPanel
        active={active}
        surface={surface}
        detailSlots={Math.max(1, props.detailSlots ?? 3)}
        defaultResolvedLabel={props.resolvedLabel ?? "已由你放行"}
        isExampleResolved={controller.isExampleResolved}
        onTriggerAction={controller.triggerAction}
      />
      <output aria-live="polite" className="sr-only">
        {controller.announce}
      </output>
    </>
  );
}

export function GuardrailFunnel(props: GuardrailFunnelProps) {
  const baseId = useId();
  const headingId = `${baseId}-heading`;
  const surface = props.surface ?? "clean";

  return (
    <section
      aria-labelledby={headingId}
      data-slot="guardrail-funnel"
      data-surface={surface}
      className={cn(guardrailFunnelVariants, props.className)}
      {...extractSectionRest(props)}
    >
      <style>{guardrailFunnelMotion}</style>
      <GuardrailFunnelBody props={props} baseId={baseId} headingId={headingId} />
    </section>
  );
}

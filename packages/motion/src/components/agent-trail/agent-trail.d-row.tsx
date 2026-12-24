"use client";

import { TrailStatusMark, TrailStepMeta, TrailToolChip } from "./agent-trail.b-marks.js";
import type { AgentTrailStep, StepRowBarProps } from "./agent-trail.types.js";
import { AT_CLS, atStemClass, atStepTitleClass } from "./agent-trail.variants.js";

function StepRowLabel({ step }: { step: AgentTrailStep }) {
  return (
    <>
      <TrailToolChip
        tool={step.tool}
        toolKind={step.toolKind}
        icon={step.icon}
        pending={step.state === "pending"}
      />
      <span className={atStepTitleClass(step.state)}>{step.title}</span>
    </>
  );
}

function StepRowRail({
  step,
  isFirst,
  isLast,
  prevDone,
  branchOpen,
}: Pick<StepRowBarProps, "step" | "isFirst" | "isLast" | "prevDone" | "branchOpen">) {
  return (
    <div className="relative flex h-8 w-[18px] shrink-0 items-center justify-center">
      {!isFirst ? <span aria-hidden="true" className={atStemClass("top", prevDone)} /> : null}
      <TrailStatusMark state={step.state} gate={step.gate} />
      {!isLast && !branchOpen ? (
        <span aria-hidden="true" className={atStemClass("bottom", step.state === "done")} />
      ) : null}
    </div>
  );
}

export function StepRowBar(p: StepRowBarProps) {
  const { step, branchOpen, drawerOpen, gateBtnRef, ctrl } = p;
  const hasSubsteps = (step.substeps?.length ?? 0) > 0;
  const isWaiting = step.state === "waiting";
  const metaNode = (
    <TrailStepMeta
      step={step}
      liveTick={ctrl.liveTick}
      drawerOpen={drawerOpen}
      labels={ctrl.labels}
      gateBtnRef={gateBtnRef}
      onToggleDrawer={() => ctrl.onToggleDrawer(step.id)}
    />
  );
  return (
    <div data-slot="at-step-row" className={AT_CLS.stepRow}>
      <StepRowRail
        step={step}
        isFirst={p.isFirst}
        isLast={p.isLast}
        prevDone={p.prevDone}
        branchOpen={branchOpen}
      />
      {hasSubsteps ? (
        <>
          <button
            type="button"
            data-slot="at-step-toggle"
            aria-expanded={branchOpen}
            onClick={() => ctrl.onToggleExpand(step.id)}
            className={AT_CLS.stepToggleBtn}
          >
            <StepRowLabel step={step} />
            {!isWaiting ? metaNode : null}
          </button>
          {isWaiting ? metaNode : null}
        </>
      ) : (
        <div className={AT_CLS.stepStaticBody}>
          <StepRowLabel step={step} />
          {metaNode}
        </div>
      )}
    </div>
  );
}

"use client";

import { cn } from "@matt-ui/utils";
import { Reorder } from "motion/react";
import { useId, useRef } from "react";
import { summarizePlan } from "./agent-plan.model.js";
import { PlanAddRow, PlanFooter, PlanHeader } from "./agent-plan.parts.js";
import { PlanStepRow, type PlanRowActions } from "./agent-plan.row.js";
import { usePlanState, useStatusAnnouncements } from "./agent-plan.state.js";
import type { AgentPlanProps } from "./agent-plan.types.js";
import { planStyles } from "./agent-plan.variants.js";

function usePlanRows(state: ReturnType<typeof usePlanState>, onRetry?: (id: string) => void) {
  const rowRefs = useRef<Map<string, HTMLElement>>(new Map());
  const registerRow = (id: string, el: HTMLElement | null) => {
    if (el) rowRefs.current.set(id, el);
    else rowRefs.current.delete(id);
  };
  const actions: PlanRowActions = {
    onRename: state.rename,
    onRemove: state.remove,
    onMove: (from, to) => {
      const movedId = state.steps[from]?.id;
      state.move(from, to);
      if (movedId) requestAnimationFrame(() => rowRefs.current.get(movedId)?.focus());
    },
    onFocusIndex: (idx) => {
      const target = state.steps[idx];
      if (target) rowRefs.current.get(target.id)?.focus();
    },
    onRetry,
  };
  return { registerRow, actions };
}

function PlanStepList({
  title,
  state,
  isDraft,
  hintId,
  onRetry,
}: {
  title: string;
  state: ReturnType<typeof usePlanState>;
  isDraft: boolean;
  hintId: string;
  onRetry?: (id: string) => void;
}) {
  const { registerRow, actions } = usePlanRows(state, onRetry);
  return (
    <Reorder.Group
      axis="y"
      values={[...state.steps]}
      onReorder={isDraft ? state.reorder : () => {}}
      aria-label={title}
      className={planStyles.list}
    >
      {state.steps.map((step, index) => (
        <PlanStepRow
          key={step.id}
          step={step}
          index={index}
          total={state.steps.length}
          isDraft={isDraft}
          hintId={hintId}
          registerRow={registerRow}
          actions={actions}
        />
      ))}
    </Reorder.Group>
  );
}

function splitPlanProps(props: AgentPlanProps) {
  const {
    steps: _s,
    defaultSteps: _d,
    status = "draft",
    onChange: _oc,
    onRun,
    onCancel,
    onRetry,
    title = "执行计划",
    estimate,
    className,
    ...rest
  } = props;
  return { status, onRun, onCancel, onRetry, title, estimate, className, rest };
}

export function AgentPlan(props: AgentPlanProps) {
  const { status, onRun, onCancel, onRetry, title, estimate, className, rest } =
    splitPlanProps(props);
  const instanceId = useId();
  const hintId = useId();
  const state = usePlanState(props);
  useStatusAnnouncements(state.steps, status, state.setAnnouncement);
  const summary = summarizePlan(state.steps, status);

  return (
    <section
      data-slot="agent-plan"
      aria-label={`${title} ${instanceId}`}
      className={cn(planStyles.shell, className)}
      {...rest}
    >
      <PlanHeader
        title={title}
        count={summary.total}
        estimate={estimate}
        isDraft={summary.isDraft}
      />
      <p id={hintId} className="sr-only">
        按 Enter 重命名，按 Alt 加方向键移动顺序，按 Delete 删除步骤。
      </p>
      <PlanStepList
        title={title}
        state={state}
        isDraft={summary.isDraft}
        hintId={hintId}
        onRetry={onRetry}
      />
      <PlanAddRow isDraft={summary.isDraft} onAdd={state.add} />
      <PlanFooter
        status={status}
        steps={state.steps}
        activePos={summary.activePos}
        failedIndex={summary.failedIndex}
        onRun={onRun}
        onCancel={onCancel}
      />
      <output aria-live="polite" className="sr-only">
        {state.announcement}
      </output>
    </section>
  );
}

"use client";

import { motion } from "motion/react";
import { type RefObject, useEffect, useRef } from "react";
import {
  AT_CURVE_HEIGHT,
  computeBranchMetrics,
  computeSubstepWindow,
} from "./agent-trail.a-model.js";
import type {
  AgentTrailSubstep,
  BranchRailSvgProps,
  DrawerActionsProps,
  SubstepListProps,
  TrailApprovalDrawerProps,
  TrailBranchProps,
} from "./agent-trail.types.js";
import {
  AT_CLS,
  AT_SPRING,
  atSubstepDotClass,
  atSubstepTitleClass,
} from "./agent-trail.variants.js";

function BranchRailSvg({ metrics, isLast, isRunning, parentDone }: BranchRailSvgProps) {
  const stroke = parentDone ? "var(--ui-trail)" : "var(--ui-border-strong)";
  const showSpark = isRunning && metrics.activeRowIdx >= 0;
  return (
    <svg
      data-slot="at-branch-svg"
      width={28}
      height={metrics.totalHeight}
      viewBox={`0 0 28 ${metrics.totalHeight}`}
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-2 shrink-0"
    >
      <path d="M9 0 C9 8 21 6 21 14" stroke={stroke} strokeWidth="1.5" />
      <line
        x1="21"
        y1={AT_CURVE_HEIGHT}
        x2="21"
        y2={metrics.spineEnd}
        stroke={stroke}
        strokeWidth="1.5"
      />
      {!isLast ? (
        <path
          transform={`translate(0 ${metrics.spineEnd})`}
          d="M21 0 C21 8 9 6 9 14"
          stroke={stroke}
          strokeWidth="1.5"
        />
      ) : null}
      {showSpark ? (
        <path
          data-slot="at-spark"
          d={`M9 0 C9 8 21 6 21 14 L21 ${metrics.activeY}`}
          pathLength={100}
          stroke="var(--ui-trail)"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      ) : null}
    </svg>
  );
}

function SubstepRow({ substep, parentDone }: { substep: AgentTrailSubstep; parentDone: boolean }) {
  return (
    <li
      data-slot="at-substep-row"
      data-state={substep.state}
      className="relative flex h-6 list-none items-center gap-2 pr-2 pl-2"
    >
      <span className="relative inline-flex w-[28px] shrink-0 items-center justify-center pl-[14px]">
        {substep.state === "running" ? (
          <span
            data-slot="at-halo"
            aria-hidden="true"
            className="pointer-events-none absolute size-[5px] rounded-full bg-trail"
          />
        ) : null}
        <span data-slot="at-substep-dot" className={atSubstepDotClass(substep.state, parentDone)} />
      </span>
      <span className={atSubstepTitleClass(substep.state)}>{substep.title}</span>
      {substep.detail ? (
        <span data-slot="at-substep-detail" className={AT_CLS.substepDetail}>
          {substep.detail}
        </span>
      ) : null}
    </li>
  );
}

function FoldRow({ label, slot, onClick }: { label: string; slot: string; onClick: () => void }) {
  return (
    <li className="relative flex h-6 list-none items-center gap-2 pr-2 pl-2">
      <span className="inline-flex w-[28px] shrink-0 items-center justify-center pl-[14px]">
        <span className="inline-block size-1 rounded-full bg-border-strong" aria-hidden="true" />
      </span>
      <button type="button" data-slot={slot} onClick={onClick} className={AT_CLS.foldBtn}>
        {label}
      </button>
    </li>
  );
}

function SubstepList({ step, win, labels, onShowAllChange }: SubstepListProps) {
  return (
    <ol aria-label={step.title} className="m-0 p-0">
      {win.hiddenBefore > 0 ? (
        <FoldRow
          label={labels.earlierSubsteps(win.hiddenBefore)}
          slot="at-substeps-earlier"
          onClick={() => onShowAllChange(true)}
        />
      ) : null}
      {win.visible.map((substep) => (
        <SubstepRow key={substep.id} substep={substep} parentDone={step.state === "done"} />
      ))}
      {win.hiddenAfter > 0 ? (
        <FoldRow
          label={labels.moreSubsteps(win.hiddenAfter)}
          slot="at-substeps-more"
          onClick={() => onShowAllChange(true)}
        />
      ) : null}
      {win.canFold ? (
        <FoldRow
          label={labels.collapseSubsteps}
          slot="at-substeps-collapse"
          onClick={() => onShowAllChange(false)}
        />
      ) : null}
    </ol>
  );
}

export function TrailSubstepBranch({
  step,
  isLast,
  showAll,
  reducedMotion,
  labels,
  onShowAllChange,
}: TrailBranchProps) {
  const substeps = step.substeps ?? [];
  if (substeps.length === 0) return null;
  const win = computeSubstepWindow(substeps, showAll);
  const metrics = computeBranchMetrics(win, isLast);
  return (
    <motion.div
      data-slot="at-branch"
      initial={reducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={reducedMotion ? { duration: 0 } : AT_SPRING}
      className={isLast ? "relative -mt-2 pt-[14px]" : "relative -mt-2 pt-[14px] pb-[14px]"}
    >
      <BranchRailSvg
        metrics={metrics}
        isLast={isLast}
        isRunning={step.state === "running"}
        parentDone={step.state === "done"}
      />
      <SubstepList step={step} win={win} labels={labels} onShowAllChange={onShowAllChange} />
    </motion.div>
  );
}

function DrawerActions({
  stepId,
  hasAsk,
  labels,
  approveBtnRef,
  onClose,
  onApprove,
  onDecline,
}: DrawerActionsProps) {
  return (
    <div
      className={
        hasAsk
          ? "mt-2 flex items-center justify-end gap-1.5"
          : "flex items-center justify-end gap-1.5"
      }
    >
      <button
        type="button"
        data-slot="at-decline-btn"
        onClick={() => {
          onDecline?.(stepId);
          onClose();
        }}
        className={AT_CLS.declineBtn}
      >
        {labels.decline}
      </button>
      <button
        ref={approveBtnRef}
        type="button"
        data-slot="at-approve-btn"
        onClick={() => {
          onApprove?.(stepId);
          onClose();
        }}
        className={AT_CLS.approveBtn}
      >
        {labels.approve}
      </button>
    </div>
  );
}

function useDrawerEscape(
  drawerRef: RefObject<HTMLElement | null>,
  gateBtnRef: RefObject<HTMLButtonElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    const el = drawerRef.current;
    if (!el) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      onClose();
      gateBtnRef.current?.focus();
    };
    el.addEventListener("keydown", onKeyDown);
    return () => el.removeEventListener("keydown", onKeyDown);
  }, [drawerRef, gateBtnRef, onClose]);
}

export function TrailApprovalDrawer(p: TrailApprovalDrawerProps) {
  const { step, isLast, reducedMotion, labels, gateBtnRef, onClose, onApprove, onDecline } = p;
  const drawerRef = useRef<HTMLElement | null>(null);
  const approveBtnRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    approveBtnRef.current?.focus();
  }, []);
  useDrawerEscape(drawerRef, gateBtnRef, onClose);
  return (
    <motion.div
      data-slot="at-drawer-wrap"
      initial={reducedMotion ? false : { gridTemplateRows: "0fr", opacity: 0 }}
      animate={{ gridTemplateRows: "1fr", opacity: 1 }}
      transition={reducedMotion ? { duration: 0 } : AT_SPRING}
      className="relative grid"
    >
      {!isLast ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-[16.25px] w-[1.5px] bg-border-strong"
        />
      ) : null}
      <div className="overflow-hidden">
        <section
          ref={drawerRef}
          data-slot="at-approval-drawer"
          aria-label={labels.approvalAria(step.title)}
          className={AT_CLS.drawerCard}
        >
          {step.ask ? <p className="m-0 leading-5 text-foreground">{step.ask}</p> : null}
          <DrawerActions
            stepId={step.id}
            hasAsk={Boolean(step.ask)}
            labels={labels}
            approveBtnRef={approveBtnRef}
            onClose={onClose}
            onApprove={onApprove}
            onDecline={onDecline}
          />
        </section>
      </div>
    </motion.div>
  );
}

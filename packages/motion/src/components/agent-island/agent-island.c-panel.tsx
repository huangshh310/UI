"use client";

import { Pause, Play, Square } from "lucide-react";
import { motion } from "motion/react";
import { type RefObject, useEffect } from "react";
import {
  buildVisibleStepSlots,
  resolveStatusWord,
  type VisibleStepSlot,
} from "./agent-island.a-model.js";
import { IslandPixelMark, IslandStatusGlyph, IslandStepIcon } from "./agent-island.b-glyphs.js";
import type {
  AgentIslandData,
  AgentIslandSurface,
  IslandPanelContext,
  IslandStatus,
} from "./agent-island.types.js";
import { ISL_CLS, ISL_MORPH_SPRING, islPanelClass } from "./agent-island.variants.js";

interface PanelHeaderProps {
  headerRef: RefObject<HTMLButtonElement | null>;
  data: AgentIslandData;
  runStatus: IslandStatus;
  progress?: number;
  elapsedText: string;
  ctx: IslandPanelContext;
  onCollapse: () => void;
}

function PanelHeader({ headerRef, ...p }: PanelHeaderProps) {
  const { data, runStatus, progress, elapsedText, ctx, onCollapse } = p;
  const agentName = data.agent?.name ?? ctx.labels.defaultAgentName;
  const statusWord = resolveStatusWord(runStatus, ctx.labels);
  const elapsedPart = elapsedText ? `，耗时 ${elapsedText}` : "";
  const headerAria = `${agentName}，${statusWord}${elapsedPart}。${ctx.labels.collapseAction}`;

  return (
    <button
      ref={headerRef}
      type="button"
      aria-expanded={true}
      aria-label={headerAria}
      data-slot="isl-panel-header"
      onClick={onCollapse}
      className={ISL_CLS.panelHeader}
    >
      <IslandPixelMark
        agent={data.agent}
        working={runStatus === "working"}
        idle={runStatus === "idle"}
      />
      <span className="truncate text-[13px] leading-5 font-medium text-foreground">
        {agentName}
      </span>
      <span className="shrink-0 text-xs leading-4 text-muted-foreground">{statusWord}</span>
      <span className="ml-auto flex shrink-0 items-center gap-1.5">
        {elapsedText ? (
          <span
            data-slot="isl-elapsed"
            className="text-xs leading-4 text-muted-foreground tabular-nums"
          >
            {elapsedText}
          </span>
        ) : null}
        <IslandStatusGlyph
          status={runStatus}
          progress={progress}
          reducedMotion={ctx.reducedMotion}
        />
      </span>
    </button>
  );
}

interface StepRowItemProps {
  slot: VisibleStepSlot;
  isWorking: boolean;
  noStepsLabel: string;
}

function StepRowItem({ slot, isWorking, noStepsLabel }: StepRowItemProps) {
  if (slot.type === "spacer") {
    return <li aria-hidden="true" data-slot="isl-step-spacer" className={ISL_CLS.stepRow} />;
  }

  if (slot.type === "empty") {
    return (
      <li data-slot="isl-step-empty" className={ISL_CLS.stepRow}>
        <span className="truncate text-xs leading-4 text-muted-foreground">{noStepsLabel}</span>
      </li>
    );
  }

  const shimmer = slot.current && isWorking;
  return (
    <li
      data-slot="isl-step-row"
      data-active={slot.current ? "true" : "false"}
      className={ISL_CLS.stepRow}
    >
      <IslandStepIcon kind={slot.step.kind} completed={slot.completed} />
      <span
        data-slot={shimmer ? "isl-shimmer" : "isl-step-label"}
        title={slot.step.label}
        className={
          slot.current
            ? "min-w-0 flex-1 truncate text-xs leading-4 font-medium text-foreground"
            : "min-w-0 flex-1 truncate text-xs leading-4 text-muted-foreground"
        }
      >
        {slot.step.label}
      </span>
      {slot.step.detail ? (
        <span
          data-slot="isl-step-detail"
          className="ml-auto shrink-0 text-[11px] leading-4 text-muted-foreground tabular-nums"
        >
          {slot.step.detail}
        </span>
      ) : null}
    </li>
  );
}

interface PanelActionsProps {
  runStatus: IslandStatus;
  ctx: IslandPanelContext;
  onPauseChange?: (paused: boolean) => void;
  onStop?: () => void;
}

function PanelActions({ runStatus, ctx, onPauseChange, onStop }: PanelActionsProps) {
  const showControls =
    (runStatus === "working" || runStatus === "paused") && Boolean(onPauseChange || onStop);
  if (!showControls) return null;

  const isPaused = runStatus === "paused";
  return (
    <div data-slot="isl-actions" className={ISL_CLS.actionBar}>
      {onPauseChange ? (
        <button
          type="button"
          data-slot="isl-pause-btn"
          onClick={() => onPauseChange(!isPaused)}
          className={ISL_CLS.pauseBtn}
        >
          {isPaused ? (
            <Play size={12} strokeWidth={2} aria-hidden="true" />
          ) : (
            <Pause size={12} strokeWidth={2} aria-hidden="true" />
          )}
          <span>{isPaused ? ctx.labels.resume : ctx.labels.pause}</span>
        </button>
      ) : null}
      {onStop ? (
        <button type="button" data-slot="isl-stop-btn" onClick={onStop} className={ISL_CLS.stopBtn}>
          <Square size={11} strokeWidth={2.1} aria-hidden="true" />
          <span>{ctx.labels.stop}</span>
        </button>
      ) : null}
    </div>
  );
}

export interface AgentIslandPanelProps {
  headerRef: RefObject<HTMLButtonElement | null>;
  data: AgentIslandData;
  runStatus: IslandStatus;
  progress?: number;
  elapsedText: string;
  panelLabel: string;
  surface: AgentIslandSurface;
  ctx: IslandPanelContext;
  onCollapse: () => void;
  onPauseChange?: (paused: boolean) => void;
  onStop?: () => void;
}

export function AgentIslandPanel({ headerRef, ...p }: AgentIslandPanelProps) {
  const { data, runStatus, progress, elapsedText, panelLabel, surface, ctx } = p;
  useEffect(() => {
    headerRef.current?.focus();
  }, [headerRef]);
  const slots = buildVisibleStepSlots(data.steps, runStatus);

  return (
    <motion.div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 展开态灵动岛面板以 group 承载无障碍名称
      role="group"
      aria-label={panelLabel}
      data-slot="isl-panel"
      layoutId={ctx.reducedMotion ? undefined : `${ctx.idPrefix}-shell`}
      transition={ctx.reducedMotion ? { duration: 0 } : ISL_MORPH_SPRING}
      className={islPanelClass(surface)}
    >
      <PanelHeader
        headerRef={headerRef}
        data={data}
        runStatus={runStatus}
        progress={progress}
        elapsedText={elapsedText}
        ctx={ctx}
        onCollapse={p.onCollapse}
      />
      <ul data-slot="isl-steps" aria-label={ctx.labels.stepsListLabel} className={ISL_CLS.stepList}>
        {slots.map((slot) => (
          <StepRowItem
            key={slot.key}
            slot={slot}
            isWorking={runStatus === "working"}
            noStepsLabel={ctx.labels.noSteps}
          />
        ))}
      </ul>
      <PanelActions
        runStatus={runStatus}
        ctx={ctx}
        onPauseChange={p.onPauseChange}
        onStop={p.onStop}
      />
    </motion.div>
  );
}

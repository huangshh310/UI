"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useReducedMotion } from "motion/react";
import { type ReactNode, useCallback, useMemo, useState } from "react";
import {
  DEFAULT_COMPUTER_USE_LABELS,
  isComputerUseEmpty,
  omitComputerUseProps,
  resolveComputerUseData,
} from "./computer-use.a-model.js";
import { ComputerUseViewport } from "./computer-use.b-viewport.js";
import { ComputerUseHeader } from "./computer-use.c-chrome.js";
import { ComputerUseStepBar } from "./computer-use.d-stepbar.js";
import type {
  ComputerUseControl,
  ComputerUseData,
  ComputerUseLabels,
  ComputerUseProps,
  ComputerUseRenderContext,
  ComputerUseSessionStatus,
} from "./computer-use.types.js";
import {
  COMPUTER_USE_CSS,
  cpuCardClass,
  cpuRootClass,
  cpuStateWrapClass,
} from "./computer-use.variants.js";

function useComputerUseModel<TSource>(props: ComputerUseProps<TSource>) {
  const reducedMotion = Boolean(useReducedMotion());
  const surface = props.surface ?? "clean";
  const adapted = useAdaptedData<ComputerUseData, TSource>(props);
  const { agent, url, sessionStatus, control, cursor, step, progress, onTakeOver, onHandBack } =
    props;
  const resolved = resolveComputerUseData(
    { agent, url, sessionStatus, control, cursor, step, progress },
    adapted,
  );
  const dataStatus = resolveDataStatus(
    props.status,
    isComputerUseEmpty(resolved, Boolean(props.children)),
  );
  const labels = useMemo<ComputerUseLabels>(
    () => ({ ...DEFAULT_COMPUTER_USE_LABELS, ...props.labels }),
    [props.labels],
  );
  const [internalControl, setInternalControl] = useState<ComputerUseControl>(
    props.defaultControl ?? "agent",
  );
  const controlledControl = props.control ?? resolved?.control;
  const activeControl: ComputerUseControl = controlledControl ?? internalControl;
  const activeSessionStatus: ComputerUseSessionStatus = resolved?.status ?? "running";

  const handleTakeOver = useCallback(() => {
    if (controlledControl === undefined) setInternalControl("you");
    onTakeOver?.();
  }, [controlledControl, onTakeOver]);

  const handleHandBack = useCallback(() => {
    if (controlledControl === undefined) setInternalControl("agent");
    onHandBack?.();
  }, [controlledControl, onHandBack]);

  const ctx = useMemo<ComputerUseRenderContext>(
    () => ({ surface, labels, reducedMotion }),
    [surface, labels, reducedMotion],
  );

  return {
    resolved,
    dataStatus,
    surface,
    labels,
    activeControl,
    activeSessionStatus,
    handleTakeOver,
    handleHandBack,
    ctx,
  };
}

interface ComputerUseCardProps {
  data: ComputerUseData;
  sessionStatus: ComputerUseSessionStatus;
  control: ComputerUseControl;
  ctx: ComputerUseRenderContext;
  onTakeOver: () => void;
  onHandBack: () => void;
  children?: ReactNode;
}

function ComputerUseCard({
  data,
  sessionStatus,
  control,
  ctx,
  onTakeOver,
  onHandBack,
  children,
}: ComputerUseCardProps) {
  const agentName = data.agent?.name ?? ctx.labels.defaultAgentName;
  const url = data.url ?? ctx.labels.defaultUrl;

  return (
    <section aria-label={ctx.labels.regionAria(agentName)} className={cpuCardClass(ctx.surface)}>
      <ComputerUseHeader
        agent={data.agent}
        agentName={agentName}
        sessionStatus={sessionStatus}
        control={control}
        ctx={ctx}
      />
      <ComputerUseViewport
        url={url}
        cursor={data.cursor}
        agentName={agentName}
        control={control}
        sessionStatus={sessionStatus}
        ctx={ctx}
      >
        {children}
      </ComputerUseViewport>
      <ComputerUseStepBar
        step={data.step}
        progress={data.progress}
        sessionStatus={sessionStatus}
        control={control}
        ctx={ctx}
        onTakeOver={onTakeOver}
        onHandBack={onHandBack}
      />
    </section>
  );
}

export function ComputerUse<TSource = ComputerUseData>(props: ComputerUseProps<TSource>) {
  const model = useComputerUseModel(props);

  return (
    <div
      data-slot="computer-use"
      data-surface={model.surface}
      data-status={model.dataStatus}
      data-session-status={model.activeSessionStatus}
      data-control={model.activeControl}
      aria-busy={model.dataStatus === "loading" || undefined}
      className={cpuRootClass(props.className)}
      {...omitComputerUseProps(props as ComputerUseProps<unknown>)}
    >
      <style>{COMPUTER_USE_CSS}</style>
      <DataState
        status={model.dataStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={model.labels}
        skeletonRows={3}
        className={cpuStateWrapClass(model.surface)}
      >
        {model.resolved ? (
          <ComputerUseCard
            data={model.resolved}
            sessionStatus={model.activeSessionStatus}
            control={model.activeControl}
            ctx={model.ctx}
            onTakeOver={model.handleTakeOver}
            onHandBack={model.handleHandBack}
          >
            {props.children}
          </ComputerUseCard>
        ) : null}
      </DataState>
    </div>
  );
}

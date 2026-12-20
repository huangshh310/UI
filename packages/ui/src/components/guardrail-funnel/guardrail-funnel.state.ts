"use client";

import { useCallback, useState } from "react";
import { resolveDefaultStageId } from "./guardrail-funnel.model.js";
import type {
  GuardrailFunnelBaseProps,
  GuardrailFunnelLabels,
  GuardrailStage,
} from "./guardrail-funnel.types.js";

export interface GuardrailFunnelController {
  selectedStageId: string | undefined;
  activeStageId: string | undefined;
  previewStageId: string | undefined;
  selectedRangeId: string | undefined;
  announce: string;
  selectStage: (stageId: string) => void;
  focusStage: (stageId: string | undefined) => void;
  resetPreview: () => void;
  selectRange: (rangeId: string) => void;
  triggerAction: (stageId: string, exampleId: string, label: string) => void;
}

function resolveValidStageId(
  stages: readonly GuardrailStage[],
  candidate: string | undefined,
): string | undefined {
  if (!candidate) return undefined;
  return stages.some((item) => item.id === candidate) ? candidate : undefined;
}

function useRangeSelection(
  props: Pick<GuardrailFunnelBaseProps, "ranges" | "range" | "defaultRange" | "onRangeChange">,
  labels: GuardrailFunnelLabels,
  setAnnounce: (msg: string) => void,
) {
  const { ranges, range, defaultRange, onRangeChange } = props;
  const [uncontrolledRange, setUncontrolledRange] = useState<string | undefined>(
    () => defaultRange ?? ranges?.[0]?.id,
  );
  const selectedRangeId = range ?? uncontrolledRange ?? ranges?.[0]?.id;

  const selectRange = useCallback(
    (nextRangeId: string) => {
      if (range === undefined) setUncontrolledRange(nextRangeId);
      onRangeChange?.(nextRangeId);
      const found = ranges?.find((item) => item.id === nextRangeId);
      if (found) setAnnounce(labels.announceRange(found.label));
    },
    [labels, onRangeChange, range, ranges, setAnnounce],
  );

  return { selectedRangeId, selectRange };
}

export function useGuardrailFunnelState(
  props: GuardrailFunnelBaseProps,
  stages: readonly GuardrailStage[],
  labels: GuardrailFunnelLabels,
): GuardrailFunnelController {
  const { stage, defaultStage, onStageChange, onAction } = props;
  const [uncontrolledStage, setUncontrolledStage] = useState<string | undefined>(() =>
    resolveDefaultStageId(stages, defaultStage),
  );
  const [focusedStageId, setFocusedStageId] = useState<string | undefined>(undefined);
  const [announce, setAnnounce] = useState("");
  const { selectedRangeId, selectRange } = useRangeSelection(props, labels, setAnnounce);

  const selectedStageId =
    resolveValidStageId(stages, stage ?? uncontrolledStage) ??
    resolveDefaultStageId(stages, defaultStage);
  const activeStageId = resolveValidStageId(stages, focusedStageId) ?? selectedStageId;

  const selectStage = useCallback(
    (nextId: string) => {
      if (stage === undefined) setUncontrolledStage(nextId);
      setFocusedStageId(stage === undefined ? nextId : undefined);
      onStageChange?.(nextId);
      const found = stages.find((item) => item.id === nextId);
      if (found) setAnnounce(labels.announceStage(found.label));
    },
    [labels, onStageChange, stage, stages],
  );

  const triggerAction = useCallback(
    (stageId: string, exampleId: string, label: string) => {
      if (!onAction) return;
      onAction(stageId, exampleId);
      setAnnounce(labels.announceAction(label));
    },
    [labels, onAction],
  );

  const resetPreview = useCallback(() => setFocusedStageId(undefined), []);
  return {
    selectedStageId,
    activeStageId,
    previewStageId: activeStageId,
    selectedRangeId,
    announce,
    selectStage,
    focusStage: setFocusedStageId,
    resetPreview,
    selectRange,
    triggerAction,
  };
}

"use client";

import { useCallback, useState } from "react";
import { resolveDefaultStageId } from "./guardrail-funnel.model.js";
import type { GuardrailFunnelProps, GuardrailStage } from "./guardrail-funnel.types.js";

export interface GuardrailFunnelController {
  selectedStageId: string | undefined;
  activeStageId: string | undefined;
  previewStageId: string | undefined;
  selectedRangeId: string | undefined;
  announce: string;
  isExampleResolved: (stageId: string, exampleId: string, controlled?: boolean) => boolean;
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

function useResolvedExamples(onAction?: (stageId: string, exampleId: string) => void) {
  const [resolvedKeys, setResolvedKeys] = useState<ReadonlySet<string>>(() => new Set());

  const isExampleResolved = useCallback(
    (stageId: string, exampleId: string, controlled?: boolean) =>
      controlled !== undefined ? controlled : resolvedKeys.has(`${stageId}:${exampleId}`),
    [resolvedKeys],
  );

  const markResolved = useCallback(
    (stageId: string, exampleId: string) => {
      setResolvedKeys((prev) => new Set(prev).add(`${stageId}:${exampleId}`));
      onAction?.(stageId, exampleId);
    },
    [onAction],
  );

  return { isExampleResolved, markResolved };
}

function useRangeSelection(
  props: Pick<GuardrailFunnelProps, "ranges" | "range" | "defaultRange" | "onRangeChange">,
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
      if (found) setAnnounce(`时间范围已切换为 ${found.label}`);
    },
    [onRangeChange, range, ranges, setAnnounce],
  );

  return { selectedRangeId, selectRange };
}

export function useGuardrailFunnelState(props: GuardrailFunnelProps): GuardrailFunnelController {
  const { stages, stage, defaultStage, onStageChange } = props;
  const [uncontrolledStage, setUncontrolledStage] = useState<string | undefined>(() =>
    resolveDefaultStageId(stages, defaultStage),
  );
  const [focusedStageId, setFocusedStageId] = useState<string | undefined>(undefined);
  const [announce, setAnnounce] = useState("");
  const { isExampleResolved, markResolved } = useResolvedExamples(props.onAction);
  const { selectedRangeId, selectRange } = useRangeSelection(props, setAnnounce);

  const selectedStageId =
    resolveValidStageId(stages, stage ?? uncontrolledStage) ??
    resolveDefaultStageId(stages, defaultStage);
  const activeStageId = resolveValidStageId(stages, focusedStageId) ?? selectedStageId;

  const selectStage = useCallback(
    (nextId: string) => {
      if (stage === undefined) setUncontrolledStage(nextId);
      setFocusedStageId(nextId);
      onStageChange?.(nextId);
      const found = stages.find((item) => item.id === nextId);
      if (found) setAnnounce(`已选中阶段：${found.label}`);
    },
    [onStageChange, stage, stages],
  );

  const triggerAction = useCallback(
    (stageId: string, exampleId: string, label: string) => {
      markResolved(stageId, exampleId);
      setAnnounce(`已处理：${label}`);
    },
    [markResolved],
  );

  const resetPreview = useCallback(() => setFocusedStageId(undefined), []);

  return {
    selectedStageId,
    activeStageId,
    previewStageId: activeStageId,
    selectedRangeId,
    announce,
    isExampleResolved,
    selectStage,
    focusStage: setFocusedStageId,
    resetPreview,
    selectRange,
    triggerAction,
  };
}

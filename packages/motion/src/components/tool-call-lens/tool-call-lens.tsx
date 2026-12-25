"use client";

import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import { useReducedMotion } from "motion/react";
import { useCallback, useMemo, useState } from "react";
import {
  DEFAULT_RANGE,
  DEFAULT_RANGES,
  deriveToolCallLens,
  isLensDataEmpty,
  normalizeSlowAfter,
} from "./tool-call-lens.a-model.js";
import { ToolCallLensPlot } from "./tool-call-lens.b-plot.js";
import { LensExplanationBar, LensHeader, LensHeadline } from "./tool-call-lens.c-controls.js";
import { LensOutcomeFilters, LensSummaryCards } from "./tool-call-lens.d-footer.js";
import type {
  ToolCallLensData,
  ToolCallLensLabels,
  ToolCallLensOutcome,
  ToolCallLensProps,
  ToolCallLensRange,
  ToolCallLensViewContext,
  ToolCallLensWindow,
} from "./tool-call-lens.types.js";
import {
  DEFAULT_TOOL_CALL_LENS_LABELS,
  omitToolCallLensProps,
  pickDataStateProps,
  TLN_CLS,
  tlnRootClass,
} from "./tool-call-lens.variants.js";

function useLensViewContext<TSource>(props: ToolCallLensProps<TSource>): ToolCallLensViewContext {
  const reducedMotion = Boolean(useReducedMotion());
  const labels = useMemo<ToolCallLensLabels>(
    () => ({ ...DEFAULT_TOOL_CALL_LENS_LABELS, ...props.labels }),
    [props.labels],
  );
  const surface = props.surface ?? "clean";
  return useMemo(() => ({ surface, labels, reducedMotion }), [surface, labels, reducedMotion]);
}

function useLensRange<TSource>(props: ToolCallLensProps<TSource>) {
  const { range, defaultRange, onRangeChange } = props;
  const [internal, setInternal] = useState<ToolCallLensRange>(defaultRange ?? DEFAULT_RANGE);
  const controlled = range !== undefined;
  const value = controlled ? range : internal;

  const update = useCallback(
    (next: ToolCallLensRange) => {
      if (!controlled) setInternal(next);
      onRangeChange?.(next);
    },
    [controlled, onRangeChange],
  );

  return { value, update };
}

function useLensSelection(introKey: string, intro?: ToolCallLensWindow) {
  // 通过 introKey 派生初始选区与筛选状态，避免在 useEffect 中同步 setState
  const [winState, setWinState] = useState<{ key: string; win: ToolCallLensWindow | null }>({
    key: introKey,
    win: intro ?? null,
  });
  const [outcomeState, setOutcomeState] = useState<{
    key: string;
    outcome: ToolCallLensOutcome | null;
  }>({ key: introKey, outcome: null });

  const activeWindow = winState.key === introKey ? winState.win : (intro ?? null);
  const selectedOutcome = outcomeState.key === introKey ? outcomeState.outcome : null;

  const setWindow = useCallback(
    (win: ToolCallLensWindow | null) => {
      setWinState({ key: introKey, win });
    },
    [introKey],
  );

  const toggleOutcome = useCallback(
    (kind: ToolCallLensOutcome) => {
      setOutcomeState((prev) => {
        const current = prev.key === introKey ? prev.outcome : null;
        return { key: introKey, outcome: current === kind ? null : kind };
      });
    },
    [introKey],
  );

  return { activeWindow, selectedOutcome, setWindow, toggleOutcome };
}

interface ToolCallLensContentProps {
  data: ToolCallLensData;
  derived: ReturnType<typeof deriveToolCallLens>;
  range: ToolCallLensRange;
  selectedOutcome: ToolCallLensOutcome | null;
  ctx: ToolCallLensViewContext;
  onRangeChange: (next: ToolCallLensRange) => void;
  onWindowChange: (next: ToolCallLensWindow | null) => void;
  onToggleOutcome: (kind: ToolCallLensOutcome) => void;
}

function ToolCallLensContent({
  data,
  derived,
  range,
  selectedOutcome,
  ctx,
  onRangeChange,
  onWindowChange,
  onToggleOutcome,
}: ToolCallLensContentProps) {
  const ranges = data.ranges && data.ranges.length > 0 ? data.ranges : DEFAULT_RANGES;
  return (
    <section aria-label={ctx.labels.regionLabel} className={TLN_CLS.content}>
      <LensHeader
        title={data.title}
        subtitle={data.subtitle}
        ranges={ranges}
        activeRange={range}
        ctx={ctx}
        onRangeChange={onRangeChange}
      />
      <LensHeadline derived={derived} range={range} ctx={ctx} />
      <ToolCallLensPlot
        derived={derived}
        range={range}
        selectedOutcome={selectedOutcome}
        ctx={ctx}
        onWindowChange={onWindowChange}
      />
      <LensExplanationBar derived={derived} />
      <LensOutcomeFilters
        derived={derived}
        selectedOutcome={selectedOutcome}
        ctx={ctx}
        onToggleOutcome={onToggleOutcome}
      />
      <LensSummaryCards derived={derived} ctx={ctx} />
    </section>
  );
}

const buildIntroKey = (range: ToolCallLensRange, intro?: ToolCallLensWindow) =>
  `${range}:${intro?.start ?? ""}:${intro?.end ?? ""}`;

function useDerivedLens(
  data: ToolCallLensData | undefined,
  range: ToolCallLensRange,
  slowAfter: number,
  window: ToolCallLensWindow | null,
  selectedOutcome: ToolCallLensOutcome | null,
  labels: ToolCallLensLabels,
  explain: ToolCallLensProps<unknown>["explain"],
) {
  return useMemo(
    () => deriveToolCallLens({ data, range, slowAfter, window, selectedOutcome, labels, explain }),
    [data, range, slowAfter, window, selectedOutcome, labels, explain],
  );
}

export function ToolCallLens<TSource = ToolCallLensData>(props: ToolCallLensProps<TSource>) {
  const ctx = useLensViewContext(props);
  const rangeState = useLensRange(props);
  const slowAfter = normalizeSlowAfter(props.slowAfter);
  const adapted = useAdaptedData<ToolCallLensData, TSource>(props);
  const status = resolveDataStatus(props.status, isLensDataEmpty(adapted));
  const selection = useLensSelection(
    buildIntroKey(rangeState.value, adapted?.intro),
    adapted?.intro,
  );
  const derived = useDerivedLens(
    adapted,
    rangeState.value,
    slowAfter,
    selection.activeWindow,
    selection.selectedOutcome,
    ctx.labels,
    props.explain,
  );
  const raw = props as ToolCallLensProps<unknown>;

  return (
    <div
      data-slot="tool-call-lens"
      data-surface={ctx.surface}
      data-status={status}
      data-range={rangeState.value}
      aria-busy={status === "loading" || undefined}
      className={tlnRootClass(ctx.surface, props.className)}
      {...omitToolCallLensProps(raw)}
    >
      <DataState status={status} labels={ctx.labels} skeletonRows={4} {...pickDataStateProps(raw)}>
        {adapted ? (
          <ToolCallLensContent
            data={adapted}
            derived={derived}
            range={rangeState.value}
            selectedOutcome={selection.selectedOutcome}
            ctx={ctx}
            onRangeChange={rangeState.update}
            onWindowChange={selection.setWindow}
            onToggleOutcome={selection.toggleOutcome}
          />
        ) : null}
      </DataState>
    </div>
  );
}

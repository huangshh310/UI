"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import {
  type ComputedRunLayout,
  DAY_MINUTES,
  formatClockMinutes,
  fromWindowRel,
} from "./rate-limit-planner.math.js";
import { resolveRunPeakForMetric, resolveRunStartBounds } from "./rate-limit-planner.metrics.js";
import type { RateLimitMetric, RateLimitPlannerLabels } from "./rate-limit-planner.types.js";

function resolveSliderDelta(event: KeyboardEvent<HTMLButtonElement>): number | "home" | "end" | 0 {
  if (event.key === "Home") return "home";
  if (event.key === "End") return "end";
  if (event.key === "PageUp") return -60;
  if (event.key === "PageDown") return 60;
  const step = event.shiftKey ? 60 : 15;
  if (event.key === "ArrowLeft") return -step;
  if (event.key === "ArrowRight") return step;
  return 0;
}

function useBarDrag(args: {
  relStart: number;
  locked: boolean;
  startHour: number;
  minRel: number;
  maxRel: number;
  onSelect: () => void;
  onMoveStart: (nextStart: number) => void;
}) {
  const { relStart, locked, startHour, minRel, maxRel, onSelect, onMoveStart } = args;
  const [dragging, setDragging] = useState(false);
  const originRef = useRef<{ x: number; rel: number; trackWidth: number } | null>(null);

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    onSelect();
    if (locked) return;
    const parent = event.currentTarget.parentElement;
    if (!parent) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragging(true);
    originRef.current = {
      x: event.clientX,
      rel: relStart,
      trackWidth: Math.max(1, parent.getBoundingClientRect().width),
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const origin = originRef.current;
    if (!origin) return;
    const deltaMin = ((event.clientX - origin.x) / origin.trackWidth) * DAY_MINUTES;
    const snapped = Math.round((origin.rel + deltaMin) / 5) * 5;
    onMoveStart(fromWindowRel(Math.min(maxRel, Math.max(minRel, snapped)), startHour));
  };

  const endDrag = () => {
    setDragging(false);
    originRef.current = null;
  };

  return { dragging, onPointerDown, onPointerMove, endDrag };
}

function handleBarKey(
  event: KeyboardEvent<HTMLButtonElement>,
  props: RunSliderBarProps,
  bounds: { min: number; max: number },
) {
  if (event.key === "Enter") {
    event.preventDefault();
    props.onOpenEdit();
    return;
  }
  if (event.key === "Delete" || event.key === "Backspace") {
    event.preventDefault();
    props.onRemove();
    return;
  }
  if (props.layout.locked) return;
  const delta = resolveSliderDelta(event);
  if (delta === 0) return;
  event.preventDefault();
  const raw =
    delta === "home" ? bounds.min : delta === "end" ? bounds.max : props.layout.relStart + delta;
  props.onMoveStart(
    fromWindowRel(Math.min(bounds.max, Math.max(bounds.min, raw)), props.startHour),
  );
}

interface RunSliderBarProps {
  layout: ComputedRunLayout;
  selected: boolean;
  metric: RateLimitMetric;
  startHour: number;
  minRel: number;
  maxRel: number;
  verdictId: string;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
  onSelect: () => void;
  onMoveStart: (nextStart: number) => void;
  onOpenEdit: () => void;
  onRemove: () => void;
}

function BarOverSlices({ slices }: { slices: ComputedRunLayout["overSlices"] }) {
  return (
    <>
      {slices.map((s, idx) => (
        <span
          key={idx}
          data-slot="rate-limit-planner-bar-over"
          style={{ left: `${s.leftPct.toFixed(2)}%`, width: `${s.widthPct.toFixed(2)}%` }}
        />
      ))}
    </>
  );
}

function resolveBarMeta(props: RunSliderBarProps) {
  const { layout, metric, startHour, minRel, maxRel, labels, formatValue } = props;
  const bounds = resolveRunStartBounds(layout.run, startHour, minRel, maxRel);
  const peakText = formatValue(resolveRunPeakForMetric(layout.run, metric));
  const valueText = labels.sliderValueText(
    layout.run.name,
    formatClockMinutes(layout.run.start),
    peakText,
    labels.metricUnits[metric],
  );
  const barStyle = {
    left: `min(${layout.leftPct.toFixed(3)}%, calc(100% - 18px))`,
    width: `${layout.widthPct.toFixed(3)}%`,
  };
  return { bounds, peakText, valueText, barStyle };
}

export function RunSliderBar(props: RunSliderBarProps) {
  const { layout, selected, startHour, verdictId } = props;
  const { run, locked, running } = layout;
  const { bounds, peakText, valueText, barStyle } = resolveBarMeta(props);
  const drag = useBarDrag({
    relStart: layout.relStart,
    locked,
    startHour,
    minRel: bounds.min,
    maxRel: bounds.max,
    onSelect: props.onSelect,
    onMoveStart: props.onMoveStart,
  });
  return (
    <button
      type="button"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 时间轨拖拽条采用水平滑块语义按钮
      role="slider"
      data-slot="rate-limit-planner-bar"
      data-on={selected ? "true" : undefined}
      data-drag={drag.dragging ? "true" : undefined}
      data-locked={locked ? "true" : undefined}
      data-running={running ? "true" : undefined}
      aria-label={run.name}
      aria-disabled={locked ? "true" : undefined}
      aria-valuemin={bounds.min}
      aria-valuemax={bounds.max}
      aria-valuenow={layout.relStart}
      aria-valuetext={valueText}
      aria-describedby={verdictId}
      style={barStyle}
      onPointerDown={drag.onPointerDown}
      onPointerMove={drag.onPointerMove}
      onPointerUp={drag.endDrag}
      onPointerCancel={drag.endDrag}
      onKeyDown={(e) => handleBarKey(e, props, bounds)}
    >
      <BarOverSlices slices={layout.overSlices} />
      <span className="relative truncate">{peakText}</span>
    </button>
  );
}

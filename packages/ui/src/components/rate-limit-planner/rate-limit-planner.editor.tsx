"use client";

import { useEffect, useRef } from "react";
import { formatClockMinutes } from "./rate-limit-planner.math.js";
import type {
  PlannedRun,
  PlannedRunPriority,
  RateLimitMetricsConfig,
  RateLimitPlannerLabels,
  RateLimitPool,
} from "./rate-limit-planner.types.js";

function parseTimeToMinutes(value: string, fallback: number): number {
  const parts = value.split(":");
  if (parts.length !== 2) return fallback;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return fallback;
  return (((h * 60 + m) % 1440) + 1440) % 1440;
}

interface NumberUnitFieldProps {
  label: string;
  value: number;
  min: number;
  step: number;
  unit: string;
  paddingRight: string;
  onCommit: (next: number) => void;
}

function NumberUnitField(props: NumberUnitFieldProps) {
  return (
    <label data-slot="rate-limit-planner-field" className="grid gap-1">
      <span className="text-[11px] font-medium" style={{ color: "var(--rlp-muted)" }}>
        {props.label}
      </span>
      <span className="relative block">
        <input
          type="number"
          min={props.min}
          step={props.step}
          value={props.value}
          style={{ paddingRight: props.paddingRight }}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (Number.isFinite(v) && v >= props.min) props.onCommit(Math.round(v));
          }}
        />
        <i className="pointer-events-none absolute top-0 right-2 text-[11px] leading-[28px] not-italic opacity-55">
          {props.unit}
        </i>
      </span>
    </label>
  );
}

function RunMetricFields({
  run,
  metrics,
  labels,
  onChange,
}: {
  run: PlannedRun;
  metrics?: RateLimitMetricsConfig;
  labels: RateLimitPlannerLabels;
  onChange: (patch: Partial<PlannedRun>) => void;
}) {
  return (
    <>
      {metrics?.rpm && (
        <NumberUnitField
          label={labels.fieldRpm}
          value={run.rpm ?? Math.max(1, Math.round(run.peak / 1200))}
          min={1}
          step={5}
          unit={labels.metricShortUnits.rpm}
          paddingRight="34px"
          onCommit={(rpm) => onChange({ rpm })}
        />
      )}
      {metrics?.concurrency && (
        <NumberUnitField
          label={labels.fieldConcurrency}
          value={run.concurrency ?? Math.max(1, Math.round(run.peak / 6000))}
          min={1}
          step={1}
          unit={labels.metricShortUnits.concurrency}
          paddingRight="34px"
          onCommit={(concurrency) => onChange({ concurrency })}
        />
      )}
    </>
  );
}

function RunRoutingFields({
  run,
  pools,
  labels,
  onChange,
}: {
  run: PlannedRun;
  pools?: readonly RateLimitPool[];
  labels: RateLimitPlannerLabels;
  onChange: (patch: Partial<PlannedRun>) => void;
}) {
  return (
    <>
      {pools && pools.length > 1 && (
        <label data-slot="rate-limit-planner-field" className="grid gap-1">
          <span className="text-[11px] font-medium" style={{ color: "var(--rlp-muted)" }}>
            {labels.fieldPool}
          </span>
          <select
            value={run.pool ?? pools[0]?.id ?? ""}
            onChange={(e) => onChange({ pool: e.target.value })}
          >
            {pools.map((pool) => (
              <option key={pool.id} value={pool.id}>
                {pool.label}
              </option>
            ))}
          </select>
        </label>
      )}
      <label data-slot="rate-limit-planner-field" className="grid gap-1">
        <span className="text-[11px] font-medium" style={{ color: "var(--rlp-muted)" }}>
          {labels.fieldPriority}
        </span>
        <select
          value={run.priority ?? "normal"}
          onChange={(e) => onChange({ priority: e.target.value as PlannedRunPriority })}
        >
          <option value="high">{labels.priorityHigh}</option>
          <option value="normal">{labels.priorityNormal}</option>
          <option value="low">{labels.priorityLow}</option>
        </select>
      </label>
    </>
  );
}

interface RunNumericFieldsProps {
  run: PlannedRun;
  locked: boolean;
  pools?: readonly RateLimitPool[];
  metrics?: RateLimitMetricsConfig;
  labels: RateLimitPlannerLabels;
  onChange: (patch: Partial<PlannedRun>) => void;
}

function RunNumericFields(props: RunNumericFieldsProps) {
  const { run, locked, pools, metrics, labels, onChange } = props;
  return (
    <>
      <label data-slot="rate-limit-planner-field" className="grid gap-1">
        <span className="text-[11px] font-medium" style={{ color: "var(--rlp-muted)" }}>
          {labels.fieldStartTime}
        </span>
        <input
          type="time"
          step={300}
          disabled={locked}
          value={formatClockMinutes(run.start)}
          onChange={(e) => onChange({ start: parseTimeToMinutes(e.target.value, run.start) })}
        />
      </label>
      <NumberUnitField
        label={labels.fieldPeakRate}
        value={Math.max(1, Math.round(run.peak / 1000))}
        min={1}
        step={1}
        unit="k / min"
        paddingRight="48px"
        onCommit={(v) => onChange({ peak: v * 1000 })}
      />
      <NumberUnitField
        label={labels.fieldRiseDuration}
        value={run.rise ?? 30}
        min={5}
        step={5}
        unit="min"
        paddingRight="34px"
        onCommit={(rise) => onChange({ rise })}
      />
      <NumberUnitField
        label={labels.fieldHalfLife}
        value={run.halfLife ?? 45}
        min={5}
        step={5}
        unit="min"
        paddingRight="34px"
        onCommit={(halfLife) => onChange({ halfLife })}
      />
      <RunMetricFields run={run} metrics={metrics} labels={labels} onChange={onChange} />
      <RunRoutingFields run={run} pools={pools} labels={labels} onChange={onChange} />
    </>
  );
}

function usePopoverFocusAndDismiss(
  dialogRef: React.RefObject<HTMLDivElement | null>,
  nameRef: React.RefObject<HTMLInputElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    nameRef.current?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!dialogRef.current?.contains(event.target as Node)) onClose();
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [dialogRef, nameRef, onClose]);
}

interface RunSettingsPopoverProps {
  run: PlannedRun;
  locked: boolean;
  pools?: readonly RateLimitPool[];
  metrics?: RateLimitMetricsConfig;
  labels: RateLimitPlannerLabels;
  onChange: (patch: Partial<PlannedRun>) => void;
  onClose: () => void;
}

function PopoverDoneRow({ label, onClose }: { label: string; onClose: () => void }) {
  return (
    <div className="col-span-2 flex justify-end">
      <button
        type="button"
        onClick={onClose}
        className="h-[26px] cursor-pointer rounded-[7px] border-0 px-2.5 text-[12px] font-medium"
        style={{ background: "var(--rlp-btn)", color: "var(--rlp-btn-text)" }}
      >
        {label}
      </button>
    </div>
  );
}

export function RunSettingsPopover({
  run,
  locked,
  pools,
  metrics,
  labels,
  onChange,
  onClose,
}: RunSettingsPopoverProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);
  usePopoverFocusAndDismiss(dialogRef, nameRef, onClose);

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 弹层容器响应 Esc 关闭设置面板
    <div
      ref={dialogRef}
      data-slot="rate-limit-planner-editor"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 锚定式参数设置浮层使用 role="dialog"
      role="dialog"
      aria-label={labels.editorDialogLabel(run.name)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
        }
      }}
    >
      <label data-slot="rate-limit-planner-field" className="col-span-2 grid gap-1">
        <span className="text-[11px] font-medium" style={{ color: "var(--rlp-muted)" }}>
          {labels.fieldName}
        </span>
        <input
          ref={nameRef}
          type="text"
          value={run.name}
          onChange={(e) => onChange({ name: e.target.value })}
        />
      </label>
      <RunNumericFields
        run={run}
        locked={locked}
        pools={pools}
        metrics={metrics}
        labels={labels}
        onChange={onChange}
      />
      <PopoverDoneRow label={labels.editorDone} onClose={onClose} />
    </div>
  );
}

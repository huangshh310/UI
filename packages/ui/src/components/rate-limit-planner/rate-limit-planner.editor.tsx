"use client";

import { useEffect, useRef } from "react";
import { formatClockMinutes } from "./rate-limit-planner.math.js";
import type {
  PlannedRun,
  PlannedRunPriority,
  RateLimitMetricsConfig,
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
  onChange,
}: {
  run: PlannedRun;
  metrics?: RateLimitMetricsConfig;
  onChange: (patch: Partial<PlannedRun>) => void;
}) {
  return (
    <>
      {metrics?.rpm && (
        <NumberUnitField
          label="请求速率"
          value={run.rpm ?? Math.max(1, Math.round(run.peak / 1200))}
          min={1}
          step={5}
          unit="rpm"
          paddingRight="34px"
          onCommit={(rpm) => onChange({ rpm })}
        />
      )}
      {metrics?.concurrency && (
        <NumberUnitField
          label="并发槽位"
          value={run.concurrency ?? Math.max(1, Math.round(run.peak / 6000))}
          min={1}
          step={1}
          unit="路"
          paddingRight="26px"
          onCommit={(concurrency) => onChange({ concurrency })}
        />
      )}
    </>
  );
}

function RunRoutingFields({
  run,
  pools,
  onChange,
}: {
  run: PlannedRun;
  pools?: readonly RateLimitPool[];
  onChange: (patch: Partial<PlannedRun>) => void;
}) {
  return (
    <>
      {pools && pools.length > 1 && (
        <label data-slot="rate-limit-planner-field" className="grid gap-1">
          <span className="text-[11px] font-medium" style={{ color: "var(--rlp-muted)" }}>
            配额池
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
          优先级
        </span>
        <select
          value={run.priority ?? "normal"}
          onChange={(e) => onChange({ priority: e.target.value as PlannedRunPriority })}
        >
          <option value="high">高优先级</option>
          <option value="normal">标准</option>
          <option value="low">低优先级</option>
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
  onChange: (patch: Partial<PlannedRun>) => void;
}

function RunNumericFields({ run, locked, pools, metrics, onChange }: RunNumericFieldsProps) {
  return (
    <>
      <label data-slot="rate-limit-planner-field" className="grid gap-1">
        <span className="text-[11px] font-medium" style={{ color: "var(--rlp-muted)" }}>
          开始时间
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
        label="峰值速率"
        value={Math.max(1, Math.round(run.peak / 1000))}
        min={1}
        step={1}
        unit="k / min"
        paddingRight="48px"
        onCommit={(v) => onChange({ peak: v * 1000 })}
      />
      <NumberUnitField
        label="爬坡时长"
        value={run.rise ?? 30}
        min={5}
        step={5}
        unit="min"
        paddingRight="34px"
        onCommit={(rise) => onChange({ rise })}
      />
      <NumberUnitField
        label="半衰期"
        value={run.halfLife ?? 45}
        min={5}
        step={5}
        unit="min"
        paddingRight="34px"
        onCommit={(halfLife) => onChange({ halfLife })}
      />
      <RunMetricFields run={run} metrics={metrics} onChange={onChange} />
      <RunRoutingFields run={run} pools={pools} onChange={onChange} />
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
  onChange: (patch: Partial<PlannedRun>) => void;
  onClose: () => void;
}

function PopoverDoneRow({ onClose }: { onClose: () => void }) {
  return (
    <div className="col-span-2 flex justify-end">
      <button
        type="button"
        onClick={onClose}
        className="h-[26px] cursor-pointer rounded-[7px] border-0 px-2.5 text-[12px] font-medium"
        style={{ background: "var(--rlp-btn)", color: "var(--rlp-btn-text)" }}
      >
        完成
      </button>
    </div>
  );
}

export function RunSettingsPopover({
  run,
  locked,
  pools,
  metrics,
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
      aria-label={`编辑 ${run.name}`}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
        }
      }}
    >
      <label data-slot="rate-limit-planner-field" className="col-span-2 grid gap-1">
        <span className="text-[11px] font-medium" style={{ color: "var(--rlp-muted)" }}>
          名称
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
        onChange={onChange}
      />
      <PopoverDoneRow onClose={onClose} />
    </div>
  );
}

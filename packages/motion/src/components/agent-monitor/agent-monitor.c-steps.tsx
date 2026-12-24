"use client";

import { Check, Circle, X, XCircle } from "lucide-react";
import { useState } from "react";
import {
  AM_VISIBLE_STEPS_LIMIT,
  formatMonitorClock,
  formatMonitorDuration,
  resolveStepDuration,
  resolveStepStateLabel,
} from "./agent-monitor.a-model.js";
import { StepKindGlyph } from "./agent-monitor.b-well.js";
import type {
  AgentRunStep,
  MonitorStepDetailProps,
  MonitorStepsListProps,
  MonitorStepsSectionProps,
  MonitorTimeStripProps,
} from "./agent-monitor.types.js";
import { AM_CLS, amSegmentClass, amStepRowClass } from "./agent-monitor.variants.js";

export function MonitorTimeStrip(p: MonitorTimeStripProps) {
  return (
    <fieldset
      data-slot="am-time-strip"
      aria-label={p.strip.ariaLabel}
      className="m-0 mt-2.5 flex h-[6px] w-full min-w-0 items-center gap-[3px] overflow-hidden rounded-full border-0 bg-muted/60 p-0"
    >
      {p.strip.segments.map((seg) => {
        const dimmed = p.hoveredStepId !== null && p.hoveredStepId !== seg.step.id;
        const selected = p.selectedStepId === seg.step.id;
        const slot =
          seg.step.state === "running"
            ? "am-seg-running"
            : seg.step.state === "failed"
              ? "am-seg-failed"
              : "am-seg";
        return (
          <button
            key={seg.step.id}
            type="button"
            data-slot={slot}
            aria-label={`${seg.step.label} ${formatMonitorDuration(seg.duration)}`}
            aria-pressed={selected}
            style={{ flexGrow: Math.max(1, seg.duration), flexBasis: 0 }}
            onMouseEnter={() => p.onHoverStep(seg.step.id)}
            onMouseLeave={() => p.onHoverStep(null)}
            onFocus={() => p.onHoverStep(seg.step.id)}
            onBlur={() => p.onHoverStep(null)}
            onClick={() => p.onToggleStep(seg.step.id)}
            className={amSegmentClass(seg.step.state, dimmed, selected)}
          />
        );
      })}
      {p.runState === "waiting" ? (
        <span
          data-slot="am-seg-waiting"
          aria-hidden="true"
          className="h-full w-[12px] shrink-0 rounded-[3px] bg-warning"
        />
      ) : null}
    </fieldset>
  );
}

interface StepStateIconProps {
  step: AgentRunStep;
}

function StepStateIcon({ step }: StepStateIconProps) {
  if (step.state === "done") {
    return (
      <Check size={12} strokeWidth={2.2} className="shrink-0 text-success" aria-hidden="true" />
    );
  }
  if (step.state === "failed") {
    return (
      <XCircle size={12} strokeWidth={2} className="shrink-0 text-destructive" aria-hidden="true" />
    );
  }
  if (step.state === "running") {
    return (
      <span className="inline-flex shrink-0 items-center text-info">
        <StepKindGlyph kind={step.kind} icon={step.icon} size={12} />
      </span>
    );
  }
  return <Circle size={10} className="shrink-0 text-muted-foreground/60" aria-hidden="true" />;
}

export function MonitorStepsList(p: MonitorStepsListProps) {
  if (p.steps.length === 0) return null;
  const scrollable = p.steps.length > AM_VISIBLE_STEPS_LIMIT;
  return (
    <div className="relative mt-2">
      <div
        data-slot="am-steps-list"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 超过 3 行时允许键盘聚焦滚动步骤列表
        tabIndex={scrollable ? 0 : undefined}
        className={scrollable ? AM_CLS.stepsScroll : "space-y-0.5"}
      >
        {p.steps.map((step) => {
          const selected = p.selectedStepId === step.id;
          const dimmed = p.hoveredStepId !== null && p.hoveredStepId !== step.id;
          const dur = step.state === "running" ? (step.took ?? 0) + p.liveTick : (step.took ?? 0);
          return (
            <button
              key={step.id}
              type="button"
              data-slot="am-step-row"
              data-state={step.state}
              aria-expanded={selected}
              onMouseEnter={() => p.onHoverStep(step.id)}
              onMouseLeave={() => p.onHoverStep(null)}
              onFocus={() => p.onHoverStep(step.id)}
              onBlur={() => p.onHoverStep(null)}
              onClick={() => p.onToggleStep(step.id)}
              className={amStepRowClass(dimmed, selected)}
            >
              <StepStateIcon step={step} />
              <span className="min-w-0 flex-1 truncate">{step.label}</span>
              {step.state !== "queued" ? (
                <span className={AM_CLS.monoMuted}>{formatMonitorDuration(dur)}</span>
              ) : null}
            </button>
          );
        })}
      </div>
      {scrollable ? <div aria-hidden="true" className={AM_CLS.scrollFade} /> : null}
    </div>
  );
}

interface StepFactsGridProps {
  items: readonly { label: string; value: string; mono?: boolean }[];
}

function StepFactsGrid({ items }: StepFactsGridProps) {
  return (
    <dl
      data-slot="am-step-facts"
      className="mt-2 grid grid-cols-4 gap-1.5 rounded-[7px] bg-card/85 px-2 py-1.5"
    >
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-[10px] text-muted-foreground">{item.label}</dt>
          <dd
            className={
              item.mono
                ? "mt-0.5 font-mono text-[11px] font-medium tabular-nums"
                : "mt-0.5 truncate text-[11px] font-medium"
            }
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

interface StepDetailOutputProps {
  heading: string;
  output: string;
}

function StepDetailOutput({ heading, output }: StepDetailOutputProps) {
  return (
    <div className="mt-2">
      <div className="text-[10px] font-medium text-muted-foreground">{heading}</div>
      <pre
        data-slot="am-step-output"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 命令输出滚动框支持键盘聚焦浏览
        tabIndex={0}
        className={AM_CLS.outputBox}
      >
        <code>{output}</code>
      </pre>
    </div>
  );
}

export function MonitorStepDetail({
  step,
  segment,
  liveTick,
  labels,
  onClose,
}: MonitorStepDetailProps) {
  const startSec = segment ? segment.startSec : (step.since ?? 0);
  const durationSec = segment ? segment.duration : resolveStepDuration(step, liveTick);
  const facts = [
    { label: labels.colStart, value: formatMonitorClock(startSec), mono: true },
    { label: labels.colDuration, value: formatMonitorDuration(durationSec), mono: true },
    { label: labels.colShare, value: segment ? `${segment.share}%` : "—", mono: true },
    { label: labels.colState, value: resolveStepStateLabel(step.state, labels) },
  ];
  return (
    <section data-slot="am-step-detail" aria-label={step.label} className={AM_CLS.detailBox}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold text-foreground">{step.label}</div>
          {step.tool ? (
            <code className="mt-0.5 inline-block rounded bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
              {step.tool}
            </code>
          ) : null}
        </div>
        <button
          type="button"
          aria-label={labels.closeDetail}
          onClick={onClose}
          className={AM_CLS.iconBtn}
        >
          <X size={12} strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
      <StepFactsGrid items={facts} />
      {step.detail ? <p className="mt-2 leading-4 text-muted-foreground">{step.detail}</p> : null}
      {step.output ? (
        <StepDetailOutput heading={labels.outputHeading} output={step.output} />
      ) : null}
    </section>
  );
}

export function MonitorStepsSection(p: MonitorStepsSectionProps) {
  const [hoveredStepId, setHoveredStepId] = useState<string | null>(null);
  const selectedStep = p.data.steps.find((step) => step.id === p.selectedStepId);
  const selectedSeg = p.strip.segments.find((seg) => seg.step.id === p.selectedStepId);
  const onToggle = (id: string) => p.onSelectStep(p.selectedStepId === id ? null : id);
  return (
    <>
      <MonitorTimeStrip
        strip={p.strip}
        runState={p.data.state}
        hoveredStepId={hoveredStepId}
        selectedStepId={p.selectedStepId}
        onHoverStep={setHoveredStepId}
        onToggleStep={onToggle}
      />
      <MonitorStepsList
        steps={p.data.steps}
        liveTick={p.liveTick}
        hoveredStepId={hoveredStepId}
        selectedStepId={p.selectedStepId}
        onHoverStep={setHoveredStepId}
        onToggleStep={onToggle}
      />
      {selectedStep ? (
        <MonitorStepDetail
          step={selectedStep}
          segment={selectedSeg}
          liveTick={p.liveTick}
          labels={p.labels}
          onClose={() => p.onSelectStep(null)}
        />
      ) : null}
    </>
  );
}

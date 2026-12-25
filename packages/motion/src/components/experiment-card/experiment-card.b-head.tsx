"use client";

import { DataState, type DataStatus } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import type { ReactNode, RefObject } from "react";
import {
  computeMaxMetricValue,
  formatLift,
  getMetricValue,
  getVariantColor,
  type LeadSummary,
} from "./experiment-card.a-math.js";
import type {
  ExperimentCardBaseProps,
  ExperimentCardLabels,
  ExperimentMetric,
  ExperimentStatusTag,
  ExperimentVariant,
} from "./experiment-card.types.js";
import {
  ecHeadTrigger,
  ecLeadPill,
  ecStatusPill,
  LIFT_SENTIMENT_CLASSES,
  STATUS_DOT_COLORS,
  STATUS_TONE_CLASSES,
} from "./experiment-card.variants.js";

const StatusPulseDot = ({ color, reducedMotion }: { color: string; reducedMotion: boolean }) => (
  <svg viewBox="0 0 10 10" className="size-2.5 shrink-0" aria-hidden="true">
    <circle
      cx="5"
      cy="5"
      r="4.2"
      fill={color}
      fillOpacity="0.24"
      className={reducedMotion ? undefined : "animate-pulse"}
    />
    <circle cx="5" cy="5" r="2" fill={color} />
  </svg>
);

const TrendArrowIcon = ({ direction }: { direction: LeadSummary["direction"] }) => {
  if (direction === "flat") return null;
  const path =
    direction === "up"
      ? "M1.5 8.5 4.8 5.2 7 7.4 10.5 3.5M7.8 3.5h2.7v2.7"
      : "M1.5 3.5 4.8 6.8 7 4.6 10.5 8.5M7.8 8.5h2.7V5.8";
  return (
    <svg viewBox="0 0 12 12" fill="none" className="size-3 shrink-0" aria-hidden="true">
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

interface MiniBarChartProps {
  variants: readonly ExperimentVariant[];
  metric?: ExperimentMetric;
  isOpen: boolean;
  hoveredId: string | null;
  onHoverVariant: (id: string | null) => void;
}

const MiniBarChart = ({
  variants,
  metric,
  isOpen,
  hoveredId,
  onHoverVariant,
}: MiniBarChartProps) => {
  const metricId = metric?.id ?? "";
  const maxVal = computeMaxMetricValue(variants, metricId);

  return (
    <div
      data-slot="experiment-card-mini-chart"
      aria-hidden="true"
      onMouseLeave={isOpen ? () => onHoverVariant(null) : undefined}
      className={cn(
        "relative z-10 flex size-9 shrink-0 items-end justify-center gap-[3px] rounded-lg bg-muted/85 px-1.5 pt-2 pb-1.5",
        isOpen ? "pointer-events-auto" : "pointer-events-none",
      )}
    >
      {variants.map((variant, index) => {
        const ratio = Math.max(
          0.22,
          Math.min(1, Math.abs(getMetricValue(variant, metricId)) / maxVal),
        );
        const isHot = hoveredId === variant.id;
        const isDimmed = hoveredId !== null && !isHot;
        return (
          <span
            key={variant.id}
            data-variant={variant.id}
            onMouseEnter={isOpen ? () => onHoverVariant(variant.id) : undefined}
            style={{
              height: `${Math.round(ratio * 100)}%`,
              backgroundColor: getVariantColor(variant, index),
            }}
            className={cn(
              "w-[5px] origin-bottom rounded-[2px] transition-[height,transform,opacity] duration-(--ui-duration-normal) ease-out",
              isHot && "scale-x-125",
              isDimmed && "opacity-35",
            )}
          />
        );
      })}
    </div>
  );
};

const LeadBadge = ({ lead }: { lead: LeadSummary | null }) => {
  if (!lead) return null;
  return (
    <span
      data-slot="experiment-card-lead"
      data-sentiment={lead.sentiment}
      className={cn(
        "pointer-events-none relative z-10",
        ecLeadPill,
        LIFT_SENTIMENT_CLASSES[lead.sentiment],
      )}
    >
      <span className="font-semibold">{lead.variant.key}</span>
      <TrendArrowIcon direction={lead.direction} />
      <span>{formatLift(lead.lift)}</span>
    </span>
  );
};

const StatusMetaRow = ({
  status,
  note,
  reducedMotion,
}: {
  status?: ExperimentStatusTag;
  note?: string;
  reducedMotion: boolean;
}) => {
  if (!status && !note) return null;
  const tone = status?.tone ?? "gray";
  return (
    <div className="mt-1 flex min-w-0 items-center gap-1.5">
      {status && (
        <span
          data-slot="experiment-card-status"
          className={cn(ecStatusPill, STATUS_TONE_CLASSES[tone])}
        >
          <StatusPulseDot color={STATUS_DOT_COLORS[tone]} reducedMotion={reducedMotion} />
          <span>{status.label}</span>
        </span>
      )}
      {note && <span className="truncate text-[11px] text-muted-foreground">{note}</span>}
    </div>
  );
};

export interface ExperimentCardHeadProps {
  titleId: string;
  bodyId: string;
  title: ReactNode;
  titleText: string;
  status?: ExperimentStatusTag;
  note?: string;
  variants: readonly ExperimentVariant[];
  metric?: ExperimentMetric;
  lead: LeadSummary | null;
  isOpen: boolean;
  hoveredId: string | null;
  reducedMotion: boolean;
  labels: ExperimentCardLabels;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onToggleOpen: () => void;
  onHoverVariant: (id: string | null) => void;
}

export const ExperimentCardHead = ({
  titleId,
  bodyId,
  title,
  titleText,
  status,
  note,
  variants,
  metric,
  lead,
  isOpen,
  hoveredId,
  reducedMotion,
  labels,
  triggerRef,
  onToggleOpen,
  onHoverVariant,
}: ExperimentCardHeadProps) => (
  <div
    data-slot="experiment-card-header"
    className="relative flex min-h-16 items-center gap-2.5 px-3.5 py-2.5"
  >
    <button
      ref={triggerRef}
      type="button"
      aria-expanded={isOpen}
      aria-controls={bodyId}
      aria-label={labels.expandCard(titleText)}
      onClick={onToggleOpen}
      className={ecHeadTrigger}
    />
    <MiniBarChart
      variants={variants}
      metric={metric}
      isOpen={isOpen}
      hoveredId={hoveredId}
      onHoverVariant={onHoverVariant}
    />
    <div className="pointer-events-none relative z-10 min-w-0 flex-1">
      <p id={titleId} className="m-0 truncate text-[13px] leading-snug font-medium text-foreground">
        {title}
      </p>
      <StatusMetaRow status={status} note={note} reducedMotion={reducedMotion} />
    </div>
    <LeadBadge lead={lead} />
  </div>
);

export const ExperimentCardEmptyShell = ({
  props,
  status,
  titleId,
  labels,
}: {
  props: ExperimentCardBaseProps;
  status: DataStatus;
  titleId: string;
  labels: ExperimentCardLabels;
}) => (
  <div className="px-3.5 py-3">
    <p id={titleId} className="m-0 mb-2 truncate text-[13px] font-medium text-foreground">
      {props.title ?? labels.defaultTitle}
    </p>
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
      skeletonRows={3}
    />
  </div>
);

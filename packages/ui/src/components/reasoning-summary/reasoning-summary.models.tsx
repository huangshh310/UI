"use client";

import type { CSSProperties } from "react";
import { BadgeGlyph, EffortMeter } from "./reasoning-summary.icons.js";
import { type ReasoningSummaryView, useSummaryView } from "./reasoning-summary.labels.js";
import type { AggregatedModel } from "./reasoning-summary.model.js";
import type { ReasoningMetricMode } from "./reasoning-summary.types.js";

function formatModelMetric(
  item: AggregatedModel,
  mode: ReasoningMetricMode,
  { labels, format }: ReasoningSummaryView,
): string {
  if (mode === "tokens") return `${format(item.totalTokens, "tokens")} ${labels.tokensShortUnit}`;
  if (mode === "cost") return format(item.model.cost ?? 0, "cost");
  return format(item.ms, "duration");
}

function buildModelFacts(item: AggregatedModel, { labels, format }: ReasoningSummaryView): string {
  return [
    item.model.provider,
    labels.modelSteps(item.stepCount),
    item.totalTokens > 0 ? `${format(item.totalTokens, "tokens")} ${labels.tokensUnit}` : null,
    item.cachedPct !== null ? labels.modelCached(item.cachedPct) : null,
    item.model.cost !== undefined ? format(item.model.cost, "cost") : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

function ModelDetailDrawer({
  item,
  panelId,
  open,
}: {
  item: AggregatedModel;
  panelId: string;
  open: boolean;
}) {
  const facts = buildModelFacts(item, useSummaryView());
  return (
    <div id={panelId} data-slot="reasoning-summary-more" data-open={open ? "true" : undefined}>
      <div>
        <div data-slot="reasoning-summary-md">
          {item.kindSlices.length > 0 && (
            <div data-slot="reasoning-summary-md-bar" aria-hidden="true">
              {item.kindSlices.map((sl) => (
                <i
                  key={sl.key}
                  style={{ flexGrow: Math.max(1, sl.ms), "--rs-k": sl.color } as CSSProperties}
                />
              ))}
            </div>
          )}
          {facts && <div style={{ color: "var(--rs-muted)" }}>{facts}</div>}
          {item.model.note && <div style={{ color: "var(--rs-text)" }}>{item.model.note}</div>}
        </div>
      </div>
    </div>
  );
}

interface ModelRowProps {
  item: AggregatedModel;
  metricMode: ReasoningMetricMode;
  open: boolean;
  dimmed: boolean;
  panelId: string;
  onToggle: () => void;
  onHover: (active: boolean) => void;
}

function ReasoningModelRow({
  item,
  metricMode,
  open,
  dimmed,
  panelId,
  onToggle,
  onHover,
}: ModelRowProps) {
  const view = useSummaryView();
  const roleLabel = item.model.role ?? view.labels.defaultRole;
  const timeCls = item.model.role ? "shrink-0 font-medium" : "ml-auto shrink-0 font-medium";
  return (
    <div>
      <button
        type="button"
        data-slot="reasoning-summary-model"
        data-dim={dimmed ? "true" : undefined}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={`${item.model.name}，${roleLabel}，${view.format(item.ms, "duration")}，${view.labels.effort(item.model.effort)}`}
        onClick={onToggle}
        onPointerEnter={() => onHover(true)}
        onPointerLeave={() => onHover(false)}
        onFocus={() => onHover(true)}
        onBlur={() => onHover(false)}
      >
        <BadgeGlyph name={item.model.name} icon={item.model.icon} />
        <span className="truncate font-medium" style={{ color: "var(--rs-strong)" }}>
          {item.model.name}
        </span>
        <EffortMeter effort={item.model.effort} color={item.dominantColor} />
        {item.model.role && (
          <span
            data-slot="reasoning-summary-role"
            className="ml-auto truncate text-[12px]"
            style={{ color: "var(--rs-muted)" }}
          >
            {item.model.role}
          </span>
        )}
        <span className={timeCls} style={{ color: "var(--rs-strong)" }}>
          {formatModelMetric(item, metricMode, view)}
        </span>
      </button>
      <ModelDetailDrawer item={item} panelId={panelId} open={open} />
    </div>
  );
}

export function ReasoningModelsList(props: {
  models: readonly AggregatedModel[];
  metricMode: ReasoningMetricMode;
  expandedModelId: string | null;
  focusKind: string | null;
  focusModel: string | null;
  baseId: string;
  onToggleModel: (id: string) => void;
  onHoverModel: (id: string | null) => void;
}) {
  if (props.models.length === 0) return null;
  return (
    <div data-slot="reasoning-summary-block">
      <div data-slot="reasoning-summary-models">
        {props.models.map((item) => {
          const dimmed =
            (props.focusKind !== null && !item.kindKeys.includes(props.focusKind)) ||
            (props.focusModel !== null && props.focusModel !== item.model.id);
          return (
            <ReasoningModelRow
              key={item.model.id}
              item={item}
              metricMode={props.metricMode}
              open={props.expandedModelId === item.model.id}
              dimmed={dimmed}
              panelId={`${props.baseId}-m-${item.model.id}`}
              onToggle={() => props.onToggleModel(item.model.id)}
              onHover={(on) => props.onHoverModel(on ? item.model.id : null)}
            />
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import { clampRating, formatEstimatedLatency, hasModelRatings } from "./model-picker.groups.js";
import type {
  ModelPickerEffort,
  ModelPickerLabels,
  ModelPickerSurface,
  PickerModel,
} from "./model-picker.types.js";
import { RATING_SEGMENTS, modelPickerSurfaceStyles } from "./model-picker.variants.js";

interface ModelOptionRowProps {
  id: string;
  model: PickerModel;
  selected: boolean;
  barsHighlighted: boolean;
  rowHighlighted: boolean;
  dimmed: boolean;
  autoMatchLabel: string;
  surface: ModelPickerSurface;
  onSelect: () => void;
  onHover: () => void;
}

function AutoStarGlyph() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" className="size-3">
      <path d="M8 1.6c.45 3.35 3.05 5.95 6.4 6.4-3.35.45-5.95 3.05-6.4 6.4-.45-3.35-3.05-5.95-6.4-6.4 3.35-.45 5.95-3.05 6.4-6.4z" />
    </svg>
  );
}

export function ModelBadgeIcon({ model, className }: { model: PickerModel; className: string }) {
  if (model.icon !== undefined) {
    return (
      <span aria-hidden="true" data-slot="model-picker-badge" className={className}>
        {model.icon}
      </span>
    );
  }
  if (!hasModelRatings(model)) {
    return (
      <span aria-hidden="true" data-slot="model-picker-badge" className={className}>
        <AutoStarGlyph />
      </span>
    );
  }
  const initial = model.name.trim().charAt(0).toUpperCase() || "M";
  return (
    <span aria-hidden="true" data-slot="model-picker-badge" className={className}>
      {initial}
    </span>
  );
}

function RatingColumn(props: {
  count: number;
  colIndex: number;
  highlighted: boolean;
  surface: ModelPickerSurface;
}) {
  const { count, colIndex, highlighted, surface } = props;
  const styles = modelPickerSurfaceStyles[surface];
  return (
    <div className="grid w-10 grid-cols-5 gap-0.5">
      {RATING_SEGMENTS.map((segIndex) => {
        const filled = segIndex < count;
        const animate = highlighted && filled;
        const delayMs = colIndex * 70 + segIndex * 45;
        const tone = filled
          ? highlighted
            ? styles.barFilledActive
            : styles.barFilledIdle
          : styles.barEmpty;
        return (
          <span
            key={segIndex}
            data-slot="model-picker-seg"
            data-filled={filled ? "true" : "false"}
            data-animate={animate ? "true" : undefined}
            style={animate ? { animationDelay: `${delayMs}ms` } : undefined}
            className={cn(styles.barSegmentBase, tone)}
          />
        );
      })}
    </div>
  );
}

function ModelRatingBars(props: {
  model: PickerModel;
  highlighted: boolean;
  autoMatchLabel: string;
  surface: ModelPickerSurface;
}) {
  const { model, highlighted, autoMatchLabel, surface } = props;
  if (!hasModelRatings(model)) {
    return (
      <div
        data-slot="model-picker-metrics"
        className="flex items-center justify-center text-xs text-muted-foreground"
      >
        {autoMatchLabel}
      </div>
    );
  }
  const scores = [clampRating(model.speed), clampRating(model.quality), clampRating(model.cost)];
  return (
    <div aria-hidden="true" data-slot="model-picker-metrics" className="flex items-center gap-2">
      {scores.map((count, colIndex) => (
        <RatingColumn
          key={colIndex}
          count={count}
          colIndex={colIndex}
          highlighted={highlighted}
          surface={surface}
        />
      ))}
    </div>
  );
}

export function ModelOptionRow(props: ModelOptionRowProps) {
  const { id, model, selected, barsHighlighted, rowHighlighted, dimmed, surface } = props;
  const styles = modelPickerSurfaceStyles[surface];

  return (
    // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/interactive-supports-focus -- 键盘交互由父级 role="listbox" 配合 aria-activedescendant 统一管理
    <div
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 选项包含图标、描述与评分条，无法使用原生 option
      role="option"
      id={id}
      aria-selected={selected}
      data-slot="model-picker-option"
      data-highlighted={rowHighlighted ? "true" : undefined}
      data-dimmed={dimmed ? "true" : undefined}
      onClick={props.onSelect}
      onPointerEnter={props.onHover}
      className={cn(styles.option, rowHighlighted && styles.optionPreview)}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <ModelBadgeIcon model={model} className={styles.optionIcon} />
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[13px] font-medium leading-5 text-foreground">
              {model.name}
            </span>
            {model.badge && <span className={styles.modelBadge}>{model.badge}</span>}
            {selected && (
              <Check
                aria-hidden="true"
                className={cn("size-3.5 shrink-0 stroke-[2.25]", styles.checkIcon)}
              />
            )}
          </div>
          {model.description && (
            <span className="truncate text-[12px] leading-4 text-muted-foreground">
              {model.description}
            </span>
          )}
        </div>
      </div>
      <ModelRatingBars
        model={model}
        highlighted={barsHighlighted}
        autoMatchLabel={props.autoMatchLabel}
        surface={surface}
      />
    </div>
  );
}

function FooterSummaryContent(props: {
  latencyText: string | null;
  priceText: string | null;
  fallback: string;
  firstTokenLabel: string;
  perMillionLabel: string;
  swapKey: string;
}) {
  const { latencyText, priceText, fallback, firstTokenLabel, perMillionLabel, swapKey } = props;
  if (!latencyText && !priceText) {
    return (
      <span key={swapKey} data-slot="model-picker-swap">
        {fallback}
      </span>
    );
  }
  return (
    <span
      key={swapKey}
      data-slot="model-picker-swap"
      className="inline-flex flex-wrap items-center gap-1"
    >
      {latencyText && (
        <>
          <span className="font-medium text-foreground">{latencyText}</span>
          <span>{firstTokenLabel}</span>
        </>
      )}
      {latencyText && priceText && <span aria-hidden="true">·</span>}
      {priceText && (
        <>
          <span className="font-medium text-foreground">{priceText}</span>
          <span>{perMillionLabel}</span>
        </>
      )}
    </span>
  );
}

export interface PickerFooterProps {
  model: PickerModel | undefined;
  thinking: boolean;
  effort: ModelPickerEffort;
  currencySymbol: string;
  formatLatency?: (ms: number, thinking: boolean, effort: ModelPickerEffort) => string;
  formatPrice?: (pricePerM: number) => string;
  surface: ModelPickerSurface;
  labels: ModelPickerLabels;
}

export function PickerFooter(props: PickerFooterProps) {
  const { model, thinking, effort, currencySymbol, formatLatency, formatPrice, surface, labels } =
    props;
  const styles = modelPickerSurfaceStyles[surface];
  const latencyText = formatEstimatedLatency(model?.latencyMs, thinking, effort, formatLatency);
  const priceText =
    model?.pricePerM !== undefined
      ? formatPrice
        ? formatPrice(model.pricePerM)
        : `${currencySymbol}${model.pricePerM}`
      : null;
  const kbdCls =
    "inline-flex items-center justify-center border border-solid border-border bg-card px-1 font-sans text-muted-foreground";

  return (
    <div data-slot="model-picker-footer" className={styles.footer}>
      <div
        data-slot="model-picker-footer-summary"
        className="min-w-0 truncate tabular-nums text-muted-foreground"
      >
        <FooterSummaryContent
          latencyText={latencyText}
          priceText={priceText}
          fallback={model?.description ?? labels.autoFallback}
          firstTokenLabel={labels.firstToken}
          perMillionLabel={labels.perMillionTokens}
          swapKey={`${model?.id ?? "none"}-${thinking ? effort : "off"}`}
        />
      </div>
      <div
        aria-hidden="true"
        data-slot="model-picker-kbd-group"
        className="flex shrink-0 items-center gap-1"
      >
        <kbd data-slot="model-picker-kbd" className={kbdCls}>
          ↑↓
        </kbd>
        <kbd data-slot="model-picker-kbd" className={kbdCls}>
          ↵
        </kbd>
      </div>
    </div>
  );
}

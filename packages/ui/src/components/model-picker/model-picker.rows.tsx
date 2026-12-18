"use client";

import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import { clampRating, hasModelRatings } from "./model-picker.groups.js";
import type { ModelPickerSurface, PickerModel } from "./model-picker.types.js";
import { RATING_SEGMENTS, modelPickerSurfaceStyles } from "./model-picker.variants.js";

interface ModelOptionRowProps {
  id: string;
  model: PickerModel;
  selected: boolean;
  barsHighlighted: boolean;
  rowHighlighted: boolean;
  dimmed: boolean;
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
  surface: ModelPickerSurface;
}) {
  const { model, highlighted, surface } = props;
  if (!hasModelRatings(model)) {
    return (
      <div
        data-slot="model-picker-metrics"
        className="flex items-center justify-center text-xs text-muted-foreground"
      >
        按需匹配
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
      <ModelRatingBars model={model} highlighted={barsHighlighted} surface={surface} />
    </div>
  );
}

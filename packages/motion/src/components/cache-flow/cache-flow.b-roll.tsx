import { cn } from "@matt-ui/utils";
import type { KeyboardEvent } from "react";
import type {
  CacheFlowLabels,
  CacheFlowStats,
  CacheFlowSurface,
  CacheRange,
  CacheSource,
} from "./cache-flow.types.js";
import {
  cacheFlowChipClass,
  cacheFlowRangeGroupClass,
  cacheFlowRangeTabClass,
  cacheFlowStatCardClass,
  fmtPct,
  fmtRate,
} from "./cache-flow.variants.js";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
const PIXEL_OPACITIES = [0.22, 0.56, 0.96] as const;

export interface CacheRollingValueProps {
  value: string;
  className?: string;
  digitClassName?: string;
  reducedMotion?: boolean;
}

export function CacheRollingValue(p: CacheRollingValueProps) {
  const chars = Array.from(p.value);
  return (
    <span className={cn("inline-flex items-baseline tabular-nums", p.className)}>
      <span className="sr-only">{p.value}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {chars.map((ch, idx) => {
          if (ch < "0" || ch > "9") {
            return (
              <span key={`sep-${idx}-${ch}`} className="inline-block leading-none">
                {ch}
              </span>
            );
          }
          return (
            <span
              key={`slot-${chars.length - idx}`}
              className="inline-block h-[1em] overflow-hidden align-top leading-none"
            >
              <span
                style={{ transform: `translateY(-${Number(ch)}0%)` }}
                className={cn(
                  "flex flex-col leading-none will-change-transform",
                  !p.reducedMotion &&
                    "transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0.24,1)]",
                  p.digitClassName,
                )}
              >
                {DIGITS.map((d) => (
                  <span key={d} className="block h-[1em] leading-none">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

const hashSeed = (seed: string): number => {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

export interface CachePixelMarkProps {
  seed: string;
  className?: string;
}

export function CachePixelMark(p: CachePixelMarkProps) {
  const hash = hashSeed(p.seed || "semantic-cache");
  const cells = Array.from({ length: 9 }, (_, i) => {
    const bit = (hash >>> (i * 3)) & 7;
    const level = i === 4 ? 2 : bit % 4 === 0 ? -1 : bit % 3;
    return {
      x: 1 + (i % 3) * 5,
      y: 1 + Math.floor(i / 3) * 5,
      opacity: level < 0 ? 0.14 : PIXEL_OPACITIES[level],
    };
  });
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", p.className)}
    >
      {cells.map((cell, idx) => (
        <rect
          key={idx}
          x={cell.x}
          y={cell.y}
          width="4"
          height="4"
          rx="1"
          fill="var(--ui-palette-blue)"
          fillOpacity={cell.opacity}
        />
      ))}
    </svg>
  );
}

export interface CacheRangeTabsProps {
  ranges: readonly CacheRange[];
  value: string;
  surface: CacheFlowSurface;
  ariaLabel: string;
  onChange: (id: string) => void;
}

function nextRangeIndex(key: string, current: number, total: number): number | null {
  if (key === "ArrowRight") return (current + 1) % total;
  if (key === "ArrowLeft") return (current - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return null;
}

export function CacheRangeTabs(p: CacheRangeTabsProps) {
  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const nextIdx = nextRangeIndex(e.key, idx, p.ranges.length);
    if (nextIdx === null) return;
    e.preventDefault();
    const target = p.ranges[nextIdx];
    if (!target) return;
    p.onChange(target.id);
    e.currentTarget.parentElement
      ?.querySelectorAll<HTMLButtonElement>('[role="radio"]')
      ?.[nextIdx]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={p.ariaLabel} className={cacheFlowRangeGroupClass(p.surface)}>
      {p.ranges.map((item, idx) => {
        const active = item.id === p.value;
        return (
          <button
            key={item.id}
            type="button"
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            onClick={() => p.onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={cacheFlowRangeTabClass(p.surface, active)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export interface CacheSourceChipsProps {
  sources: readonly CacheSource[];
  selectedSource: string | null;
  labels: CacheFlowLabels;
  onToggleSource: (id: string) => void;
}

export function CacheSourceChips(p: CacheSourceChipsProps) {
  const activeObj = p.sources.find((s) => s.id === p.selectedSource);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role */}
      <div role="group" aria-label={p.labels.sourceFilterLabel} className="flex flex-wrap gap-1.5">
        {p.sources.map((src) => {
          const active = src.id === p.selectedSource;
          return (
            <button
              key={src.id}
              type="button"
              aria-pressed={active}
              onClick={() => p.onToggleSource(src.id)}
              className={cacheFlowChipClass(active)}
            >
              {src.logo ? <span className="inline-flex shrink-0">{src.logo}</span> : null}
              <span>{src.name}</span>
            </button>
          );
        })}
      </div>
      <span className="text-[11.5px] text-muted-foreground">
        {activeObj ? p.labels.sourceFocusHint(activeObj.name) : p.labels.sourceAllHint}
      </span>
    </div>
  );
}

export interface CacheStatCardsProps {
  stats: CacheFlowStats;
  surface: CacheFlowSurface;
  reducedMotion: boolean;
  labels: CacheFlowLabels;
}

export function CacheStatCards(p: CacheStatCardsProps) {
  const cards = [
    { key: "req", label: p.labels.requestsPerSec, value: `${fmtRate(p.stats.requestsPerSec)} /s` },
    { key: "model", label: p.labels.toModelPerSec, value: `${fmtRate(p.stats.toModelPerSec)} /s` },
    { key: "err", label: p.labels.errorPct, value: `${fmtPct(p.stats.errorPct)}%` },
  ];
  return (
    <div className="grid grid-cols-1 gap-2 @[440px]/cfl:grid-cols-3">
      {cards.map((card) => (
        <div key={card.key} data-cfl-stat={card.key} className={cacheFlowStatCardClass(p.surface)}>
          <span className="text-[11.5px] text-muted-foreground">{card.label}</span>
          <CacheRollingValue
            value={card.value}
            reducedMotion={p.reducedMotion}
            className="text-lg leading-6 font-semibold tracking-[-0.015em] text-foreground"
          />
        </div>
      ))}
    </div>
  );
}

"use client";

import { cn } from "@matt-ui/utils";
import { useRef } from "react";
import { handleRadioArrowKey, rgbCss, sampleEffortRgb } from "./reasoning-effort-core-spring.js";
import type { ReasoningEffortLevel, ReasoningEffortOption } from "./reasoning-effort.types.js";
import { REASONING_EFFORT_FOCUS_RING } from "./reasoning-effort.variants.js";

interface EffortRadioStripProps {
  options: ReasoningEffortOption[];
  activeIdx: number;
  disabled: boolean;
  label: string;
  surfaceClass: string;
  buttonClass: string;
  activeClass: string;
  idleClass: string;
  metaClass: string;
  showTopGlow?: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

export const MatrixTickerBar = ({
  activeIdx,
  opt,
  rgb,
}: {
  activeIdx: number;
  opt: ReasoningEffortOption;
  rgb: [number, number, number];
}) => (
  <div className="flex items-center justify-between border-b border-solid border-white/[0.08] px-4 py-2.5 font-mono text-[10.5px] tabular-nums">
    <span className="inline-flex items-center gap-2 font-medium text-white">
      <span
        aria-hidden="true"
        style={{ backgroundColor: rgbCss(rgb), boxShadow: `0 0 8px ${rgbCss(rgb, 0.9)}` }}
        className="size-1.5 rounded-full"
      />
      EFFORT // 0{activeIdx + 1} {opt.label}
    </span>
    <span className="text-[#b8bfd4]">
      {opt.tokenBudget ?? "—"} · {opt.latency}
    </span>
  </div>
);

export const EffortRadioStrip = (p: EffortRadioStripProps) => {
  const accent = sampleEffortRgb(p.activeIdx, p.options.length);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return (
    <div role="radiogroup" aria-label={p.label} className={p.surfaceClass}>
      {p.showTopGlow && (
        <span
          aria-hidden="true"
          style={{
            width: `${100 / Math.max(1, p.options.length)}%`,
            transform: `translateX(${p.activeIdx * 100}%)`,
            backgroundColor: rgbCss(accent),
            boxShadow: `0 0 12px ${rgbCss(accent, 0.85)}`,
          }}
          className="pointer-events-none absolute top-0 left-0 h-[2px] transition-transform duration-(--ui-duration-normal) ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        />
      )}
      {p.options.map((opt, idx) => {
        const active = idx === p.activeIdx;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            type="button"
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
            role="radio"
            aria-label={`${opt.label} ${opt.tokenBudget ?? opt.latency}`}
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            data-engaged={idx <= p.activeIdx ? "true" : "false"}
            disabled={p.disabled}
            onClick={() => p.onSelect(opt.value)}
            onKeyDown={(e) => handleRadioArrowKey(e, idx, p.options, p.disabled, p.onSelect, refs)}
            className={cn(
              p.buttonClass,
              REASONING_EFFORT_FOCUS_RING,
              active ? p.activeClass : p.idleClass,
            )}
          >
            <span className="text-[11px] font-medium">{opt.label}</span>
            <span className={p.metaClass}>{opt.tokenBudget ?? opt.latency}</span>
          </button>
        );
      })}
    </div>
  );
};

import { X } from "lucide-react";
import {
  clamp,
  isTickHiddenByPill,
  latencyToYRatio,
  timeToRatio,
  Y_TICKS,
} from "./tool-call-lens.a-model.js";
import type { ToolCallLensDerived, ToolCallLensViewContext } from "./tool-call-lens.types.js";
import { TLN_CLS } from "./tool-call-lens.variants.js";

function LensWindowPill({
  center,
  label,
  clearLabel,
  onClearWindow,
}: {
  center: number;
  label: string;
  clearLabel: string;
  onClearWindow: () => void;
}) {
  return (
    <div
      data-slot="tln-window-pill"
      style={{ left: `${center * 100}%` }}
      className={TLN_CLS.windowPill}
    >
      <span>{label}</span>
      <button
        type="button"
        data-slot="tln-window-clear"
        aria-label={clearLabel}
        onClick={onClearWindow}
        className={TLN_CLS.clearBtn}
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    </div>
  );
}

export function LensXAxis({
  derived,
  ctx,
  onClearWindow,
}: {
  derived: ToolCallLensDerived;
  ctx: ToolCallLensViewContext;
  onClearWindow: () => void;
}) {
  const { domain, window: win, windowLabel, xTicks } = derived;
  const half = 0.14;
  const center = win
    ? clamp((timeToRatio(win.start, domain) + timeToRatio(win.end, domain)) / 2, half, 1 - half)
    : 0.5;

  return (
    <div data-slot="tln-x-axis" className="mt-2.5 flex h-6 items-center">
      <div className="w-[44px] shrink-0" aria-hidden="true" />
      <div className="relative h-6 flex-1">
        {xTicks.map((tick) =>
          isTickHiddenByPill(tick.ratio, win, domain, half) ? null : (
            <span
              key={tick.at}
              aria-hidden="true"
              style={{ left: `${tick.ratio * 100}%` }}
              className="pointer-events-none absolute top-1 -translate-x-1/2 text-[11px] leading-4 whitespace-nowrap text-muted-foreground tabular-nums"
            >
              {tick.label}
            </span>
          ),
        )}
        {win && windowLabel ? (
          <LensWindowPill
            center={center}
            label={windowLabel}
            clearLabel={ctx.labels.clearWindowLabel}
            onClearWindow={onClearWindow}
          />
        ) : null}
      </div>
    </div>
  );
}

export function LensYAxis() {
  return (
    <div aria-hidden="true" className="relative h-full w-[44px] shrink-0">
      {Y_TICKS.map((tick) => (
        <span
          key={tick.ms}
          style={{ top: `${(1 - latencyToYRatio(tick.ms)) * 100}%` }}
          className="absolute right-2 -translate-y-1/2 text-[10px] leading-none text-muted-foreground tabular-nums"
        >
          {tick.label}
        </span>
      ))}
    </div>
  );
}

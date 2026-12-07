/**
 * matt-reasoning-effort 的增量 DOM 状态同步工具。
 */
import {
  rgbCss,
  sampleEffortRgb,
  type ReasoningEffortLevel,
  type ReasoningEffortOption,
  type ReasoningEffortVariant,
} from "./reasoning-effort-data.js";

export const syncEffortControls = (
  root: ParentNode,
  options: ReasoningEffortOption[],
  current: ReasoningEffortLevel,
  activeIdx: number,
  opt: ReasoningEffortOption,
  disabled: boolean,
): void => {
  root.querySelectorAll<HTMLButtonElement>("[data-option]").forEach((btn) => {
    const optVal = btn.dataset.option;
    const optIdx = options.findIndex((o) => o.value === optVal);
    const active = optVal === current;
    btn.setAttribute("aria-pressed", active ? "true" : "false");
    btn.dataset.engaged = String(optIdx >= 0 && optIdx <= activeIdx);
    btn.disabled = disabled;
    const check = btn.querySelector("[data-check]");
    if (check) check.textContent = active ? "✓" : "";
  });
  root.querySelectorAll<HTMLButtonElement>("[data-trigger], [data-cycle]").forEach((btn) => {
    btn.disabled = disabled;
  });
  const trigger = root.querySelector<HTMLButtonElement>("[data-trigger]");
  if (trigger) trigger.setAttribute("aria-label", `推理深度：${opt.label}`);
  const range = root.querySelector<HTMLInputElement>('input[type="range"]');
  if (range) {
    range.value = String(activeIdx);
    range.disabled = disabled;
    range.setAttribute("aria-valuetext", `${opt.label} ${opt.tokenBudget ?? ""}`.trim());
  }
};

export const syncSignalBars = (root: ParentNode, bars: number): void => {
  root
    .querySelectorAll<HTMLElement>(
      "[data-trigger] [data-signal-bars], [data-cycle] [data-signal-bars]",
    )
    .forEach((el) => {
      el.dataset.signalBars = String(bars);
      el.querySelectorAll<HTMLElement>("[data-bar]").forEach((bar) => {
        bar.dataset.lit = String(Number(bar.dataset.bar) <= bars);
      });
    });
};

export const syncAccentChrome = (root: ParentNode, activeIdx: number, count: number): void => {
  const rgb = sampleEffortRgb(activeIdx, count);
  root.querySelectorAll<HTMLElement>("[data-accent-dot]").forEach((dot) => {
    dot.style.backgroundColor = rgbCss(rgb);
    dot.style.boxShadow = `0 0 8px ${rgbCss(rgb, 0.85)}`;
  });
  const stripGlow = root.querySelector<HTMLElement>("[data-part='strip-glow']");
  if (stripGlow) {
    stripGlow.style.width = `${100 / Math.max(1, count)}%`;
    stripGlow.style.transform = `translateX(${activeIdx * 100}%)`;
    stripGlow.style.backgroundColor = rgbCss(rgb);
    stripGlow.style.boxShadow = `0 0 12px ${rgbCss(rgb, 0.85)}`;
  }
  root
    .querySelectorAll<HTMLButtonElement>("[data-part='rack-grid'] > button")
    .forEach((btn, idx) => {
      const engaged = idx <= activeIdx;
      const delay = engaged ? idx * 32 : Math.max(0, count - 1 - idx) * 24;
      btn.style.setProperty("--cascade-delay", `${delay}ms`);
    });
};

const formatSummary = (opt: ReasoningEffortOption, variant: ReasoningEffortVariant): string => {
  const budget = opt.tokenBudget ?? "—";
  if (variant === "dial")
    return opt.tokenBudget ? `${opt.latency} · ${opt.tokenBudget}` : opt.latency;
  if (variant === "matrix") return `${budget} · ${opt.latency}`;
  return `${opt.label} · ${budget} · ${opt.latency}`;
};

const formatStage = (
  opt: ReasoningEffortOption,
  activeIdx: number,
  count: number,
  variant: ReasoningEffortVariant,
): string => {
  if (variant === "orbit") return `ORBIT 0${activeIdx + 1} / 0${count}`;
  if (variant === "rack") return `STAGE 0${activeIdx + 1}/0${count}`;
  return `EFFORT // 0${activeIdx + 1} ${opt.label}`;
};

export const syncReadouts = (
  root: ParentNode,
  opt: ReasoningEffortOption,
  activeIdx: number,
  count: number,
  variant: ReasoningEffortVariant,
): void => {
  const set = (sel: string, text: string) => {
    root.querySelectorAll<HTMLElement>(sel).forEach((el) => {
      el.textContent = text;
    });
  };
  set("[data-readout-label]", opt.label);
  set("[data-readout-tokens]", `${opt.tokenBudget ?? "—"} tokens`);
  set("[data-readout-tokens-short]", opt.tokenBudget ?? opt.latency);
  set("[data-readout-tokens-inline]", opt.tokenBudget ? ` · ${opt.tokenBudget}` : "");
  set("[data-readout-latency]", opt.latency);
  set("[data-readout-desc]", opt.description);
  set("[data-readout-summary]", formatSummary(opt, variant));
  set("[data-readout-stage]", formatStage(opt, activeIdx, count, variant));
};

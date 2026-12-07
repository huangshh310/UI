/**
 * matt-reasoning-effort 核心六种形态（stepped / segmented / popover / icon / budget / cards）的
 * 纯函数 SSR-first light DOM 模板构建器。
 */
import {
  escapeHtml,
  type ReasoningEffortLevel,
  type ReasoningEffortOption,
} from "./reasoning-effort-data.js";

export interface EffortRenderContext {
  current: ReasoningEffortLevel;
  activeIdx: number;
  options: ReasoningEffortOption[];
  modelLabel: string;
  budgetLabel: string;
  showMeta: boolean;
  disabled: boolean;
}

export const signalBarsHtml = (bars: number, active: boolean): string =>
  `<span data-signal-bars="${bars}" data-active="${active}" aria-hidden="true">${[1, 2, 3, 4]
    .map((n) => `<span data-bar="${n}" data-lit="${n <= bars}"></span>`)
    .join("")}</span>`;

export const renderSegmented = (c: EffortRenderContext): string =>
  `<div data-part="segmented-track">${c.options
    .map((opt) => {
      const active = opt.value === c.current;
      const meta = c.showMeta ? `<span data-meta>${escapeHtml(opt.latency)}</span>` : "";
      return `<button type="button" data-option="${opt.value}" aria-pressed="${active}"${c.disabled ? " disabled" : ""}>${signalBarsHtml(opt.bars, active)}<span>${escapeHtml(opt.label)}</span>${meta}</button>`;
    })
    .join("")}</div>`;

export const renderStepped = (c: EffortRenderContext): string => {
  const opt = c.options[c.activeIdx] ?? c.options[0]!;
  const ticks = c.options
    .map(
      (item, idx) =>
        `<span data-tick="${idx}" data-level="${item.value}" aria-hidden="true"></span>`,
    )
    .join("");
  return `<div data-part="stepped-shell" data-stepped-track>
    <div data-part="stepped-shoulder" aria-hidden="true">
      <span data-part="stepped-model">${escapeHtml(c.modelLabel)}</span>
      <span data-readout-label>${escapeHtml(opt.label)}</span>
    </div>
    <div data-part="stepped-track">
      <span data-part="stepped-fill" aria-hidden="true"></span>
      <span data-part="stepped-ticks" aria-hidden="true">${ticks}</span>
      <span data-part="stepped-thumb" aria-hidden="true"></span>
      <input type="range" aria-label="推理深度" aria-valuetext="${escapeHtml(c.modelLabel)} ${escapeHtml(opt.label)}" min="0" max="${Math.max(0, c.options.length - 1)}" step="1" value="${c.activeIdx}"${c.disabled ? " disabled" : ""}>
    </div>
  </div>`;
};

const popoverRowHtml = (opt: ReasoningEffortOption, active: boolean, disabled: boolean): string => {
  const badge = opt.badge ? `<span data-badge>${escapeHtml(opt.badge)}</span>` : "";
  const budget = opt.tokenBudget ? ` · ${escapeHtml(opt.tokenBudget)}` : "";
  return `<button type="button" data-option="${opt.value}" aria-pressed="${active}"${disabled ? " disabled" : ""}>
    <span data-part="popover-left">${signalBarsHtml(opt.bars, active)}<span data-part="popover-copy"><span data-part="popover-title">${escapeHtml(opt.label)}${badge}</span><span data-part="popover-desc">${escapeHtml(opt.description)}</span></span></span>
    <span data-part="popover-right"><span data-meta>${escapeHtml(opt.latency)}${budget}</span><span data-check aria-hidden="true">${active ? "✓" : ""}</span></span>
  </button>`;
};

export const renderPopover = (c: EffortRenderContext): string => {
  const opt = c.options[c.activeIdx] ?? c.options[0]!;
  const meta = c.showMeta
    ? `<span data-readout-latency data-meta>${escapeHtml(opt.latency)}</span>`
    : "";
  return `<div data-part="popover-root">
    <button type="button" data-trigger aria-haspopup="dialog" aria-expanded="false" aria-label="推理深度：${escapeHtml(opt.label)}"${c.disabled ? " disabled" : ""}>
      ${signalBarsHtml(opt.bars, true)}
      <span data-readout-label>${escapeHtml(opt.label)}</span>
      ${meta}
      <span data-chevron aria-hidden="true">▾</span>
    </button>
    <div data-popup role="dialog" aria-label="推理深度预算" hidden>
      <div data-part="popover-header"><span>推理深度预算</span><span data-meta>速度 ↔ 深度</span></div>
      <div data-part="popover-list">${c.options.map((item) => popoverRowHtml(item, item.value === c.current, c.disabled)).join("")}</div>
    </div>
  </div>`;
};

export const renderIcon = (c: EffortRenderContext): string => {
  const opt = c.options[c.activeIdx] ?? c.options[0]!;
  const budget = opt.tokenBudget ? ` · ${escapeHtml(opt.tokenBudget)}` : "";
  return `<div data-part="icon-wrap">
    <span data-part="icon-tip" role="tooltip"><span data-readout-label>${escapeHtml(opt.label)}</span><span data-readout-tokens-inline>${budget}</span></span>
    <button type="button" data-cycle aria-label="推理深度：${escapeHtml(opt.label)}，点击切换下一档"${c.disabled ? " disabled" : ""}>${signalBarsHtml(opt.bars, true)}</button>
  </div>`;
};

export const renderBudget = (c: EffortRenderContext): string => {
  const opt = c.options[c.activeIdx] ?? c.options[0]!;
  const ticks = c.options
    .map((_, idx) => `<span data-tick="${idx}" aria-hidden="true"></span>`)
    .join("");
  return `<div data-part="budget-card">
    <div data-part="budget-head"><span>${escapeHtml(c.budgetLabel)}</span><span data-badge data-readout-label>${escapeHtml(opt.label)}</span></div>
    <div data-part="budget-track">
      <span data-part="budget-fill" aria-hidden="true"></span>
      <span data-part="budget-ticks" aria-hidden="true">${ticks}</span>
      <span data-part="budget-thumb" aria-hidden="true"></span>
      <input type="range" aria-label="思考预算深度" aria-valuetext="${escapeHtml(opt.label)}" min="0" max="${Math.max(0, c.options.length - 1)}" step="1" value="${c.activeIdx}"${c.disabled ? " disabled" : ""}>
    </div>
    <div data-part="budget-rows">
      <div><span>预计思考量</span><span data-mono data-readout-tokens>${escapeHtml(opt.tokenBudget ?? "—")} tokens</span></div>
      <div><span>预计等待</span><span data-mono data-readout-latency>${escapeHtml(opt.latency)}</span></div>
    </div>
  </div>`;
};

export const renderCards = (c: EffortRenderContext): string =>
  `<div data-part="cards-grid">${c.options
    .map((opt) => {
      const active = opt.value === c.current;
      const badge = opt.badge ? `<span data-badge>${escapeHtml(opt.badge)}</span>` : "";
      const budget = opt.tokenBudget ? ` · ${escapeHtml(opt.tokenBudget)}` : "";
      return `<button type="button" data-option="${opt.value}" aria-pressed="${active}"${c.disabled ? " disabled" : ""}>
        <span data-part="card-top">${signalBarsHtml(opt.bars, active)}<span data-meta>${escapeHtml(opt.latency)}${budget}</span></span>
        <span data-part="card-title"><span>${escapeHtml(opt.label)}${badge}</span><span data-check aria-hidden="true">${active ? "✓" : ""}</span></span>
        <span data-part="card-desc">${escapeHtml(opt.description)}</span>
        <span data-part="card-bar" aria-hidden="true"><span style="width:${opt.bars * 25}%"></span></span>
      </button>`;
    })
    .join("")}</div>`;

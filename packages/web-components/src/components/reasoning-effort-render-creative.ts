/**
 * matt-reasoning-effort 五种重塑特色形态（dial / spectrum / orbit / rack / matrix）的
 * 纯函数 SSR-first light DOM 模板构建器。
 */
import {
  DIAL_ARC_LEN,
  DIAL_FULL_ARC,
  DIAL_MIN_DEG,
  DIAL_SPAN_DEG,
  DIAL_TICK_COUNT,
  RACK_NUMERALS,
  dialPolar,
  escapeHtml,
  rgbCss,
  sampleEffortRgb,
  type ReasoningEffortVariant,
} from "./reasoning-effort-data.js";
import {
  renderBudget,
  renderCards,
  renderIcon,
  renderPopover,
  renderSegmented,
  renderStepped,
  type EffortRenderContext,
} from "./reasoning-effort-render-core.js";

const dialTicksSvg = (activeDeg: number, accent: [number, number, number]): string =>
  Array.from({ length: DIAL_TICK_COUNT }, (_, i) => {
    const deg = DIAL_MIN_DEG + (i / (DIAL_TICK_COUNT - 1)) * DIAL_SPAN_DEG;
    const major = i % 12 === 0;
    const p1 = dialPolar(deg, major ? 74 : 76);
    const p2 = dialPolar(deg, major ? 82 : 80);
    const lit = deg <= activeDeg + 1;
    const stroke = lit ? rgbCss(accent, major ? 1 : 0.75) : "rgba(255,255,255,0.2)";
    return `<line data-dial-tick="${deg.toFixed(1)}" data-major="${major}" x1="${p1.x.toFixed(1)}" y1="${p1.y.toFixed(1)}" x2="${p2.x.toFixed(1)}" y2="${p2.y.toFixed(1)}" stroke-width="${major ? 1.8 : 1}" stroke-linecap="round" stroke="${stroke}"></line>`;
  }).join("");

export const renderDial = (c: EffortRenderContext): string => {
  const opt = c.options[c.activeIdx] ?? c.options[0]!;
  const ratio = c.options.length <= 1 ? 0 : c.activeIdx / (c.options.length - 1);
  const deg = DIAL_MIN_DEG + ratio * DIAL_SPAN_DEG;
  const accent = sampleEffortRgb(c.activeIdx, c.options.length);
  const stops = c.options
    .map((item) => {
      const active = item.value === c.current;
      return `<button type="button" data-option="${item.value}" aria-pressed="${active}"${c.disabled ? " disabled" : ""}>${escapeHtml(item.label)}</button>`;
    })
    .join("");
  return `<div data-part="dial-wrap">
    <div data-part="dial-wheel" data-dial-wheel>
      <svg aria-hidden="true" viewBox="0 0 172 172">
        <path data-dial-track d="${DIAL_FULL_ARC}" fill="none" stroke-width="4.5" stroke-linecap="round"></path>
        <path data-dial-arc d="${DIAL_FULL_ARC}" fill="none" stroke-width="4.5" stroke-linecap="round" stroke="${rgbCss(accent)}" stroke-dasharray="${DIAL_ARC_LEN.toFixed(2)}" stroke-dashoffset="${(DIAL_ARC_LEN * (1 - ratio)).toFixed(2)}"></path>
        ${dialTicksSvg(deg, accent)}
      </svg>
      <div data-part="dial-cap">
        <span data-dial-needle style="transform:rotate(${deg}deg)" aria-hidden="true"><span style="background:${rgbCss(accent)}"></span></span>
        <span data-part="dial-lens"><strong data-readout-label>${escapeHtml(opt.label)}</strong><span data-mono data-readout-tokens-short>${escapeHtml(opt.tokenBudget ?? opt.latency)}</span></span>
      </div>
      <input type="range" aria-label="推理深度旋钮" aria-valuetext="${escapeHtml(opt.label)} ${escapeHtml(opt.tokenBudget ?? "")}" min="0" max="${Math.max(0, c.options.length - 1)}" step="1" value="${c.activeIdx}"${c.disabled ? " disabled" : ""}>
    </div>
    <div data-part="dial-pills">${stops}</div>
  </div>`;
};

export const renderSpectrum = (c: EffortRenderContext): string => {
  const opt = c.options[c.activeIdx] ?? c.options[0]!;
  const zones = c.options
    .map((item, idx) => {
      const active = idx === c.activeIdx;
      return `<button type="button" data-option="${item.value}" aria-label="${escapeHtml(item.label)} ${escapeHtml(item.tokenBudget ?? item.latency)}" aria-pressed="${active}" data-engaged="${idx <= c.activeIdx}"${c.disabled ? " disabled" : ""}>
        <span>${escapeHtml(item.label)}</span><span data-meta>${escapeHtml(item.tokenBudget ?? item.latency)}</span>
      </button>`;
    })
    .join("");
  return `<div data-part="spectrum-console">
    <div data-part="console-head"><span data-mono>RESONANCE EQ</span><span data-mono data-readout-summary>${escapeHtml(opt.label)} · ${escapeHtml(opt.tokenBudget ?? "—")} · ${escapeHtml(opt.latency)}</span></div>
    <div data-part="canvas-scrub" data-scrub-strip><canvas aria-hidden="true"></canvas></div>
    <div data-part="spectrum-strip"><span data-part="strip-glow" aria-hidden="true"></span>${zones}</div>
  </div>`;
};

export const renderOrbit = (c: EffortRenderContext): string => {
  const tiers = c.options
    .map((item, idx) => {
      const active = idx === c.activeIdx;
      const rgb = sampleEffortRgb(idx, c.options.length);
      return `<button type="button" data-option="${item.value}" aria-pressed="${active}"${c.disabled ? " disabled" : ""}>
        <span data-part="orbit-bar" style="--dot-rgb:${rgbCss(rgb)}" aria-hidden="true"></span>
        <span data-part="orbit-tier-left"><span data-mono>0${idx + 1}</span><strong>${escapeHtml(item.label)}</strong></span>
        <span data-meta>${escapeHtml(item.tokenBudget ?? "—")} · ${escapeHtml(item.latency)}</span>
      </button>`;
    })
    .join("");
  return `<div data-part="orbit-console">
    <div data-part="orbit-stage">
      <canvas data-orbit-canvas aria-hidden="true"></canvas>
      <span data-mono data-readout-stage>ORBIT 0${c.activeIdx + 1} / 0${c.options.length}</span>
    </div>
    <div data-part="orbit-rail">${tiers}</div>
  </div>`;
};

export const renderRack = (c: EffortRenderContext): string => {
  const opt = c.options[c.activeIdx] ?? c.options[0]!;
  const switches = c.options
    .map((item, idx) => {
      const active = idx === c.activeIdx;
      const engaged = idx <= c.activeIdx;
      const numeral = RACK_NUMERALS[idx] ?? String(idx + 1);
      const led = sampleEffortRgb(idx, c.options.length);
      const delay = engaged ? idx * 32 : Math.max(0, c.options.length - 1 - idx) * 24;
      return `<button type="button" data-option="${item.value}" aria-label="阶段 ${numeral}：${escapeHtml(item.label)}" aria-pressed="${active}" data-engaged="${engaged}" style="--led-color:${rgbCss(led)};--cascade-delay:${delay}ms"${c.disabled ? " disabled" : ""}>
        <span data-part="rack-led" aria-hidden="true"></span>
        <span data-part="rack-well" aria-hidden="true"><span data-part="rack-cap"><i></i><i></i></span></span>
        <span data-part="zone-label"><span data-mono>${numeral}</span><span>${escapeHtml(item.label)}</span></span>
      </button>`;
    })
    .join("");
  return `<div data-part="rack-console">
    <div data-part="panel-head"><span data-part="rack-stage" data-mono><i data-accent-dot aria-hidden="true"></i><span data-readout-stage>STAGE 0${c.activeIdx + 1}/0${c.options.length}</span></span><span data-mono data-readout-summary>${escapeHtml(opt.label)} · ${escapeHtml(opt.tokenBudget ?? "—")} · ${escapeHtml(opt.latency)}</span></div>
    <div data-part="rack-grid">${switches}</div>
  </div>`;
};

export const renderMatrix = (c: EffortRenderContext): string => {
  const opt = c.options[c.activeIdx] ?? c.options[0]!;
  const cols = c.options
    .map((item, idx) => {
      const active = idx === c.activeIdx;
      return `<button type="button" data-option="${item.value}" aria-label="${escapeHtml(item.label)} ${escapeHtml(item.tokenBudget ?? item.latency)}" aria-pressed="${active}" data-engaged="${idx <= c.activeIdx}"${c.disabled ? " disabled" : ""}>
        <span>${escapeHtml(item.label)}</span><span data-meta>${escapeHtml(item.tokenBudget ?? item.latency)}</span>
      </button>`;
    })
    .join("");
  return `<div data-part="matrix-console">
    <div data-part="matrix-ticker" data-mono><span data-part="rack-stage"><i data-accent-dot aria-hidden="true"></i><span data-readout-stage>EFFORT // 0${c.activeIdx + 1} ${escapeHtml(opt.label)}</span></span><span data-readout-summary>${escapeHtml(opt.tokenBudget ?? "—")} · ${escapeHtml(opt.latency)}</span></div>
    <div data-part="canvas-scrub" data-scrub-strip><canvas aria-hidden="true"></canvas></div>
    <div data-part="matrix-strip">${cols}</div>
  </div>`;
};

const EFFORT_RENDERERS: Record<ReasoningEffortVariant, (c: EffortRenderContext) => string> = {
  stepped: renderStepped,
  segmented: renderSegmented,
  popover: renderPopover,
  icon: renderIcon,
  budget: renderBudget,
  cards: renderCards,
  dial: renderDial,
  spectrum: renderSpectrum,
  orbit: renderOrbit,
  rack: renderRack,
  matrix: renderMatrix,
};

export const renderReasoningEffortMarkup = (
  variant: ReasoningEffortVariant,
  ctx: EffortRenderContext,
): string => EFFORT_RENDERERS[variant](ctx);

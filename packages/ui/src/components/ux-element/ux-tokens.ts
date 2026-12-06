/**
 * 将交互组件内部使用的 --ux-* Token 桥接到 matt-ui 的 --ui-* Design Token，
 * 并负责按需向 document.head 去重注入元素作用域 CSS。
 */

const UX_TOKENS_CSS = `
:root, .light, [data-theme="light"] {
  --ux-page: var(--ui-background, #f2f3f7);
  --ux-surface: var(--ui-card, #ffffff);
  --ux-surface-2: var(--ui-secondary, #eeeff4);
  --ux-surface-3: var(--ui-accent, #e6e8f0);
  --ux-ink: var(--ui-foreground, #131418);
  --ux-ink-2: var(--ui-muted-foreground, #525560);
  --ux-ink-3: #595c68;
  --ux-line: rgba(19, 20, 24, 0.09);
  --ux-line-2: rgba(19, 20, 24, 0.17);
  --ux-accent: #6a57f2;
  --ux-accent-2: #2f8fe0;
  --ux-accent-soft: rgba(106, 87, 242, 0.12);
  --ux-accent-ink: #ffffff;
  --ux-mint: #119c72;
  --ux-warn: #d6731e;
  --ux-danger: #d93a55;
  --ux-glass: rgba(255, 255, 255, 0.62);
  --ux-glass-line: rgba(255, 255, 255, 0.85);
  --ux-shadow: rgba(40, 30, 80, 0.14);
  --ux-shadow-strong: rgba(40, 30, 80, 0.3);
  --ux-grad: linear-gradient(120deg, #7b61ff, #3d8bff 55%, #1fb89a);
  --ux-ease: var(--ui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1));
  --ux-spring: cubic-bezier(0.34, 1.45, 0.64, 1);
}
.dark, [data-theme="dark"] {
  color-scheme: dark;
  --ux-page: var(--ui-background, #111216);
  --ux-surface: var(--ui-card, #191a20);
  --ux-surface-2: var(--ui-secondary, #1e1f26);
  --ux-surface-3: var(--ui-accent, #262831);
  --ux-ink: var(--ui-foreground, #f4f4f7);
  --ux-ink-2: rgba(244, 244, 247, 0.8);
  --ux-ink-3: #a6aab8;
  --ux-line: rgba(255, 255, 255, 0.09);
  --ux-line-2: rgba(255, 255, 255, 0.18);
  --ux-accent: #b7a4ff;
  --ux-accent-2: #7db4ff;
  --ux-accent-soft: rgba(183, 164, 255, 0.16);
  --ux-accent-ink: #0b0c12;
  --ux-mint: #7ee8c0;
  --ux-warn: #ffb26b;
  --ux-danger: #ff7d8c;
  --ux-glass: rgba(255, 255, 255, 0.07);
  --ux-glass-line: rgba(255, 255, 255, 0.18);
  --ux-shadow: rgba(0, 0, 0, 0.45);
  --ux-shadow-strong: rgba(0, 0, 0, 0.72);
  --ux-grad: linear-gradient(120deg, #b7a4ff, #7db4ff 55%, #a5f2d3);
}
[data-ux-stage] {
  --h: initial;
  --h2: initial;
  --d: initial;
}
[data-ux-stage="fluid"] {
  width: min(100%, 420px);
}
[data-ux-fit="true"] > [data-ux-stage="fluid"] {
  width: 420px;
}
[data-ux-stage="fluid"] > .ux {
  flex-shrink: 0;
}
.ux, .ux *, .ux *::before, .ux *::after { box-sizing: border-box; }
.ux {
  font-family: var(--ui-font-sans, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif);
  color: var(--ux-ink);
  -webkit-font-smoothing: antialiased;
  letter-spacing: -0.01em;
  -webkit-tap-highlight-color: transparent;
  overflow-wrap: break-word;
}
:where(.ux) svg { display: block; }
:where(.ux) :is(button, input, textarea, select) { font: inherit; color: inherit; }
:where(.ux) button { cursor: pointer; }
:where(.ux :focus-visible:not(input, textarea, select, [contenteditable])) { outline: 2px solid var(--ux-accent); outline-offset: 2px; }
:where(.ux :is(input[type="checkbox"], input[type="radio"], input[type="range"]):focus-visible) { outline: 2px solid var(--ux-accent); outline-offset: 2px; }
:where(.ux :is(input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"], [type="submit"], [type="reset"]), textarea, select):focus-visible) { outline: none; }
.ux [hidden] { display: none !important; }
[data-reduced-motion="true"] .ux,
[data-reduced-motion="true"] .ux *,
[data-reduced-motion="true"] .ux *::before,
[data-reduced-motion="true"] .ux *::after {
  animation-duration: 0.001ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.001ms !important;
  scroll-behavior: auto !important;
}
@media (prefers-reduced-motion: reduce) {
  .ux, .ux *, .ux *::before, .ux *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
}
`;

const injectStyleTag = (key: string, css: string) => {
  if (typeof document === "undefined") return;
  if (document.querySelector(`style[data-matt-ux="${key}"]`)) return;
  const style = document.createElement("style");
  style.setAttribute("data-matt-ux", key);
  style.textContent = css;
  document.head.appendChild(style);
};

/** 幂等注入通用 --ux-* Token 桥接表和单个元素的作用域样式 */
export const ensureUxStyles = (id: string, css: string) => {
  injectStyleTag("tokens", UX_TOKENS_CSS);
  if (css) {
    injectStyleTag(`u${id}`, css);
  }
};

/**
 * 将交互组件内部使用的 --ux-* Token 桥接到 matt-ui（--ui-*）及消费方标准主题（--*）变量，
 * 作用域收敛到 [data-ux-id] 容器内，并按引用计数幂等管理 document.head 样式标签生命周期。
 */

const UX_TOKENS_CSS = `
[data-ux-id],
.light [data-ux-id],
[data-theme="light"] [data-ux-id],
[data-ux-id][data-theme="light"] {
  color-scheme: light;
  --ux-page: var(--ui-background, var(--background, #f2f3f7));
  --ux-surface: var(--ui-card, var(--card, #ffffff));
  --ux-surface-2: var(--ui-secondary, var(--secondary, #eeeff4));
  --ux-surface-3: var(--ui-accent, var(--accent, #e6e8f0));
  --ux-ink: var(--ui-foreground, var(--foreground, #131418));
  --ux-ink-2: var(--ui-muted-foreground, var(--muted-foreground, #525560));
  --ux-ink-3: #525560;
  --ux-line: var(--ui-border, var(--border, rgba(19, 20, 24, 0.09)));
  --ux-line-2: var(--ui-input, var(--input, rgba(19, 20, 24, 0.22)));
  --ux-accent: var(--ui-signal, var(--signal, var(--primary, #6547d4)));
  --ux-accent-2: #1d6ec2;
  --ux-accent-soft: color-mix(in srgb, var(--ux-accent) 12%, transparent);
  --ux-accent-ink: var(--ui-signal-foreground, var(--signal-foreground, #ffffff));
  --ux-mint: #0d7a58;
  --ux-warn: #b45309;
  --ux-danger: var(--ui-destructive, var(--destructive, #b91c1c));
  --ux-glass: rgba(255, 255, 255, 0.62);
  --ux-glass-line: rgba(255, 255, 255, 0.85);
  --ux-shadow: rgba(40, 30, 80, 0.14);
  --ux-shadow-strong: rgba(40, 30, 80, 0.3);
  --ux-grad: linear-gradient(120deg, #7b61ff, #3d8bff 55%, #1fb89a);
  --ux-ease: var(--ui-ease-out, cubic-bezier(0.2, 0.8, 0.2, 1));
  --ux-spring: cubic-bezier(0.34, 1.45, 0.64, 1);
}
.dark [data-ux-id],
[data-theme="dark"] [data-ux-id],
[data-ux-id][data-theme="dark"] {
  color-scheme: dark;
  --ux-page: var(--ui-background, var(--background, #111216));
  --ux-surface: var(--ui-card, var(--card, #191a20));
  --ux-surface-2: var(--ui-secondary, var(--secondary, #1e1f26));
  --ux-surface-3: var(--ui-accent, var(--accent, #262831));
  --ux-ink: var(--ui-foreground, var(--foreground, #f4f4f7));
  --ux-ink-2: var(--ui-muted-foreground, var(--muted-foreground, rgba(244, 244, 247, 0.8)));
  --ux-ink-3: #a6aab8;
  --ux-line: var(--ui-border, var(--border, rgba(255, 255, 255, 0.09)));
  --ux-line-2: var(--ui-input, var(--input, rgba(255, 255, 255, 0.24)));
  --ux-accent: var(--ui-info, var(--info, #b7a4ff));
  --ux-accent-2: #7db4ff;
  --ux-accent-soft: color-mix(in srgb, var(--ux-accent) 16%, transparent);
  --ux-accent-ink: #0b0c12;
  --ux-mint: var(--ui-success, var(--success, #7ee8c0));
  --ux-warn: var(--ui-warning, var(--warning, #ffb26b));
  --ux-danger: var(--ui-destructive, var(--destructive, #ff7d8c));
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

const styleRefCounts = new Map<string, number>();

const acquireStyleTag = (key: string, css: string) => {
  if (typeof document === "undefined") return;
  const count = styleRefCounts.get(key) ?? 0;
  styleRefCounts.set(key, count + 1);
  const existing = document.querySelector<HTMLStyleElement>(`style[data-matt-ux="${key}"]`);
  if (existing) {
    if (existing.textContent !== css) existing.textContent = css;
    return;
  }
  const style = document.createElement("style");
  style.setAttribute("data-matt-ux", key);
  style.textContent = css;
  document.head.appendChild(style);
};

const releaseStyleTag = (key: string) => {
  if (typeof document === "undefined") return;
  const next = Math.max(0, (styleRefCounts.get(key) ?? 0) - 1);
  if (next > 0) {
    styleRefCounts.set(key, next);
    return;
  }
  styleRefCounts.delete(key);
  document.querySelector(`style[data-matt-ux="${key}"]`)?.remove();
};

/** 幂等注入通用 --ux-* Token 桥接表和单个元素的作用域样式，返回卸载引用释放函数 */
export const ensureUxStyles = (id: string, css: string): (() => void) => {
  acquireStyleTag("tokens", UX_TOKENS_CSS);
  const scopeKey = css ? `u${id}` : null;
  if (scopeKey) acquireStyleTag(scopeKey, css);
  return () => {
    if (scopeKey) releaseStyleTag(scopeKey);
    releaseStyleTag("tokens");
  };
};

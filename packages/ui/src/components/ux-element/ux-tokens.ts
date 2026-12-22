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
  --ux-page: var(--ui-background, var(--background, #f8f8f8));
  --ux-surface: var(--ui-card, var(--card, #ffffff));
  --ux-surface-2: var(--ui-secondary, var(--secondary, #f2f2f3));
  --ux-surface-3: var(--ui-accent, var(--accent, #eaeaea));
  --ux-ink: var(--ui-foreground, var(--foreground, #171717));
  --ux-ink-2: var(--ui-muted-foreground, var(--muted-foreground, #5c5c60));
  --ux-ink-3: #5c5c60;
  --ux-line: var(--ui-border, var(--border, rgba(0, 0, 0, 0.08)));
  --ux-line-2: var(--ui-input, var(--input, rgba(0, 0, 0, 0.2)));
  --ux-accent: var(--ui-signal, var(--signal, var(--primary, #0070d6)));
  --ux-accent-2: #0060e2;
  --ux-accent-soft: color-mix(in srgb, var(--ux-accent) 12%, transparent);
  --ux-accent-ink: var(--ui-signal-foreground, var(--signal-foreground, #ffffff));
  --ux-mint: #126d3b;
  --ux-warn: #8f4a00;
  --ux-danger: var(--ui-destructive, var(--destructive, #b32605));
  --ux-glass: rgba(255, 255, 255, 0.72);
  --ux-glass-line: rgba(255, 255, 255, 0.85);
  --ux-shadow: rgba(0, 0, 0, 0.08);
  --ux-shadow-strong: rgba(0, 0, 0, 0.16);
  --ux-grad: linear-gradient(120deg, #1c1c1e, #0070d6 60%, #13b3a0);
  --ux-ease: var(--ui-ease-out, cubic-bezier(0.22, 1, 0.36, 1));
  --ux-spring: cubic-bezier(0.34, 1.45, 0.64, 1);
}
.dark [data-ux-id],
[data-theme="dark"] [data-ux-id],
[data-ux-id][data-theme="dark"] {
  color-scheme: dark;
  --ux-page: var(--ui-background, var(--background, #0e0e10));
  --ux-surface: var(--ui-card, var(--card, #171719));
  --ux-surface-2: var(--ui-secondary, var(--secondary, #1f1f22));
  --ux-surface-3: var(--ui-accent, var(--accent, #28282c));
  --ux-ink: var(--ui-foreground, var(--foreground, #ededed));
  --ux-ink-2: var(--ui-muted-foreground, var(--muted-foreground, #9b9ba1));
  --ux-ink-3: #9b9ba1;
  --ux-line: var(--ui-border, var(--border, rgba(255, 255, 255, 0.1)));
  --ux-line-2: var(--ui-input, var(--input, rgba(255, 255, 255, 0.24)));
  --ux-accent: var(--ui-info, var(--info, #4fb0fe));
  --ux-accent-2: #7cc4ff;
  --ux-accent-soft: color-mix(in srgb, var(--ux-accent) 16%, transparent);
  --ux-accent-ink: #121213;
  --ux-mint: var(--ui-success, var(--success, #7dcf9f));
  --ux-warn: var(--ui-warning, var(--warning, #ffb35c));
  --ux-danger: var(--ui-destructive, var(--destructive, #ff8a7a));
  --ux-glass: rgba(255, 255, 255, 0.06);
  --ux-glass-line: rgba(255, 255, 255, 0.14);
  --ux-shadow: rgba(0, 0, 0, 0.45);
  --ux-shadow-strong: rgba(0, 0, 0, 0.72);
  --ux-grad: linear-gradient(120deg, #ededed, #4fb0fe 60%, #4fc3b4);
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
:where(.ux :focus-visible:not(input, textarea, select, [contenteditable])) { outline: 2px solid var(--ui-ring, #0060e2); outline-offset: 2px; }
:where(.ux :is(input[type="checkbox"], input[type="radio"], input[type="range"]):focus-visible) { outline: 2px solid var(--ui-ring, #0060e2); outline-offset: 2px; }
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

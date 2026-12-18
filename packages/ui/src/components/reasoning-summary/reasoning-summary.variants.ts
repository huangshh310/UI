export const reasoningSummaryStyles = `
[data-slot="reasoning-summary"] {
  --rs-card: var(--ui-card, #ffffff); --rs-strong: #000000; --rs-ink: rgba(0,0,0,0.88);
  --rs-text: rgba(0,0,0,0.61); --rs-muted: rgba(0,0,0,0.45); --rs-line: rgba(0,0,0,0.06);
  --rs-track: rgba(0,0,0,0.045); --rs-subtle: rgba(0,0,0,0.035); --rs-tag: rgba(0,0,0,0.05);
  --rs-blue: rgba(0,96,226,0.78); --rs-focus: rgba(0,96,226,0.7);
  --rs-shadow: 0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 1px -1px rgba(0,0,0,0.1), 0 1px 2px 0 rgba(0,0,0,0.05);
  --rs-ease: cubic-bezier(0.32, 0.72, 0.24, 1);
  width: 100%; min-width: 0; border-radius: 12px; background: var(--rs-card);
  box-shadow: var(--rs-shadow); container: matt-rs / inline-size;
  font-size: 13px; line-height: 20px; color: var(--rs-text); font-variant-numeric: tabular-nums; text-align: left;
}
[data-slot="reasoning-summary"][data-surface="classic"] {
  --rs-strong: #171717; --rs-ink: #171717; --rs-text: #6b6b6b; --rs-muted: #8a8a8a;
  --rs-line: #ececec; --rs-track: #f0f0f0; --rs-tag: #f5f5f5;
  --rs-shadow: 0 0 0 1px #ececec, 0 1px 2px rgba(0,0,0,0.04);
  --rs-ease: cubic-bezier(0.22, 1, 0.36, 1);
  border-radius: 16px; font-size: 13.5px; letter-spacing: -0.006em;
}
.dark [data-slot="reasoning-summary"], [data-theme="dark"] [data-slot="reasoning-summary"] {
  --rs-card: #1c1c1e; --rs-strong: #ffffff; --rs-ink: rgba(255,255,255,0.9);
  --rs-text: rgba(255,255,255,0.62); --rs-muted: rgba(255,255,255,0.46);
  --rs-line: rgba(255,255,255,0.08); --rs-track: rgba(255,255,255,0.07);
  --rs-subtle: rgba(255,255,255,0.05); --rs-tag: rgba(255,255,255,0.08);
  --rs-blue: rgba(77,141,255,0.85); --rs-focus: rgba(77,141,255,0.82);
  --rs-shadow: 0 0 0 0.5px rgba(255,255,255,0.08), 0 1px 2px rgba(0,0,0,0.4);
}
[data-slot="reasoning-summary"][data-surface="classic"]:is(.dark *, [data-theme="dark"] *) {
  --rs-card: #232326; --rs-strong: #ededed; --rs-ink: #ededed; --rs-text: #a1a1a6;
  --rs-muted: #7c7c82; --rs-line: #2a2a2e; --rs-track: #2a2a2e; --rs-tag: #2a2a2e;
  --rs-shadow: 0 0 0 1px #2a2a2e, 0 1px 2px rgba(0,0,0,0.3);
}
[data-slot="reasoning-summary"] button:focus-visible, [data-slot="reasoning-summary"] a:focus-visible { outline: 2px solid var(--rs-focus); outline-offset: 1px; }
[data-slot="reasoning-summary-block"] { display: grid; gap: 12px; padding: 14px 16px; }
[data-slot="reasoning-summary-block"] + [data-slot="reasoning-summary-block"] { border-top: 0.5px solid var(--rs-line); }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-block"] { padding: 16px 18px; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-block"] + [data-slot="reasoning-summary-block"] { border-top-width: 1px; }
[data-slot="reasoning-summary-mark"] { display: grid; flex: none; grid-template-columns: repeat(3, 3px); grid-auto-rows: 3px; gap: 1.5px; place-content: center; width: 16px; height: 16px; }
[data-slot="reasoning-summary-mark"] > i { border-radius: 0.75px; background: var(--rs-blue); opacity: 0; }
[data-slot="reasoning-summary-mark"] > i[data-on="true"] { opacity: 1; }
[data-slot="reasoning-summary-bar"] { display: flex; align-items: stretch; gap: 2px; height: 7px; width: 100%; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-bar"] { height: 8px; gap: 3px; }
[data-slot="reasoning-summary-seg"] { position: relative; min-width: 4px; border-radius: 2px; background: var(--rs-k); overflow: hidden; transition: opacity 180ms ease; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-seg"] { border-radius: 999px; }
[data-slot="reasoning-summary-seg"][data-dim="true"] { opacity: 0.25; }
[data-slot="reasoning-summary-rest"] { border-radius: 2px; background: var(--rs-track); min-width: 6px; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-rest"] { border-radius: 999px; }
[data-slot="reasoning-summary-kinds"] { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px 12px; margin: 0; border: 0; padding: 0; }
[data-slot="reasoning-summary-kind"] { display: flex; align-items: center; gap: 8px; min-width: 0; height: 28px; padding: 0 6px; margin: 0 -6px; border: 0; border-radius: 6px; background: transparent; color: inherit; cursor: pointer; text-align: left; transition: opacity 160ms ease, background-color 140ms ease; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-kind"] { border-radius: 10px; }
[data-slot="reasoning-summary-kind"]:hover, [data-slot="reasoning-summary-kind"][aria-pressed="true"] { background: var(--rs-subtle); }
[data-slot="reasoning-summary-kind"][data-dim="true"] { opacity: 0.45; }
[data-slot="reasoning-summary-kind-icon"] { display: grid; place-items: center; flex: none; width: 20px; height: 20px; border-radius: 5px; background: color-mix(in srgb, var(--rs-k) 12%, transparent); color: var(--rs-k); }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-kind-icon"] { border-radius: 999px; }
[data-slot="reasoning-summary-models"] { display: grid; gap: 2px; }
[data-slot="reasoning-summary-model"] { display: flex; align-items: center; gap: 8px; width: calc(100% + 12px); margin: 0 -6px; min-width: 0; height: 32px; padding: 0 6px; border: 0; border-radius: 6px; background: transparent; color: inherit; cursor: pointer; text-align: left; transition: opacity 160ms ease, background-color 140ms ease; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-model"] { border-radius: 10px; }
[data-slot="reasoning-summary-model"]:hover, [data-slot="reasoning-summary-model"][aria-expanded="true"] { background: var(--rs-subtle); }
[data-slot="reasoning-summary-model"][data-dim="true"] { opacity: 0.4; }
[data-slot="reasoning-summary-badge-icon"] { display: grid; place-items: center; flex: none; width: 22px; height: 22px; border-radius: 6px; background: var(--rs-tag); box-shadow: inset 0 0 0 0.5px var(--rs-line); font-size: 11px; font-weight: 600; color: var(--rs-ink); overflow: hidden; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-badge-icon"] { border-radius: 8px; }
[data-slot="reasoning-summary-effort"] { display: inline-flex; flex: none; align-items: flex-end; gap: 1.5px; height: 10px; }
[data-slot="reasoning-summary-effort"] > i { width: 2.5px; border-radius: 1px; background: color-mix(in srgb, var(--rs-strong) 14%, transparent); }
[data-slot="reasoning-summary-effort"] > i[data-on="true"] { background: var(--rs-k); }
[data-slot="reasoning-summary-more"] { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 320ms var(--rs-ease); }
[data-slot="reasoning-summary-more"][data-open="true"] { grid-template-rows: 1fr; }
[data-slot="reasoning-summary-more"] > div { overflow: hidden; }
[data-slot="reasoning-summary-md"] { display: grid; gap: 6px; padding: 6px 4px 10px 30px; font-size: 12px; line-height: 17px; }
[data-slot="reasoning-summary-md-bar"] { display: flex; gap: 2px; height: 4px; width: 100%; }
[data-slot="reasoning-summary-md-bar"] > i { border-radius: 2px; background: var(--rs-k); }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-md-bar"] > i { border-radius: 999px; }
[data-slot="reasoning-summary-stack"] { display: inline-flex; align-items: center; }
[data-slot="reasoning-summary-stack"] > * + * { margin-left: -4px; }
[data-slot="reasoning-summary-foot-btn"] { display: inline-flex; align-items: center; gap: 8px; height: 30px; padding: 0 8px; margin: 0 -6px; border: 0; border-radius: 6px; background: transparent; font-size: 12.5px; color: var(--rs-text); cursor: pointer; transition: background-color 140ms ease, color 140ms ease; }
[data-slot="reasoning-summary"][data-surface="classic"] [data-slot="reasoning-summary-foot-btn"] { border-radius: 999px; }
[data-slot="reasoning-summary-foot-btn"]:hover, [data-slot="reasoning-summary-foot-btn"][aria-expanded="true"] { background: var(--rs-subtle); color: var(--rs-ink); }
[data-slot="reasoning-summary-seg-ctrl"] { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 2px; margin: 0; border: 0; padding: 2px; border-radius: 7px; background: var(--rs-subtle); box-shadow: inset 0 0 0 0.5px var(--rs-line); }
[data-slot="reasoning-summary-seg-ctrl"] > button { height: 20px; padding: 0 7px; border: 0; border-radius: 5px; background: transparent; font-size: 11px; font-weight: 500; color: var(--rs-muted); cursor: pointer; }
[data-slot="reasoning-summary-seg-ctrl"] > button[aria-pressed="true"] { background: var(--rs-card); color: var(--rs-ink); box-shadow: var(--rs-shadow); }
@container matt-rs (max-width: 340px) {
  [data-slot="reasoning-summary-role"] { display: none; }
}
@media (pointer: coarse) {
  [data-slot="reasoning-summary-kind"], [data-slot="reasoning-summary-foot-btn"] { min-height: 36px; }
  [data-slot="reasoning-summary-model"] { min-height: 40px; }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-rs-pixel { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
  @keyframes matt-rs-shine { from { background-position: 200% 0; } to { background-position: -200% 0; } }
  @keyframes matt-rs-sweep { from { transform: translateX(-48px); } to { transform: translateX(260px); } }
  @keyframes matt-rs-glow { from { opacity: 0.35; } to { opacity: 0.9; } }
  [data-slot="reasoning-summary-mark"][data-busy="true"] > i[data-on="true"] { animation: matt-rs-pixel 1.2s ease-in-out infinite; }
  [data-slot="reasoning-summary-live"] {
    background: linear-gradient(90deg, var(--rs-muted) 25%, var(--rs-strong) 50%, var(--rs-muted) 75%);
    background-size: 200% 100%; background-clip: text; -webkit-background-clip: text; color: transparent;
    animation: matt-rs-shine 2s linear infinite;
  }
  [data-slot="reasoning-summary-seg"][data-running="true"]::before {
    content: ""; position: absolute; inset: 0; width: 48px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent);
    animation: matt-rs-sweep 2.4s linear infinite;
  }
  [data-slot="reasoning-summary-seg"][data-running="true"]::after {
    content: ""; position: absolute; top: 0; right: 0; bottom: 0; width: 12px;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.6));
    animation: matt-rs-glow 1.6s ease-in-out infinite alternate;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="reasoning-summary"] *, [data-slot="reasoning-summary"] *::before, [data-slot="reasoning-summary"] *::after { animation: none !important; transition: none !important; }
  [data-slot="reasoning-summary-live"] { background: none; color: var(--rs-ink); }
}`;

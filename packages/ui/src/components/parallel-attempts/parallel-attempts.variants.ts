export const parallelAttemptsStyles = `
[data-slot="parallel-attempts"] {
  --pa-panel: var(--ui-card, #ffffff); --pa-card: var(--ui-card, #ffffff); --pa-tray: transparent;
  --pa-strong: var(--ui-foreground, #000000); --pa-ink: rgba(0,0,0,0.88); --pa-text: rgba(0,0,0,0.61);
  --pa-muted: rgba(0,0,0,0.45); --pa-faint: rgba(0,0,0,0.27); --pa-line: rgba(0,0,0,0.06);
  --pa-fill: rgba(0,0,0,0.06); --pa-track: rgba(0,0,0,0.035); --pa-accent: rgba(0,96,226,0.78);
  --pa-focus: rgba(0,96,226,0.7); --pa-running-bg: rgba(0,96,226,0.12); --pa-running-edge: rgba(0,96,226,0.34);
  --pa-running-ink: #0070d6; --pa-done-bg: rgba(95,200,138,0.14); --pa-done-edge: rgba(95,200,138,0.32);
  --pa-done-ink: #007d2e; --pa-failed-bg: rgba(245,43,0,0.12); --pa-failed-edge: rgba(240,68,56,0.36);
  --pa-failed-ink: #c4320a; --pa-best-bg: rgba(95,200,138,0.24); --pa-best-edge: rgba(95,200,138,0.48);
  --pa-shine: rgba(255,255,255,0.85); --pa-wash: rgba(95,200,138,0.05);
  --pa-shadow: 0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 1px -1px rgba(0,0,0,0.1), 0 1px 2px 0 rgba(0,0,0,0.05);
  --pa-ease: cubic-bezier(0.32, 0.72, 0.24, 1);
  position: relative; width: 100%; min-width: 0; container: matt-pa / inline-size;
  font-size: 13px; line-height: 20px; color: var(--pa-text); text-align: left; font-variant-numeric: tabular-nums;
}
[data-slot="parallel-attempts"][data-surface="classic"] {
  --pa-tray: #f0f0f0; --pa-ink: #171717; --pa-text: #6b6b6b; --pa-muted: #71717a; --pa-faint: #c2c2c2;
  --pa-line: #ececec; --pa-fill: rgba(0,0,0,0.05); --pa-track: #f2f2f2; --pa-accent: #0190fe;
  --pa-running-bg: #e3f3ff; --pa-running-edge: #a9d9ff; --pa-running-ink: #0190fe;
  --pa-done-bg: #ddf2e6; --pa-done-edge: #9fd9b7; --pa-done-ink: #1e8a4f;
  --pa-failed-bg: #fde3df; --pa-failed-edge: #ff8a7a; --pa-failed-ink: #c4320a;
  --pa-best-bg: #c5ead4; --pa-best-edge: #5fc88a; --pa-shine: rgba(255,255,255,0.9); --pa-wash: #f3fbf6;
  --pa-shadow: 0 0 0 1px #ececec, 0 1px 2px rgba(0,0,0,0.04); --pa-ease: cubic-bezier(0.22, 1, 0.36, 1);
  padding: 4px; border-radius: 20px; background: var(--pa-tray); font-size: 14px; letter-spacing: -0.006em;
}
.dark [data-slot="parallel-attempts"], [data-theme="dark"] [data-slot="parallel-attempts"] {
  --pa-panel: #1c1c1f; --pa-card: #232326; --pa-strong: #ffffff; --pa-ink: rgba(255,255,255,0.9);
  --pa-text: rgba(255,255,255,0.62); --pa-muted: rgba(255,255,255,0.48); --pa-faint: rgba(255,255,255,0.28);
  --pa-line: rgba(255,255,255,0.08); --pa-fill: rgba(255,255,255,0.08); --pa-track: rgba(255,255,255,0.06);
  --pa-accent: #4fb0fe; --pa-focus: rgba(77,141,255,0.8);
  --pa-running-bg: rgba(79,176,254,0.24); --pa-running-edge: rgba(79,176,254,0.5); --pa-running-ink: #8bcbfe;
  --pa-done-bg: rgba(125,207,159,0.2); --pa-done-edge: rgba(125,207,159,0.42); --pa-done-ink: #5fc88a;
  --pa-failed-bg: rgba(255,107,95,0.22); --pa-failed-edge: rgba(255,107,95,0.48); --pa-failed-ink: #ff8a7a;
  --pa-best-bg: rgba(125,207,159,0.32); --pa-best-edge: rgba(125,207,159,0.6);
  --pa-shine: rgba(255,255,255,0.3); --pa-wash: rgba(125,207,159,0.07);
  --pa-shadow: 0 0 0 0.5px rgba(255,255,255,0.1), 0 1px 2px 0 rgba(0,0,0,0.4);
}
.dark [data-slot="parallel-attempts"][data-surface="classic"],
[data-theme="dark"] [data-slot="parallel-attempts"][data-surface="classic"] {
  --pa-tray: #1a1a1c; --pa-panel: #232326; --pa-card: #2a2a2e; --pa-strong: #f5f5f5; --pa-ink: #f0f0f0;
  --pa-text: #a1a1a1; --pa-muted: #8a8a8a; --pa-faint: #5c5c5c; --pa-line: #2e2e31;
  --pa-fill: rgba(255,255,255,0.06); --pa-track: #2b2b2f;
  --pa-running-bg: #1d364d; --pa-running-edge: #0190fe; --pa-done-bg: #153222; --pa-done-edge: #1e8a4f;
  --pa-failed-bg: #3d1e16; --pa-failed-edge: #c4320a; --pa-best-bg: #1d4a31; --pa-best-edge: #3f9a68;
  --pa-wash: #173022; --pa-shadow: 0 0 0 1px #2e2e31, 0 1px 2px rgba(0,0,0,0.4);
}
[data-slot="parallel-attempts-bar"] { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; min-width: 0; margin-bottom: 16px; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-bar"] { margin-bottom: 0; padding: 8px 12px 12px; }
[data-slot="parallel-attempts-mark"] { display: grid; flex: none; place-items: center; width: 16px; color: var(--pa-accent); }
[data-slot="parallel-attempts-title"] { flex: 0 1 auto; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-weight: 500; color: var(--pa-strong); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-title"] { font-weight: 600; }
[data-slot="parallel-attempts-task"] { min-width: 0; overflow: hidden; color: var(--pa-muted); white-space: nowrap; text-overflow: ellipsis; }
[data-slot="parallel-attempts-sum"] { display: flex; align-items: center; gap: 14px; margin-left: auto; font-size: 12px; line-height: 16px; color: var(--pa-muted); white-space: nowrap; }
[data-slot="parallel-attempts-sum"] b { font-weight: 500; color: var(--pa-ink); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-sum"] { font-size: 13px; line-height: 18px; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-sum"] b { font-weight: 600; }
[data-slot="parallel-attempts-panel"] { display: grid; gap: 8px; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-panel"] { gap: 4px; }
[data-slot="parallel-attempts-row"] {
  position: relative; display: grid; grid-template-columns: 28px minmax(0,1fr) minmax(120px,36%) minmax(96px,auto);
  align-items: center; column-gap: 14px; padding: 12px 16px 12px 12px; border-radius: 10px;
  background: var(--pa-panel); box-shadow: var(--pa-shadow);
  transition: opacity 320ms ease, background-color 500ms ease, box-shadow 300ms ease;
}
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-row"] {
  grid-template-columns: 32px minmax(0,1fr) minmax(120px,36%) minmax(100px,auto); padding: 14px 18px 14px 14px; border-radius: 16px;
}
[data-slot="parallel-attempts-row"][data-picked="true"] { background: linear-gradient(var(--pa-wash), var(--pa-wash)), var(--pa-panel); box-shadow: var(--pa-shadow), 0 0 0 0.5px var(--pa-done-edge); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-row"][data-picked="true"] { background: var(--pa-wash); box-shadow: 0 0 0 1px var(--pa-done-edge), 0 1px 2px rgba(0,0,0,0.04); }
[data-slot="parallel-attempts-row"][data-quiet="true"] { opacity: 0.5; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-row"][data-quiet="true"] { opacity: 0.55; }
[data-slot="parallel-attempts-row"][data-quiet="true"]:hover,
[data-slot="parallel-attempts-row"][data-quiet="true"]:focus-within { opacity: 1; }
[data-slot="parallel-attempts-row"][data-status="running"] { --k-bg: var(--pa-running-bg); --k-edge: var(--pa-running-edge); --k-ink: var(--pa-running-ink); }
[data-slot="parallel-attempts-row"][data-status="done"] { --k-bg: var(--pa-done-bg); --k-edge: var(--pa-done-edge); --k-ink: var(--pa-done-ink); }
[data-slot="parallel-attempts-row"][data-status="failed"] { --k-bg: var(--pa-failed-bg); --k-edge: var(--pa-failed-edge); --k-ink: var(--pa-failed-ink); }
[data-slot="parallel-attempts-row"][data-best="true"] { --k-bg: var(--pa-best-bg); --k-edge: var(--pa-best-edge); }
[data-slot="parallel-attempts-icon"] { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 7px; background: var(--pa-card); box-shadow: var(--pa-shadow); font-size: 12px; font-weight: 500; color: var(--pa-text); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-icon"] { width: 32px; height: 32px; border-radius: 9px; font-size: 13px; font-weight: 600; }
[data-slot="parallel-attempts-who"] { display: grid; min-width: 0; }
[data-slot="parallel-attempts-name"] { display: flex; align-items: baseline; gap: 6px; min-width: 0; font-weight: 500; line-height: 20px; color: var(--pa-ink); white-space: nowrap; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-name"] { font-weight: 600; }
[data-slot="parallel-attempts-approach"] { flex: 0 100 auto; min-width: 0; overflow: hidden; font-weight: 400; color: var(--pa-muted); text-overflow: ellipsis; }
[data-slot="parallel-attempts-approach"]::before { content: "·"; margin-right: 6px; color: var(--pa-faint); }
[data-slot="parallel-attempts-line"] { overflow: hidden; font-size: 12px; line-height: 18px; color: var(--pa-text); white-space: nowrap; text-overflow: ellipsis; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-line"] { font-size: 13px; line-height: 19px; }
[data-slot="parallel-attempts-row"][data-status="running"] [data-slot="parallel-attempts-line"] { color: var(--k-ink); }
[data-slot="parallel-attempts-row"][data-status="failed"] [data-slot="parallel-attempts-line"] { color: var(--pa-failed-ink); }
[data-slot="parallel-attempts-lane"] { position: relative; height: 8px; margin-left: 6px; border-radius: 4px; background: var(--pa-track); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-lane"] { height: 10px; border-radius: 5px; }
[data-slot="parallel-attempts-fill"] {
  position: absolute; inset: 0 auto 0 0; width: calc(var(--pa-p, 0) * 100%); border-radius: inherit;
  background: var(--k-bg); box-shadow: inset 0 0 0 0.5px var(--k-edge); overflow: hidden;
  transition: width 600ms var(--pa-ease), background-color 400ms ease, box-shadow 400ms ease;
}
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-fill"] { box-shadow: inset 0 0 0 1px var(--k-edge); }
[data-slot="parallel-attempts-end"] { display: grid; justify-items: end; min-width: 0; text-align: right; }
[data-slot="parallel-attempts-score"] { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 500; line-height: 20px; color: var(--pa-ink); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-score"] { font-size: 14px; font-weight: 600; }
[data-slot="parallel-attempts-best"] { height: 18px; padding: 0 6px; border-radius: 4px; background: var(--pa-done-bg); font-size: 11px; font-weight: 500; line-height: 18px; color: var(--pa-done-ink); }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-best"] { height: 20px; padding: 0 8px; border-radius: 999px; font-size: 12px; line-height: 20px; }
[data-slot="parallel-attempts-meta-slot"] { position: relative; display: grid; justify-items: end; height: 18px; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-meta-slot"] { height: 19px; }
[data-slot="parallel-attempts-meta"] { font-size: 12px; line-height: 18px; color: var(--pa-muted); white-space: nowrap; transition: opacity 160ms ease; }
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-meta"] { font-size: 13px; line-height: 19px; }
[data-slot="parallel-attempts-use"] {
  position: absolute; top: -3px; right: -6px; display: inline-flex; align-items: center; gap: 4px;
  height: 24px; padding: 0 6px; border: 0; border-radius: 6px; background: transparent;
  font-size: 12px; font-weight: 500; color: var(--pa-text); white-space: nowrap; cursor: pointer; opacity: 0;
  transition: opacity 160ms ease, background-color 160ms ease, color 160ms ease;
}
[data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-use"] { top: -4px; right: -8px; height: 26px; padding: 0 9px; border-radius: 999px; font-size: 13px; }
[data-slot="parallel-attempts-use"]:focus-visible { outline: 2px solid var(--pa-focus); outline-offset: 2px; }
[data-slot="parallel-attempts-row"]:hover [data-slot="parallel-attempts-meta"][data-hide="true"],
[data-slot="parallel-attempts-row"]:focus-within [data-slot="parallel-attempts-meta"][data-hide="true"],
[data-slot="parallel-attempts-row"][data-picked="true"] [data-slot="parallel-attempts-meta"][data-hide="true"] { opacity: 0; }
[data-slot="parallel-attempts-row"]:hover [data-slot="parallel-attempts-use"],
[data-slot="parallel-attempts-use"]:focus-visible,
[data-slot="parallel-attempts-use"][data-on="true"] { opacity: 1; }
[data-slot="parallel-attempts-use"]:hover { background: var(--pa-fill); color: var(--pa-ink); }
[data-slot="parallel-attempts-use"][data-on="true"] { color: var(--pa-done-ink); cursor: default; }
[data-slot="parallel-attempts-use"][data-on="true"]:hover { background: transparent; }
@container matt-pa (max-width: 560px) {
  [data-slot="parallel-attempts-sum"] { flex-basis: 100%; justify-content: space-between; margin-left: 0; }
  [data-slot="parallel-attempts-row"] { grid-template-columns: 28px minmax(0,1fr) minmax(84px,auto); grid-template-areas: "icon who end" "lane lane lane"; row-gap: 12px; column-gap: 12px; padding: 12px 14px 14px 12px; }
  [data-slot="parallel-attempts"][data-surface="classic"] [data-slot="parallel-attempts-row"] { grid-template-columns: 32px minmax(0,1fr) minmax(88px,auto); padding: 14px 16px 16px 14px; }
  [data-slot="parallel-attempts-icon"] { grid-area: icon; }
  [data-slot="parallel-attempts-who"] { grid-area: who; }
  [data-slot="parallel-attempts-end"] { grid-area: end; }
  [data-slot="parallel-attempts-lane"] { grid-area: lane; margin-left: 0; }
  [data-slot="parallel-attempts-approach"] { display: none; }
  [data-slot="parallel-attempts-line"] { display: -webkit-box; min-height: 36px; white-space: normal; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
}
@media (hover: none) {
  [data-slot="parallel-attempts-use"] { opacity: 1; }
  [data-slot="parallel-attempts-meta"][data-hide="true"] { opacity: 0; }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-pa-in { from { opacity: 0; transform: translateY(4px); } }
  @keyframes matt-pa-fade { from { opacity: 0; } }
  @keyframes matt-pa-pop { 0% { opacity: 0; transform: scale(0.8); } 60% { opacity: 1; transform: scale(1.06); } 100% { transform: scale(1); } }
  @keyframes matt-pa-sweep { from { transform: translateX(-60px); } to { transform: translateX(900px); } }
  @keyframes matt-pa-glow { from { opacity: 0.45; } to { opacity: 1; } }
  [data-slot="parallel-attempts-row"] { animation: matt-pa-in 420ms var(--pa-ease) calc(min(var(--pa-i, 0), 12) * 70ms) backwards; }
  [data-slot="parallel-attempts-line"], [data-slot="parallel-attempts-score"] { animation: matt-pa-fade 320ms ease both; }
  [data-slot="parallel-attempts-best"] { animation: matt-pa-pop 420ms var(--pa-ease) both; }
  [data-slot="parallel-attempts-row"][data-status="running"] [data-slot="parallel-attempts-fill"]::before {
    content: ""; position: absolute; inset: 0 auto 0 0; width: 60px;
    background: linear-gradient(90deg, transparent, var(--pa-shine), transparent); opacity: 0.8; animation: matt-pa-sweep 1500ms linear infinite;
  }
  [data-slot="parallel-attempts-row"][data-status="running"] [data-slot="parallel-attempts-fill"]::after {
    content: ""; position: absolute; top: 0; right: 0; bottom: 0; width: 24px;
    background: linear-gradient(90deg, transparent, var(--k-edge)); animation: matt-pa-glow 1100ms ease-in-out infinite alternate;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="parallel-attempts"] *, [data-slot="parallel-attempts"] *::before, [data-slot="parallel-attempts"] *::after { animation: none !important; transition: none !important; }
}`;

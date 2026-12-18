export const repoMapStyles = `
[data-slot="repo-map"] {
  --rpm-bg: var(--ui-card, #ffffff); --rpm-panel: #f7f7f8; --rpm-tile: #f1f1f3;
  --rpm-tile-hover: #eaecef; --rpm-strong: rgba(0,0,0,0.88); --rpm-ink: rgba(0,0,0,0.84);
  --rpm-muted: rgba(0,0,0,0.46); --rpm-faint: rgba(0,0,0,0.32); --rpm-line: rgba(0,0,0,0.07);
  --rpm-hair: rgba(0,0,0,0.12); --rpm-subtle: rgba(0,0,0,0.04); --rpm-add: #1e8a4f;
  --rpm-del: #d92d20; --rpm-conflict: #f28a2e; --rpm-conflict-ink: #b25e00;
  --rpm-conflict-bg: rgba(242,138,46,0.14); --rpm-focus: rgba(0,96,226,0.75);
  --rpm-tip: rgba(18,18,20,0.95); --rpm-tip-text: #ffffff;
  --rpm-shadow: 0 0 0 0.5px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.04);
  --rpm-shadow-pop: 0 0 0 0.5px rgba(0,0,0,0.1), 0 8px 24px -6px rgba(0,0,0,0.18);
  --rpm-height: 360px; --rpm-ease: cubic-bezier(0.22, 1, 0.36, 1);
  width: 100%; min-width: 0; background: transparent;
  font-size: 13px; line-height: 18px; color: var(--rpm-ink); font-variant-numeric: tabular-nums;
  container: matt-rpm / inline-size; text-align: left;
}
[data-slot="repo-map"][data-surface="classic"] {
  --rpm-panel: #f4f4f6; --rpm-tile: #ffffff; --rpm-tile-hover: #f7f8fa;
  border-radius: 20px; padding: 14px; background: var(--rpm-bg);
  box-shadow: 0 0 0 1px #ececec, 0 2px 8px rgba(0,0,0,0.05);
}
.dark [data-slot="repo-map"], [data-theme="dark"] [data-slot="repo-map"] {
  --rpm-bg: #18181b; --rpm-panel: #141416; --rpm-tile: #222226; --rpm-tile-hover: #2a2a30;
  --rpm-strong: rgba(255,255,255,0.92); --rpm-ink: rgba(255,255,255,0.88);
  --rpm-muted: rgba(255,255,255,0.48); --rpm-faint: rgba(255,255,255,0.32);
  --rpm-line: rgba(255,255,255,0.09); --rpm-hair: rgba(255,255,255,0.16);
  --rpm-subtle: rgba(255,255,255,0.06); --rpm-add: #5fc88a; --rpm-del: #ff6b5f;
  --rpm-conflict: #f59e0b; --rpm-conflict-ink: #ffb35c; --rpm-conflict-bg: rgba(245,158,11,0.18);
  --rpm-focus: rgba(77,141,255,0.85); --rpm-tip: rgba(244,244,246,0.96); --rpm-tip-text: #161618;
  --rpm-shadow: 0 0 0 0.5px rgba(255,255,255,0.1), 0 1px 2px rgba(0,0,0,0.4);
}
[data-slot="repo-map"][data-surface="classic"]:is(.dark *, [data-theme="dark"] *) {
  --rpm-tile: #222226; box-shadow: 0 0 0 1px rgba(255,255,255,0.09), 0 4px 16px rgba(0,0,0,0.45);
}
[data-slot="repo-map"] button:focus-visible { outline: 2px solid var(--rpm-focus); outline-offset: -2px; }
[data-slot="repo-map-bar"] { display: grid; gap: 8px; padding-bottom: 10px; }
[data-slot="repo-map-top"] { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
[data-slot="repo-map-branch"] { display: inline-flex; align-items: center; gap: 4px; height: 22px; padding: 0 7px; border-radius: 6px; background: var(--rpm-subtle); font-size: 11.5px; color: var(--rpm-muted); }
[data-slot="repo-map"][data-surface="classic"] [data-slot="repo-map-branch"] { border-radius: 999px; padding: 0 9px; }
[data-slot="repo-map-conflict-pill"] { display: inline-flex; align-items: center; gap: 4px; height: 22px; padding: 0 8px; border-radius: 6px; background: var(--rpm-conflict-bg); font-size: 11.5px; font-weight: 500; color: var(--rpm-conflict-ink); }
[data-slot="repo-map"][data-surface="classic"] [data-slot="repo-map-conflict-pill"] { border-radius: 999px; }
[data-slot="repo-map-agents"] { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin: 0; border: 0; padding: 0; }
[data-slot="repo-map-agent"] { display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 8px; border: 0; border-radius: 7px; background: var(--rpm-bg); box-shadow: var(--rpm-shadow); font-size: 12px; font-weight: 500; color: var(--rpm-ink); cursor: pointer; transition: opacity 150ms ease, box-shadow 150ms ease, background-color 150ms ease; }
[data-slot="repo-map"][data-surface="classic"] [data-slot="repo-map-agent"] { border-radius: 999px; padding: 0 10px; }
[data-slot="repo-map-agent"][aria-pressed="true"] { box-shadow: inset 0 0 0 1.5px var(--rpm-c); background: color-mix(in srgb, var(--rpm-c) 8%, var(--rpm-bg)); }
[data-slot="repo-map-agent"][data-dim="true"] { opacity: 0.42; }
[data-slot="repo-map-agent-count"] { display: inline-flex; align-items: center; justify-content: center; min-width: 16px; height: 16px; padding: 0 4px; border-radius: 4px; background: var(--rpm-subtle); font-size: 11px; color: var(--rpm-muted); }
[data-slot="repo-map-ext"] { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding-bottom: 10px; min-width: 0; }
[data-slot="repo-map-seg"] { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 2px; min-width: 0; max-width: 100%; margin: 0; border: 0; padding: 2px; border-radius: 8px; background: var(--rpm-subtle); box-shadow: inset 0 0 0 0.5px var(--rpm-line); }
[data-slot="repo-map-seg"] > button { height: 22px; padding: 0 8px; border: 0; border-radius: 6px; background: transparent; font-size: 11.5px; font-weight: 500; color: var(--rpm-muted); cursor: pointer; white-space: nowrap; }
[data-slot="repo-map-seg"] > button[aria-pressed="true"] { background: var(--rpm-bg); color: var(--rpm-ink); box-shadow: var(--rpm-shadow); }
[data-slot="repo-map-search"] { display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 8px; border-radius: 7px; background: var(--rpm-bg); box-shadow: var(--rpm-shadow); color: var(--rpm-muted); }
[data-slot="repo-map-search"] input { width: 132px; border: 0; background: transparent; font: inherit; font-size: 12px; color: var(--rpm-ink); outline: none; }
[data-slot="repo-map-stage"] { position: relative; width: 100%; height: var(--rpm-height); border-radius: 10px; background: var(--rpm-bg); box-shadow: var(--rpm-shadow); overflow: visible; }
[data-slot="repo-map-canvas"] { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; }
[data-slot="repo-map"][data-surface="classic"] [data-slot="repo-map-stage"] { border-radius: 14px; background: var(--rpm-panel); box-shadow: inset 0 0 0 0.5px var(--rpm-line); }
[data-slot="repo-map-folder"] { position: absolute; left: var(--x); top: var(--y); width: var(--w); height: var(--h); box-sizing: border-box; border-right: 0.5px solid var(--rpm-line); border-bottom: 0.5px solid var(--rpm-line); }
[data-slot="repo-map-folder-head"] { position: absolute; top: 3px; left: 6px; right: 6px; display: flex; align-items: center; gap: 4px; font-size: 11px; line-height: 15px; color: var(--rpm-faint); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
[data-slot="repo-map-folder-btn"] { border: 0; background: transparent; padding: 0; font: inherit; color: var(--rpm-muted); cursor: pointer; text-align: left; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
[data-slot="repo-map-folder-btn"]:hover { color: var(--rpm-strong); text-decoration: underline; }
[data-slot="repo-map-tile"] {
  position: absolute; left: calc(var(--x) + 2px); top: calc(var(--y) + 2px);
  width: max(4px, calc(var(--w) - 4px)); height: max(4px, calc(var(--h) - 4px));
  display: flex; flex-direction: column; align-items: flex-start; justify-content: flex-start;
  overflow: hidden; padding: 5px 6px; border: 0; border-radius: 7px; background: var(--rpm-tile);
  box-shadow: inset 0 0 0 0.5px var(--rpm-line); text-align: left; cursor: pointer;
  transition: opacity 180ms ease, background-color 200ms ease, box-shadow 200ms ease;
}
[data-slot="repo-map-tile"]:hover { background: var(--rpm-tile-hover); }
[data-slot="repo-map-tile"][data-dim="true"] { opacity: 0.24; }
[data-slot="repo-map-tile"][data-selected="true"] { box-shadow: inset 0 0 0 1.5px var(--rpm-focus); z-index: 2; }
[data-slot="repo-map-tile"][data-state="changed"] { background: color-mix(in srgb, var(--rpm-c) 8%, var(--rpm-tile)); box-shadow: inset 0 0 0 0.75px color-mix(in srgb, var(--rpm-c) 34%, transparent); }
[data-slot="repo-map-tile"][data-state="edit"] { box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--rpm-c) 56%, transparent); }
[data-slot="repo-map-tile"][data-state="read"] { box-shadow: inset 0 0 0 1px transparent; outline: 1px dashed color-mix(in srgb, var(--rpm-c) 72%, transparent); outline-offset: -1px; }
[data-slot="repo-map-tile"][data-state="conflict"] { background: var(--rpm-conflict-bg); box-shadow: inset 0 0 0 1.25px var(--rpm-conflict); }
[data-slot="repo-map-fill"] { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(0deg, color-mix(in srgb, var(--rpm-c) 24%, transparent), color-mix(in srgb, var(--rpm-c) 3%, transparent) 68%, transparent); transform-origin: bottom; }
[data-slot="repo-map-sheen"] { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(110deg, transparent 25%, color-mix(in srgb, var(--rpm-bg) 52%, transparent) 50%, transparent 75%); background-size: 220% 100%; }
[data-slot="repo-map-pins"] { position: absolute; left: 5px; bottom: 5px; display: flex; align-items: center; gap: 3px; z-index: 2; pointer-events: none; }
[data-slot="repo-map-pin"] { display: grid; place-items: center; width: 18px; height: 18px; border-radius: 5px; background: var(--rpm-bg); box-shadow: 0 0 0 0.5px color-mix(in srgb, var(--rpm-c) 35%, transparent), 0 1px 2px rgba(0,0,0,0.08); }
[data-slot="repo-map"][data-surface="classic"] [data-slot="repo-map-pin"] { border-radius: 999px; }
[data-slot="repo-map-mark"] { display: grid; flex: none; grid-template-columns: repeat(3, 3px); grid-auto-rows: 3px; gap: 1.5px; width: 12px; height: 12px; place-content: center; }
[data-slot="repo-map-mark"] > i { border-radius: 0.75px; background: var(--rpm-c); opacity: 0; }
[data-slot="repo-map-mark"] > i[data-on="true"] { opacity: 1; }
[data-slot="repo-map-tip"] { position: absolute; z-index: 20; min-width: 196px; max-width: 280px; padding: 8px 10px; border-radius: 8px; background: var(--rpm-tip); color: var(--rpm-tip-text); font-size: 11.5px; line-height: 16px; box-shadow: var(--rpm-shadow-pop); pointer-events: none; }
[data-slot="repo-map-inspector"] { margin-top: 10px; display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; padding: 9px 12px; border-radius: 9px; background: var(--rpm-bg); box-shadow: var(--rpm-shadow); font-size: 12px; }
[data-slot="repo-map"][data-surface="classic"] [data-slot="repo-map-inspector"] { background: var(--rpm-panel); box-shadow: inset 0 0 0 0.5px var(--rpm-line); }
@container matt-rpm (max-width: 560px) {
  [data-slot="repo-map"] { --rpm-height: 400px; }
  [data-slot="repo-map-search"] input { width: 104px; }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-rpm-sheen { from { background-position: 180% 0; } to { background-position: -80% 0; } }
  @keyframes matt-rpm-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
  @keyframes matt-rpm-conflict { 0%, 100% { box-shadow: inset 0 0 0 1.25px var(--rpm-conflict); } 50% { box-shadow: inset 0 0 0 2px var(--rpm-conflict), 0 0 0 2px var(--rpm-conflict-bg); } }
  @keyframes matt-rpm-fill { from { transform: scaleY(0.15); opacity: 0.4; } to { transform: scaleY(1); opacity: 1; } }
  [data-slot="repo-map-fill"] { animation: matt-rpm-fill 320ms var(--rpm-ease) both; }
  [data-slot="repo-map-sheen"] { animation: matt-rpm-sheen 1600ms linear infinite; }
  [data-slot="repo-map-mark"][data-busy="true"] > i[data-on="true"] { animation: matt-rpm-twinkle 960ms ease-in-out infinite; }
  [data-slot="repo-map-tile"][data-state="conflict"] { animation: matt-rpm-conflict 1100ms ease-in-out infinite; }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="repo-map"] *, [data-slot="repo-map"] *::before, [data-slot="repo-map"] *::after { animation: none !important; transition: none !important; }
}`;

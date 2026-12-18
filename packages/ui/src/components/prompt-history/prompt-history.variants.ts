export const promptHistoryStyles = `
[data-slot="prompt-history"] {
  --ph-card: var(--ui-card, #ffffff); --ph-tray: transparent; --ph-strong: var(--ui-foreground, #000000);
  --ph-ink: rgba(0,0,0,0.88); --ph-text: rgba(0,0,0,0.61); --ph-muted: rgba(0,0,0,0.45);
  --ph-faint: rgba(0,0,0,0.28); --ph-edge: rgba(0,0,0,0.12); --ph-fill: rgba(0,0,0,0.045);
  --ph-chip: rgba(0,0,0,0.05); --ph-link: #83c7fe; --ph-rail: rgba(0,0,0,0.12);
  --ph-dot: #83c7fe; --ph-head: #0070d6; --ph-agent: rgba(0,96,226,0.78);
  --ph-tag: color-mix(in srgb, var(--ph-card), var(--ph-strong) 4%);
  --ph-failed-bg: rgba(240,68,56,0.09); --ph-failed-ink: #c4320a;
  --ph-ok-bg: rgba(31,168,85,0.12); --ph-ok-ink: #1a7f45;
  --ph-focus: rgba(0,96,226,0.7); --ph-dim: 0.5;
  --ph-shadow: 0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 1px -1px rgba(0,0,0,0.1), 0 1px 2px 0 rgba(0,0,0,0.05);
  --ph-row: 30px; --ph-max: 440px; --ph-ease: cubic-bezier(0.32, 0.72, 0.24, 1);
  position: relative; width: 100%; border-radius: 12px; background: var(--ph-card);
  box-shadow: var(--ph-shadow); container: matt-ph / inline-size;
  font-size: 13px; line-height: 20px; color: var(--ph-text); text-align: left; font-variant-numeric: tabular-nums;
}
[data-slot="prompt-history"][data-surface="classic"] {
  --ph-tray: #f0f0f0; --ph-strong: #171717; --ph-ink: #171717; --ph-text: #6b6b6b; --ph-muted: #71717a;
  --ph-faint: #a1a1aa; --ph-edge: #e4e4e4; --ph-fill: #f3f3f3; --ph-chip: #f2f2f2; --ph-tag: #f5f5f5;
  --ph-rail: #d6d6d6; --ph-lift: 0 0 0 1px #ececec, 0 1px 2px rgba(0,0,0,0.04); --ph-row: 32px; --ph-max: 456px;
  padding: 4px; border-radius: 16px; background: var(--ph-tray); box-shadow: none; font-size: 14px; letter-spacing: -0.006em;
}
.dark [data-slot="prompt-history"], [data-theme="dark"] [data-slot="prompt-history"] {
  --ph-card: #1c1c1f; --ph-strong: #ffffff; --ph-ink: rgba(255,255,255,0.9); --ph-text: rgba(255,255,255,0.62);
  --ph-muted: rgba(255,255,255,0.48); --ph-faint: rgba(255,255,255,0.3); --ph-edge: rgba(255,255,255,0.12);
  --ph-fill: rgba(255,255,255,0.06); --ph-chip: rgba(255,255,255,0.07); --ph-link: #0190fe;
  --ph-rail: rgba(255,255,255,0.16); --ph-dot: #0190fe; --ph-head: #4fb0fe; --ph-agent: rgba(77,141,255,0.85);
  --ph-tag: color-mix(in srgb, var(--ph-card), var(--ph-strong) 6%); --ph-failed-bg: rgba(255,107,95,0.14);
  --ph-failed-ink: #ff8a7a; --ph-ok-bg: rgba(95,200,138,0.16); --ph-ok-ink: #6fd49a;
  --ph-focus: rgba(77,141,255,0.8); --ph-shadow: 0 0 0 0.5px rgba(255,255,255,0.1), 0 1px 2px 0 rgba(0,0,0,0.4);
}
.dark [data-slot="prompt-history"][data-surface="classic"],
[data-theme="dark"] [data-slot="prompt-history"][data-surface="classic"] {
  --ph-card: #232326; --ph-tray: #19191c; --ph-strong: #ededed; --ph-ink: #ededed; --ph-text: #a1a1a6;
  --ph-muted: #8a8a92; --ph-faint: #5c5c63; --ph-edge: #3a3a3f; --ph-fill: #2c2c30; --ph-chip: #2e2e32;
  --ph-tag: #2c2c30; --ph-rail: #45454b; --ph-lift: 0 0 0 1px #2a2a2e, 0 1px 2px rgba(0,0,0,0.3);
}
[data-slot="prompt-history-head"] { display: flex; align-items: center; gap: 8px; min-width: 0; padding: 12px 16px 6px 14px; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-head"] { padding: 8px 10px 10px; }
[data-slot="prompt-history-mark"] { display: grid; flex: none; place-items: center; width: 16px; color: var(--ph-muted); }
[data-slot="prompt-history-title"] { flex: 0 0 auto; min-width: 0; overflow: hidden; font-weight: 500; color: var(--ph-strong); white-space: nowrap; text-overflow: ellipsis; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-title"] { font-weight: 600; }
[data-slot="prompt-history-chat"] { flex: 1 1 0; min-width: 0; overflow: hidden; color: var(--ph-muted); white-space: nowrap; text-overflow: ellipsis; }
[data-slot="prompt-history-sum"] { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; margin-left: auto; font-size: 12px; line-height: 16px; color: var(--ph-muted); white-space: nowrap; }
[data-slot="prompt-history-toolbar"] { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; padding: 4px 14px 8px; border-bottom: 0.5px solid var(--ph-rail); }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-toolbar"] { padding: 0 10px 8px; border-bottom: 0; }
[data-slot="prompt-history-filter-btn"] { height: 22px; padding: 0 8px; border: 0; border-radius: 6px; background: transparent; font-size: 11.5px; font-weight: 500; color: var(--ph-muted); cursor: pointer; transition: background-color 150ms ease, color 150ms ease; }
[data-slot="prompt-history-filter-btn"][data-active="true"] { background: var(--ph-chip); color: var(--ph-strong); }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-filter-btn"] { border-radius: 999px; }
[data-slot="prompt-history-search"] { display: flex; align-items: center; gap: 5px; margin-left: auto; height: 24px; padding: 0 8px; border-radius: 6px; background: var(--ph-fill); min-width: 132px; max-width: 190px; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-search"] { border-radius: 999px; background: var(--ph-card); box-shadow: inset 0 0 0 1px var(--ph-edge); }
[data-slot="prompt-history-list"] {
  position: relative; height: calc(var(--ph-rows, 1) * var(--ph-row) + 10px); max-height: var(--ph-max);
  transition: height 240ms var(--ph-ease); margin: 0; padding: 0 0 10px; overflow: hidden;
  overscroll-behavior: contain; list-style: none; scrollbar-width: thin; isolation: isolate;
}
[data-slot="prompt-history-list"][data-scrolls="true"] { overflow-y: auto; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-list"] { height: calc(var(--ph-rows, 1) * var(--ph-row) + 8px); padding: 4px 0; border-radius: 12px; background: var(--ph-card); box-shadow: var(--ph-lift); }
[data-slot="prompt-history-rail"] { position: absolute; top: 0; left: 0; overflow: visible; pointer-events: none; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-rail"] { top: 4px; }
[data-slot="prompt-history-line"] { fill: none; stroke: var(--ph-rail); stroke-width: 1.5; stroke-linecap: round; stroke-dasharray: 1; stroke-dashoffset: 0; transition: stroke 240ms ease; }
[data-slot="prompt-history-line"][data-live="true"] { stroke: var(--ph-link); }
[data-slot="prompt-history-dot"] { fill: var(--ph-card); stroke: var(--ph-rail); stroke-width: 1.5; transition: fill 240ms ease, stroke 240ms ease, r 240ms var(--ph-ease); transform-box: fill-box; transform-origin: center; }
[data-slot="prompt-history-dot"][data-live="true"] { fill: var(--ph-dot); stroke: var(--ph-card); }
[data-slot="prompt-history-dot"][data-head="true"] { fill: var(--ph-head); stroke: var(--ph-card); }
[data-slot="prompt-history-row"] { position: relative; display: flex; align-items: center; gap: 8px; height: var(--ph-row); padding: 0 14px 0 var(--ph-gutter, 38px); color: var(--ph-ink); transition: padding-left 260ms var(--ph-ease); }
[data-slot="prompt-history-row"] > * { transition: opacity 240ms ease; }
[data-slot="prompt-history-row"]:not([data-live="true"]) > :not([data-slot="prompt-history-edit"]) { opacity: var(--ph-dim); }
[data-slot="prompt-history-row"]:not([data-live="true"]):has([data-slot="prompt-history-pill"]:is(:hover, :focus-visible)) > * { opacity: 0.85; }
[data-slot="prompt-history-agent"] { display: grid; flex: none; grid-template-columns: repeat(3, 3px); grid-auto-rows: 3px; gap: 1.5px; place-content: center; width: 16px; height: 16px; }
[data-slot="prompt-history-agent"] i { border-radius: 0.75px; background: var(--ph-agent); opacity: 0; }
[data-slot="prompt-history-agent"] i[data-on="true"] { opacity: 1; }
[data-slot="prompt-history-agent"][data-tone="purple"] { --ph-agent: #a651f0; }
[data-slot="prompt-history-agent"][data-tone="teal"] { --ph-agent: #13b3a0; }
[data-slot="prompt-history-agent"][data-tone="orange"] { --ph-agent: #f28a2e; }
[data-slot="prompt-history-agent"][data-tone="pink"] { --ph-agent: #ee3e9e; }
[data-slot="prompt-history-agent"][data-tone="green"] { --ph-agent: #5fc88a; }
[data-slot="prompt-history-pill"] { display: inline-flex; flex: 0 1 auto; align-items: center; gap: 6px; min-width: 0; height: 26px; margin: 0 -4px 0 -6px; padding: 0 6px; border: 0; border-radius: 7px; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; transition: background-color 150ms ease; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-pill"] { height: 28px; margin-left: -8px; padding: 0 8px; border-radius: 999px; }
[data-slot="prompt-history-pill"][aria-disabled="true"] { cursor: default; }
[data-slot="prompt-history-pill"]:not([aria-disabled="true"]):is(:hover, :focus-visible) { background: var(--ph-fill); }
[data-slot="prompt-history"] button:focus-visible { outline: 2px solid var(--ph-focus); outline-offset: 2px; }
[data-slot="prompt-history-prompt"] { min-width: 0; overflow: hidden; color: var(--ph-ink); font-weight: 500; white-space: nowrap; text-overflow: ellipsis; }
[data-slot="prompt-history-row"][data-status="stopped"] [data-slot="prompt-history-prompt"] { color: var(--ph-muted); }
[data-slot="prompt-history-pen"] { display: grid; flex: none; place-items: center; width: 12px; color: var(--ph-muted); opacity: 0; transform: translateX(-2px); transition: opacity 150ms ease, transform 150ms ease; }
[data-slot="prompt-history-pill"]:is(:hover, :focus-visible) [data-slot="prompt-history-pen"] { opacity: 1; transform: none; }
[data-slot="prompt-history-meta"] { display: flex; flex: none; align-items: center; gap: 8px; margin-left: auto; padding-left: 4px; font-size: 12px; line-height: 16px; color: var(--ph-muted); white-space: nowrap; }
[data-slot="prompt-history-version"], [data-slot="prompt-history-badge"] { flex: none; height: 18px; padding: 0 6px; border-radius: 5px; background: var(--ph-chip); font-size: 11px; font-weight: 500; line-height: 18px; color: var(--ph-text); }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-version"],
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-badge"] { height: 20px; padding: 0 8px; border-radius: 999px; font-size: 11.5px; line-height: 20px; }
[data-slot="prompt-history-badge"] { background: var(--ph-failed-bg); color: var(--ph-failed-ink); }
[data-slot="prompt-history-files"] { position: relative; display: inline-flex; flex: 0 1 auto; align-items: center; gap: 5px; min-width: 0; height: 22px; padding: 0 7px 0 4px; overflow: hidden; border-radius: 6px; background: var(--ph-tag); color: var(--ph-text); font-weight: 500; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-files"] { height: 24px; padding: 0 9px 0 6px; border-radius: 999px; }
[data-slot="prompt-history-file"] { display: flex; min-width: 0; max-width: 124px; }
[data-slot="prompt-history-cost"] { min-width: 36px; text-align: right; color: var(--ph-faint); }
[data-slot="prompt-history-edit"] { display: flex; flex: 1; align-items: center; gap: 4px; min-width: 0; height: 26px; margin: 0 -4px 0 -6px; padding: 0 3px 0 6px; border-radius: 7px; background: var(--ph-fill); box-shadow: inset 0 0 0 0.5px transparent; transition: box-shadow 150ms ease; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-edit"] { height: 28px; margin-left: -8px; padding: 0 4px 0 8px; border-radius: 999px; }
[data-slot="prompt-history-edit"]:focus-within { box-shadow: inset 0 0 0 0.5px var(--ph-edge); }
[data-slot="prompt-history-send"] { display: grid; flex: none; place-items: center; width: 20px; height: 20px; border: 0; border-radius: 5px; background: var(--ph-strong); color: var(--ph-card); cursor: pointer; transition: opacity 150ms ease, transform 150ms ease; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-send"] { width: 22px; height: 22px; border-radius: 999px; }
[data-slot="prompt-history-send"]:disabled { opacity: 0.2; cursor: default; }
[data-slot="prompt-history-diff"] { border-top: 0.5px solid var(--ph-rail); padding: 10px 14px 12px; font-size: 12px; }
[data-slot="prompt-history"][data-surface="classic"] [data-slot="prompt-history-diff"] { margin-top: 4px; border-top: 0; border-radius: 12px; background: var(--ph-card); box-shadow: var(--ph-lift); }
[data-slot="prompt-history-diff-add"] { border-radius: 4px; margin: 0 2px; padding: 1px 4px; background: var(--ph-ok-bg); color: var(--ph-ok-ink); }
[data-slot="prompt-history-diff-del"] { border-radius: 4px; margin: 0 2px; padding: 1px 4px; background: var(--ph-failed-bg); color: var(--ph-failed-ink); text-decoration: line-through; }
@container matt-ph (max-width: 420px) {
  [data-slot="prompt-history-chat"], [data-slot="prompt-history-file"], [data-slot="prompt-history-cost"], [data-slot="prompt-history-versions"] { display: none; }
  [data-slot="prompt-history-pill"] { min-width: min(7em, 40%); }
  [data-slot="prompt-history-files"] { padding-right: 5px; }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-ph-draw { from { stroke-dashoffset: 1; } }
  @keyframes matt-ph-pop { from { opacity: 0; transform: scale(0.4); } }
  @keyframes matt-ph-rise { from { opacity: 0; transform: translateY(4px); } }
  @keyframes matt-ph-blur { from { opacity: 0; filter: blur(4px); } }
  @keyframes matt-ph-shine { from { background-position: 100% 0; } to { background-position: 0 0; } }
  @keyframes matt-ph-twinkle { 0%, 100% { opacity: 1; } 50% { opacity: 0.2; } }
  [data-slot="prompt-history-line"] { animation: matt-ph-draw 260ms var(--ph-ease) both; }
  [data-slot="prompt-history-line"][data-fork="true"] { animation-duration: 460ms; }
  [data-slot="prompt-history-dot"] { animation: matt-ph-pop 200ms var(--ph-ease) both; }
  [data-slot="prompt-history-row"] { animation: matt-ph-rise 220ms var(--ph-ease) both; }
  [data-slot="prompt-history-version"], [data-slot="prompt-history-files"], [data-slot="prompt-history-edit"] { animation: matt-ph-blur 260ms var(--ph-ease) both; }
  [data-slot="prompt-history-agent"][data-busy="true"] i[data-on="true"] { animation: matt-ph-twinkle 1.2s ease-in-out infinite both; }
  [data-slot="prompt-history-prompt"][data-writing="true"] {
    background: linear-gradient(90deg, var(--ph-ink) 0 40%, var(--ph-faint) 50%, var(--ph-ink) 60% 100%) 0 0 / 250% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent; animation: matt-ph-shine 900ms linear infinite;
  }
  [data-slot="prompt-history-files"][data-writing="true"]::after {
    content: ""; position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(90deg, transparent 30%, color-mix(in srgb, var(--ph-card) 70%, transparent) 50%, transparent 70%) 0 0 / 250% 100%;
    animation: matt-ph-shine 1.1s linear infinite;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="prompt-history"] *, [data-slot="prompt-history"] *::before, [data-slot="prompt-history"] *::after { animation: none !important; transition: none !important; }
}`;

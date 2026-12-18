export const rateLimitPlannerStyles = `
[data-slot="rate-limit-planner"] {
  --rlp-card: var(--ui-card, #ffffff); --rlp-strong: rgba(0,0,0,0.88); --rlp-ink: rgba(0,0,0,0.88);
  --rlp-text: rgba(0,0,0,0.52); --rlp-muted: rgba(0,0,0,0.45); --rlp-faint: rgba(0,0,0,0.3);
  --rlp-line: rgba(0,0,0,0.08); --rlp-hair: rgba(0,0,0,0.14); --rlp-stroke: rgba(0,0,0,0.22);
  --rlp-actual: rgba(0,0,0,0.55); --rlp-subtle: rgba(0,0,0,0.035); --rlp-accent: #0190fe;
  --rlp-preview: rgba(1,144,254,0.72); --rlp-blackout: rgba(0,0,0,0.045); --rlp-blackout-line: rgba(0,0,0,0.12);
  --rlp-warn: #f04438; --rlp-warn-ink: #c4320a; --rlp-warn-bg: rgba(240,68,56,0.1);
  --rlp-hatch: rgba(240,68,56,0.32); --rlp-hatch-bg: rgba(240,68,56,0.06);
  --rlp-ok: #1e8a4f; --rlp-ok-bg: rgba(95,200,138,0.14);
  --rlp-close: #b25e00; --rlp-close-bg: rgba(242,138,46,0.14);
  --rlp-tag: color-mix(in srgb, #000000 6%, var(--rlp-card));
  --rlp-tag-over: color-mix(in srgb, #f04438 11%, var(--rlp-card));
  --rlp-tip: rgba(18,18,20,0.94); --rlp-tip-text: #ffffff;
  --rlp-btn: #171717; --rlp-btn-text: #ffffff; --rlp-focus: rgba(0,96,226,0.7);
  --rlp-pop: #ffffff; --rlp-shadow: 0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 1px -1px rgba(0,0,0,0.1), 0 1px 2px 0 rgba(0,0,0,0.05);
  --rlp-shadow-pop: 0 0 0 0.5px rgba(0,0,0,0.08), 0 8px 24px -6px rgba(0,0,0,0.14), 0 2px 6px -2px rgba(0,0,0,0.06);
  --rlp-ease: cubic-bezier(0.22, 1, 0.36, 1); --rlp-who: 196px;
  width: 100%; min-width: 0; border-radius: 10px; background: var(--rlp-card);
  box-shadow: var(--rlp-shadow); container: matt-rlp / inline-size;
  font-size: 13px; line-height: 20px; color: var(--rlp-text); font-variant-numeric: tabular-nums; text-align: left;
}
[data-slot="rate-limit-planner"][data-surface="classic"] {
  --rlp-strong: #171717; --rlp-ink: #171717; --rlp-line: #e6e6e8; --rlp-hair: #d4d4d8;
  --rlp-stroke: #b5b5bd; --rlp-subtle: #f0f0f0; --rlp-shadow: 0 0 0 1px #ececec, 0 1px 2px rgba(0,0,0,0.04);
  border-radius: 20px;
}
.dark [data-slot="rate-limit-planner"], [data-theme="dark"] [data-slot="rate-limit-planner"] {
  --rlp-card: #1c1c1e; --rlp-strong: rgba(255,255,255,0.92); --rlp-ink: rgba(255,255,255,0.9);
  --rlp-text: rgba(255,255,255,0.52); --rlp-muted: rgba(255,255,255,0.48); --rlp-faint: rgba(255,255,255,0.32);
  --rlp-line: rgba(255,255,255,0.12); --rlp-hair: rgba(255,255,255,0.2); --rlp-stroke: rgba(255,255,255,0.24);
  --rlp-actual: rgba(255,255,255,0.58); --rlp-subtle: rgba(255,255,255,0.05);
  --rlp-preview: rgba(79,176,254,0.82); --rlp-blackout: rgba(255,255,255,0.05); --rlp-blackout-line: rgba(255,255,255,0.14);
  --rlp-warn: #ff6b5f; --rlp-warn-ink: #ff8a7a; --rlp-warn-bg: rgba(255,107,95,0.15);
  --rlp-hatch: rgba(255,107,95,0.36); --rlp-hatch-bg: rgba(255,107,95,0.08);
  --rlp-ok: #7dcf9f; --rlp-ok-bg: rgba(125,207,159,0.14); --rlp-close: #ffb35c; --rlp-close-bg: rgba(242,161,92,0.14);
  --rlp-tag: color-mix(in srgb, #ffffff 9%, var(--rlp-card)); --rlp-tag-over: color-mix(in srgb, #ff6b5f 16%, var(--rlp-card));
  --rlp-tip: rgba(244,244,246,0.96); --rlp-tip-text: #161618; --rlp-btn: #ededed; --rlp-btn-text: #161618;
  --rlp-focus: rgba(77,141,255,0.8); --rlp-pop: #1f1f22;
  --rlp-shadow: 0 0 0 0.5px rgba(255,255,255,0.1), 0 1px 2px 0 rgba(0,0,0,0.4);
  --rlp-shadow-pop: 0 0 0 0.5px rgba(255,255,255,0.12), 0 12px 32px -8px rgba(0,0,0,0.6);
}
[data-slot="rate-limit-planner"] button:focus-visible { outline: 2px solid var(--rlp-focus); outline-offset: 2px; }
[data-slot="rate-limit-planner-head"] { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; padding: 16px 16px 0; }
[data-slot="rate-limit-planner-title"] { margin: 0; font-size: 15px; font-weight: 500; line-height: 24px; color: var(--rlp-strong); }
[data-slot="rate-limit-planner"][data-surface="classic"] [data-slot="rate-limit-planner-title"] { font-size: 16px; font-weight: 600; letter-spacing: -0.01em; }
[data-slot="rate-limit-planner-badge"] { display: inline-flex; flex: none; align-items: center; height: 22px; padding: 0 8px; border-radius: 7px; background: var(--rlp-ok-bg); font-size: 12px; font-weight: 500; color: var(--rlp-ok); white-space: nowrap; transition: background-color 200ms ease, color 200ms ease; }
[data-slot="rate-limit-planner"][data-surface="classic"] [data-slot="rate-limit-planner-badge"] { padding: 0 10px; border-radius: 999px; }
[data-slot="rate-limit-planner-badge"][data-state="close"] { background: var(--rlp-close-bg); color: var(--rlp-close); }
[data-slot="rate-limit-planner-badge"][data-state="over"] { background: var(--rlp-warn-bg); color: var(--rlp-warn-ink); }
[data-slot="rate-limit-planner-spread"], [data-slot="rate-limit-planner-undo"] { display: inline-flex; align-items: center; gap: 6px; height: 28px; padding: 0 10px 0 8px; border: 0; border-radius: 7px; background: var(--rlp-card); box-shadow: var(--rlp-shadow); font-size: 12.5px; font-weight: 500; color: var(--rlp-ink); cursor: pointer; transition: box-shadow 160ms ease, opacity 160ms ease; }
[data-slot="rate-limit-planner"][data-surface="classic"] [data-slot="rate-limit-planner-spread"], [data-slot="rate-limit-planner"][data-surface="classic"] [data-slot="rate-limit-planner-undo"] { border-radius: 10px; }
[data-slot="rate-limit-planner-spread"]:disabled { opacity: 0.45; cursor: default; }
[data-slot="rate-limit-planner-ctrl"] { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 16px 0; min-width: 0; }
[data-slot="rate-limit-planner-ctrl"] > div { min-width: 0; max-width: 100%; }
[data-slot="rate-limit-planner-seg"] { display: inline-flex; flex-wrap: wrap; align-items: center; gap: 2px; min-width: 0; max-width: 100%; padding: 2px; border-radius: 8px; background: var(--rlp-subtle); box-shadow: inset 0 0 0 0.5px var(--rlp-line); }
[data-slot="rate-limit-planner-seg"] > button { position: relative; display: inline-flex; align-items: center; gap: 5px; height: 22px; padding: 0 8px; border: 0; border-radius: 6px; background: transparent; font-size: 11.5px; font-weight: 500; color: var(--rlp-muted); cursor: pointer; white-space: nowrap; transition: background-color 140ms ease, color 140ms ease; }
[data-slot="rate-limit-planner-seg"] > button[aria-pressed="true"] { background: var(--rlp-card); color: var(--rlp-ink); box-shadow: var(--rlp-shadow); }
[data-slot="rate-limit-planner-dot"] { width: 5px; height: 5px; border-radius: 50%; background: var(--rlp-warn); flex: none; }
[data-slot="rate-limit-planner-body"] { position: relative; padding: 30px 16px 4px 0; }
[data-slot="rate-limit-planner-row"] { display: grid; grid-template-columns: var(--rlp-who) minmax(0, 1fr); }
[data-slot="rate-limit-planner-scale"] { position: relative; }
[data-slot="rate-limit-planner-scale"] > span { position: absolute; right: 10px; margin-top: -8px; font-size: 11px; line-height: 16px; color: var(--rlp-faint); }
[data-slot="rate-limit-planner-scale"] > span[data-limit="true"] { color: var(--rlp-warn-ink); }
[data-slot="rate-limit-planner-chart"] { position: relative; min-width: 0; border-bottom: 0.5px solid var(--rlp-hair); cursor: crosshair; }
[data-slot="rate-limit-planner-chart"] svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
[data-slot="rate-limit-planner-flag"] { position: absolute; top: -20px; margin-left: 6px; max-width: min(180px, 48%); overflow: hidden; text-overflow: ellipsis; font-size: 11px; line-height: 16px; color: var(--rlp-muted); white-space: nowrap; pointer-events: none; transition: opacity 160ms ease; }
[data-slot="rate-limit-planner-flag"][data-quiet="true"] { opacity: 0; }
[data-slot="rate-limit-planner-flag"][data-side="left"] { margin-left: -6px; transform: translateX(-100%); text-align: right; }
[data-slot="rate-limit-planner-flag"][data-now="true"] { margin-left: 0; transform: translateX(-50%); font-weight: 500; color: var(--rlp-text); }
[data-slot="rate-limit-planner-peak"] { position: absolute; width: 0; pointer-events: none; z-index: 2; transition: opacity 140ms ease; }
[data-slot="rate-limit-planner-peak"][data-quiet="true"] { opacity: 0; }
[data-slot="rate-limit-planner-peak"] > i { position: absolute; top: -3.5px; left: -3.5px; width: 7px; height: 7px; border-radius: 50%; background: var(--rlp-card); box-shadow: inset 0 0 0 1.5px var(--rlp-stroke); }
[data-slot="rate-limit-planner-peak"][data-over="true"] > i { box-shadow: inset 0 0 0 1.5px var(--rlp-warn); }
[data-slot="rate-limit-planner-peak"] > b { position: absolute; bottom: 8px; left: 0; height: 20px; padding: 0 7px; border-radius: 5px; background: var(--rlp-tag); transform: translateX(-50%); font-size: 11.5px; font-weight: 500; line-height: 20px; color: var(--rlp-ink); white-space: nowrap; }
[data-slot="rate-limit-planner-peak"][data-over="true"] > b { background: var(--rlp-tag-over); color: var(--rlp-warn-ink); }
[data-slot="rate-limit-planner-peak"][data-side="left"] > b { left: auto; right: 0; transform: none; }
[data-slot="rate-limit-planner-tip"] { position: absolute; z-index: 6; margin: -24px 0 0 10px; min-width: 148px; padding: 5px 8px; border-radius: 7px; background: var(--rlp-tip); font-size: 11px; line-height: 16px; color: var(--rlp-tip-text); white-space: nowrap; pointer-events: none; box-shadow: var(--rlp-shadow-pop); }
[data-slot="rate-limit-planner-tip"][data-side="left"] { margin-left: -10px; transform: translateX(-100%); }
[data-slot="rate-limit-planner-axis"] { position: relative; height: 26px; }
[data-slot="rate-limit-planner-axis"] > span { position: absolute; top: 5px; transform: translateX(-50%); font-size: 11px; line-height: 16px; color: var(--rlp-faint); }
[data-slot="rate-limit-planner-axis"] > span:first-child { transform: none; }
[data-slot="rate-limit-planner-lanes"] { position: relative; display: grid; }
[data-slot="rate-limit-planner-track"] { position: absolute; top: 0; bottom: 34px; left: var(--rlp-who); right: 0; pointer-events: none; }
[data-slot="rate-limit-planner-vline"] { position: absolute; top: 0; bottom: 0; width: 0; border-left: 0.5px solid var(--rlp-line); }
[data-slot="rate-limit-planner-vline"][data-dashed="true"] { border-left: 0.5px dashed var(--rlp-hair); }
[data-slot="rate-limit-planner-vline"][data-now="true"] { border-left: 1px solid var(--rlp-actual); }
[data-slot="rate-limit-planner-lane"] { position: relative; display: grid; grid-template-columns: var(--rlp-who) minmax(0, 1fr); height: 34px; transition: background-color 160ms ease; }
[data-slot="rate-limit-planner-lane"][data-on="true"] { background: color-mix(in srgb, var(--k) 6%, transparent); }
[data-slot="rate-limit-planner-lane"][data-editing="true"] { z-index: 5; }
[data-slot="rate-limit-planner-who"] { display: flex; align-items: center; gap: 6px; min-width: 0; padding: 0 12px 0 16px; }
[data-slot="rate-limit-planner-prio"] { flex: none; padding: 0 4px; border-radius: 4px; background: var(--rlp-subtle); font-size: 10px; line-height: 15px; color: var(--rlp-muted); }
[data-slot="rate-limit-planner-prio"][data-high="true"] { background: var(--rlp-close-bg); color: var(--rlp-close); }
[data-slot="rate-limit-planner-mark"] { display: grid; flex: none; grid-template-columns: repeat(3, 3px); grid-auto-rows: 3px; gap: 1.5px; place-content: center; width: 16px; height: 16px; }
[data-slot="rate-limit-planner-mark"] > i { border-radius: 0.75px; background: var(--k); opacity: 0; }
[data-slot="rate-limit-planner-mark"] > i[data-on="true"] { opacity: 1; }
[data-slot="rate-limit-planner-lane"][data-locked="true"] [data-slot="rate-limit-planner-mark"] { opacity: 0.55; }
[data-slot="rate-limit-planner-slot"] { position: relative; min-width: 0; }
[data-slot="rate-limit-planner-window"] { position: absolute; top: 7px; height: 20px; border-left: 1.5px solid var(--rlp-hair); border-right: 1.5px solid var(--rlp-hair); background: color-mix(in srgb, var(--k) 4%, transparent); pointer-events: none; }
[data-slot="rate-limit-planner-ghost"] { position: absolute; top: 9px; height: 16px; min-width: 18px; border-radius: 5px; border: 1px dashed var(--rlp-preview); background: color-mix(in srgb, var(--rlp-preview) 14%, transparent); pointer-events: none; z-index: 2; }
[data-slot="rate-limit-planner-bar"] {
  position: absolute; top: 9px; display: flex; align-items: center; justify-content: flex-end;
  height: 16px; min-width: 18px; overflow: hidden; padding: 0 6px; border: 0; border-radius: 5px;
  background: color-mix(in srgb, var(--k) 9%, transparent);
  box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--k) 32%, transparent);
  font-size: 10.5px; font-weight: 500; line-height: 16px; color: color-mix(in srgb, var(--k) 72%, var(--rlp-ink));
  touch-action: none; cursor: grab; transition: background-color 160ms ease, box-shadow 160ms ease, color 160ms ease;
}
[data-slot="rate-limit-planner-bar"][data-on="true"] { background: color-mix(in srgb, var(--k) 16%, transparent); box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--k) 52%, transparent); color: color-mix(in srgb, var(--k) 85%, var(--rlp-ink)); }
[data-slot="rate-limit-planner-bar"][data-drag="true"] { cursor: grabbing; }
[data-slot="rate-limit-planner"][data-gliding="true"] [data-slot="rate-limit-planner-bar"] { transition: left 700ms var(--rlp-ease), width 700ms var(--rlp-ease), background-color 160ms ease, box-shadow 160ms ease; }
[data-slot="rate-limit-planner-bar"][data-locked="true"] { background: var(--rlp-subtle); box-shadow: inset 0 0 0 0.5px var(--rlp-hair); color: var(--rlp-muted); cursor: default; }
[data-slot="rate-limit-planner-bar-over"] { position: absolute; top: 0; bottom: 0; background: repeating-linear-gradient(-45deg, var(--rlp-hatch) 0 1.5px, var(--rlp-hatch-bg) 1.5px 4.5px); pointer-events: none; }
[data-slot="rate-limit-planner-tools"] { position: absolute; top: 7px; right: 0; display: flex; gap: 4px; opacity: 0; pointer-events: none; transition: opacity 140ms ease; }
[data-slot="rate-limit-planner-lane"]:is(:hover, :focus-within, [data-editing="true"]) [data-slot="rate-limit-planner-tools"] { opacity: 1; pointer-events: auto; }
@media (hover: none) { [data-slot="rate-limit-planner-lane"][data-on="true"] [data-slot="rate-limit-planner-tools"] { opacity: 1; pointer-events: auto; } }
[data-slot="rate-limit-planner-sq"] { display: grid; place-items: center; width: 20px; height: 20px; border: 0; border-radius: 5px; background: color-mix(in srgb, var(--rlp-strong) 6%, transparent); color: var(--rlp-text); cursor: pointer; }
[data-slot="rate-limit-planner-sq"]:hover { background: color-mix(in srgb, var(--rlp-strong) 10%, transparent); color: var(--rlp-ink); }
[data-slot="rate-limit-planner-sq"][data-pinned="true"] { background: color-mix(in srgb, var(--rlp-accent) 16%, transparent); color: var(--rlp-accent); }
[data-slot="rate-limit-planner-editor"] { position: absolute; right: 0; bottom: calc(100% - 2px); z-index: 6; display: grid; grid-template-columns: 1fr 1fr; gap: 10px; width: 280px; padding: 12px; border-radius: 10px; background: var(--rlp-pop); box-shadow: var(--rlp-shadow-pop); }
[data-slot="rate-limit-planner"][data-surface="classic"] [data-slot="rate-limit-planner-editor"] { border-radius: 16px; }
[data-slot="rate-limit-planner-field"] input, [data-slot="rate-limit-planner-field"] select { width: 100%; min-width: 0; height: 28px; padding: 0 8px; border: 0; border-radius: 7px; background: var(--rlp-card); box-shadow: inset 0 0 0 1px var(--rlp-line); font: inherit; font-size: 12.5px; color: var(--rlp-ink); outline: none; }
[data-slot="rate-limit-planner-field"] input:focus, [data-slot="rate-limit-planner-field"] select:focus { box-shadow: inset 0 0 0 1px var(--rlp-hair); }
[data-slot="rate-limit-planner-foot"] { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 48px; margin-top: 2px; padding: 4px 12px 10px 16px; }
[data-slot="rate-limit-planner-fix"] { flex: none; height: 28px; padding: 0 10px; border: 0; border-radius: 7px; background: var(--rlp-btn); font-size: 12.5px; font-weight: 500; color: var(--rlp-btn-text); cursor: pointer; transition: opacity 160ms ease; }
[data-slot="rate-limit-planner-alt"] { flex: none; height: 28px; padding: 0 10px; border: 0; border-radius: 7px; background: var(--rlp-card); box-shadow: var(--rlp-shadow); font-size: 12.5px; font-weight: 500; color: var(--rlp-ink); cursor: pointer; transition: opacity 160ms ease; }
[data-slot="rate-limit-planner"][data-surface="classic"] [data-slot="rate-limit-planner-fix"], [data-slot="rate-limit-planner"][data-surface="classic"] [data-slot="rate-limit-planner-alt"] { border-radius: 10px; }
[data-slot="rate-limit-planner-fix"]:hover, [data-slot="rate-limit-planner-alt"]:hover { opacity: 0.86; }
@container matt-rlp (max-width: 560px) {
  [data-slot="rate-limit-planner-head"] { flex-wrap: wrap; padding: 14px 14px 0; }
  [data-slot="rate-limit-planner-ctrl"] { padding: 8px 14px 0; }
  [data-slot="rate-limit-planner-body"] { --rlp-who: 34px; padding-right: 14px; }
  [data-slot="rate-limit-planner-track"] { left: 34px; }
  [data-slot="rate-limit-planner-scale"] > span { right: 6px; }
  [data-slot="rate-limit-planner-axis"] > span:nth-child(even) { display: none; }
  [data-slot="rate-limit-planner-lane"] { grid-template-rows: 28px 24px; height: 52px; }
  [data-slot="rate-limit-planner-lane"] > [data-slot="rate-limit-planner-who"] { grid-column: 1 / -1; grid-row: 1; padding: 0 74px 0 14px; }
  [data-slot="rate-limit-planner-lane"] > [data-slot="rate-limit-planner-slot"] { grid-column: 2; grid-row: 2; }
  [data-slot="rate-limit-planner-row"][data-add-row="true"] > [data-slot="rate-limit-planner-who"] { grid-column: 1 / -1; padding: 0 14px; }
  [data-slot="rate-limit-planner-bar"], [data-slot="rate-limit-planner-ghost"] { top: 2px; }
  [data-slot="rate-limit-planner-window"] { top: 0; }
  [data-slot="rate-limit-planner-tools"] { top: -24px; }
  [data-slot="rate-limit-planner-editor"] { width: min(280px, calc(100cqw - 28px)); }
  [data-slot="rate-limit-planner-foot"] { padding: 4px 14px 12px; flex-wrap: wrap; }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-rlp-sheen { from { background-position: -60px 0; } to { background-position: calc(100% + 60px) 0; } }
  @keyframes matt-rlp-pop { from { opacity: 0; transform: translateY(4px) scale(0.98); } }
  [data-slot="rate-limit-planner-bar"][data-running="true"]::before {
    content: ""; position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--rlp-card) 70%, transparent), transparent) no-repeat;
    background-size: 60px 100%; animation: matt-rlp-sheen 1500ms linear infinite;
  }
  [data-slot="rate-limit-planner-editor"] { animation: matt-rlp-pop 200ms var(--rlp-ease) both; }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="rate-limit-planner"] *, [data-slot="rate-limit-planner"] *::before, [data-slot="rate-limit-planner"] *::after { animation: none !important; transition: none !important; }
}`;

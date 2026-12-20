// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { MoreHorizontal, Pin, Plus, Undo2, X } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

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
export type PlannedRunDays = "daily" | "weekdays" | "weekend";
export type RateLimitPlannerSurface = "clean" | "classic";
export type RateLimitMetric = "tpm" | "rpm" | "concurrency";
export type PlannedRunPriority = "high" | "normal" | "low";

export interface PlannedRun {
  id: string;
  name: string;
  start: number;
  peak: number;
  rpm?: number;
  concurrency?: number;
  rise?: number;
  halfLife?: number;
  color?: string;
  days?: PlannedRunDays;
  pool?: string;
  pinned?: boolean;
  priority?: PlannedRunPriority;
  window?: readonly [number, number];
}

export interface RateLimitCheckpoint {
  at: number;
  label: string;
}

export interface RateLimitBlackoutWindow {
  start: number;
  end: number;
  label?: string;
}

export interface RateLimitScheduleSegment {
  from: number;
  limit: number;
}

export interface RateLimitMetricBound {
  limit: number;
  buffer?: number;
}

export interface RateLimitMetricsConfig {
  tpm?: RateLimitMetricBound;
  rpm?: RateLimitMetricBound;
  concurrency?: RateLimitMetricBound;
}

export interface RateLimitPool {
  id: string;
  label: string;
  limit: number;
  buffer?: number;
  color?: string;
}

/** 组件数据模型：限流排期所需的任务列表、限额及调度约束 */
export interface RateLimitPlannerData {
  runs: readonly PlannedRun[];
  limit: number;
  buffer?: number;
  startHour?: number;
  checkpoint?: RateLimitCheckpoint;
  now?: number;
  actual?: readonly number[];
  metrics?: RateLimitMetricsConfig;
  pools?: readonly RateLimitPool[];
  blackoutWindows?: readonly RateLimitBlackoutWindow[];
  limitSchedule?: readonly RateLimitScheduleSegment[];
  costPerMillionTokens?: number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface RateLimitPlannerLabels extends DataStateLabels {
  defaultTitle: string;
  newRunName: string;
  summaryLine: (runCount: number, totalTokens: string, baseLimit: string, unit: string) => string;
  costEstimate: (amount: string, avgUtilizationPct: number) => string;
  badgeOver: (from: string, to: string) => string;
  badgeClose: (peakPct: number) => string;
  badgeOk: (peakPct: number) => string;
  undo: string;
  spreadOut: string;
  poolGroup: string;
  metricGroup: string;
  dayGroup: string;
  scaleGroup: string;
  weekdays: string;
  weekend: string;
  overSrOnly: string;
  metricLabels: Record<RateLimitMetric, string>;
  metricUnits: Record<RateLimitMetric, string>;
  metricShortUnits: Record<RateLimitMetric, string>;
  lanesGroup: string;
  running: string;
  pinned: string;
  priorityHighShort: string;
  priorityLowShort: string;
  lockRun: (name: string) => string;
  unlockRun: (name: string) => string;
  lockTitle: string;
  unlockTitle: string;
  removeRun: (name: string) => string;
  removeTitle: string;
  editRun: (name: string) => string;
  editTitle: string;
  addRun: string;
  sliderValueText: (name: string, start: string, peak: string, unit: string) => string;
  editorDialogLabel: (name: string) => string;
  fieldName: string;
  fieldStartTime: string;
  fieldPeakRate: string;
  fieldRiseDuration: string;
  fieldHalfLife: string;
  fieldRpm: string;
  fieldConcurrency: string;
  fieldPool: string;
  fieldPriority: string;
  priorityHigh: string;
  priorityNormal: string;
  priorityLow: string;
  editorDone: string;
  nowFlag: (time: string) => string;
  peakFlag: (value: string, time: string) => string;
  blackoutShort: string;
  moveTo: (time: string) => string;
  switchPoolTo: (poolLabel: string) => string;
  verdictEmpty: string;
  verdictActualAligned: string;
  verdictActualHigher: string;
  verdictActualLower: string;
  verdictActualNote: (measured: string, trend: string) => string;
  verdictSuggestion: (name: string, overTime: string, actions: string) => string;
  verdictSuggestionJoin: string;
  verdictOverFallback: (
    actualNote: string,
    overTime: string,
    limit: string,
    unit: string,
  ) => string;
  verdictCheckpoint: (
    actualNote: string,
    peakPct: number,
    at: string,
    label: string,
    load: string,
    unit: string,
  ) => string;
  verdictSafe: (actualNote: string, peak: string, unit: string, peakPct: number) => string;
}

export interface RateLimitPlannerBaseProps
  extends Omit<ComponentProps<"section">, "title" | "defaultValue" | "children">, DataStatusProps {
  /** 受控排期任务列表（优先于 data.runs） */
  runs?: readonly PlannedRun[];
  /** 任务列表发生任何编辑、拖拽、错峰或撤销时触发 */
  onRunsChange?: (runs: PlannedRun[]) => void;
  /** 面板标题 */
  title?: ReactNode;
  /** 视觉表面预设 */
  surface?: RateLimitPlannerSurface;
  /** 覆盖默认任务色板 */
  palette?: readonly string[];
  /** 覆盖数值/速率格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部全部文案与数据状态文案 */
  labels?: Partial<RateLimitPlannerLabels>;
  /** 受控日历视角 */
  today?: "weekdays" | "weekend";
  /** 非受控初始日历视角 */
  defaultToday?: "weekdays" | "weekend";
  onTodayChange?: (today: "weekdays" | "weekend") => void;
  /** 强制展示工作日/周末切换 */
  showDayToggle?: boolean;
  /** 受控选中任务 ID */
  selected?: string;
  /** 非受控初始选中任务 ID */
  defaultSelected?: string;
  onSelectedChange?: (id: string) => void;
  /** 受控限流维度 */
  activeMetric?: RateLimitMetric;
  /** 非受控初始限流维度 */
  defaultMetric?: RateLimitMetric;
  onActiveMetricChange?: (metric: RateLimitMetric) => void;
  /** 受控配额池 ID */
  activePool?: string;
  /** 非受控初始配额池 ID */
  defaultPool?: string;
  onActivePoolChange?: (poolId: string) => void;
  /** 是否允许手动锁钉任务时间 */
  pinnable?: boolean;
  /** 限额倍率模拟选项 */
  capacityScales?: readonly number[];
  /** 受控当前倍率 */
  capacityScale?: number;
  /** 非受控初始倍率 */
  defaultCapacityScale?: number;
  onCapacityScaleChange?: (scale: number) => void;
}

export type RateLimitPlannerProps<TSource = RateLimitPlannerData> = RateLimitPlannerBaseProps &
  DataSourceProps<RateLimitPlannerData, TSource>;
function resolveSliderDelta(event: KeyboardEvent<HTMLButtonElement>): number | "home" | "end" | 0 {
  if (event.key === "Home") return "home";
  if (event.key === "End") return "end";
  if (event.key === "PageUp") return -60;
  if (event.key === "PageDown") return 60;
  const step = event.shiftKey ? 60 : 15;
  if (event.key === "ArrowLeft") return -step;
  if (event.key === "ArrowRight") return step;
  return 0;
}

function useBarDrag(args: {
  relStart: number;
  locked: boolean;
  startHour: number;
  minRel: number;
  maxRel: number;
  onSelect: () => void;
  onMoveStart: (nextStart: number) => void;
}) {
  const { relStart, locked, startHour, minRel, maxRel, onSelect, onMoveStart } = args;
  const [dragging, setDragging] = useState(false);
  const originRef = useRef<{ x: number; rel: number; trackWidth: number } | null>(null);

  const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    onSelect();
    if (locked) return;
    const parent = event.currentTarget.parentElement;
    if (!parent) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDragging(true);
    originRef.current = {
      x: event.clientX,
      rel: relStart,
      trackWidth: Math.max(1, parent.getBoundingClientRect().width),
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const origin = originRef.current;
    if (!origin) return;
    const deltaMin = ((event.clientX - origin.x) / origin.trackWidth) * DAY_MINUTES;
    const snapped = Math.round((origin.rel + deltaMin) / 5) * 5;
    onMoveStart(fromWindowRel(Math.min(maxRel, Math.max(minRel, snapped)), startHour));
  };

  const endDrag = () => {
    setDragging(false);
    originRef.current = null;
  };

  return { dragging, onPointerDown, onPointerMove, endDrag };
}

function handleBarKey(
  event: KeyboardEvent<HTMLButtonElement>,
  props: RunSliderBarProps,
  bounds: { min: number; max: number },
) {
  if (event.key === "Enter") {
    event.preventDefault();
    props.onOpenEdit();
    return;
  }
  if (event.key === "Delete" || event.key === "Backspace") {
    event.preventDefault();
    props.onRemove();
    return;
  }
  if (props.layout.locked) return;
  const delta = resolveSliderDelta(event);
  if (delta === 0) return;
  event.preventDefault();
  const raw =
    delta === "home" ? bounds.min : delta === "end" ? bounds.max : props.layout.relStart + delta;
  props.onMoveStart(
    fromWindowRel(Math.min(bounds.max, Math.max(bounds.min, raw)), props.startHour),
  );
}

interface RunSliderBarProps {
  layout: ComputedRunLayout;
  selected: boolean;
  metric: RateLimitMetric;
  startHour: number;
  minRel: number;
  maxRel: number;
  verdictId: string;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
  onSelect: () => void;
  onMoveStart: (nextStart: number) => void;
  onOpenEdit: () => void;
  onRemove: () => void;
}

function BarOverSlices({ slices }: { slices: ComputedRunLayout["overSlices"] }) {
  return (
    <>
      {slices.map((s, idx) => (
        <span
          key={idx}
          data-slot="rate-limit-planner-bar-over"
          style={{ left: `${s.leftPct.toFixed(2)}%`, width: `${s.widthPct.toFixed(2)}%` }}
        />
      ))}
    </>
  );
}

function resolveBarMeta(props: RunSliderBarProps) {
  const { layout, metric, startHour, minRel, maxRel, labels, formatValue } = props;
  const bounds = resolveRunStartBounds(layout.run, startHour, minRel, maxRel);
  const peakText = formatValue(resolveRunPeakForMetric(layout.run, metric));
  const valueText = labels.sliderValueText(
    layout.run.name,
    formatClockMinutes(layout.run.start),
    peakText,
    labels.metricUnits[metric],
  );
  const barStyle = {
    left: `min(${layout.leftPct.toFixed(3)}%, calc(100% - 18px))`,
    width: `${layout.widthPct.toFixed(3)}%`,
  };
  return { bounds, peakText, valueText, barStyle };
}

function RunSliderBar(props: RunSliderBarProps) {
  const { layout, selected, startHour, verdictId } = props;
  const { run, locked, running } = layout;
  const { bounds, peakText, valueText, barStyle } = resolveBarMeta(props);
  const drag = useBarDrag({
    relStart: layout.relStart,
    locked,
    startHour,
    minRel: bounds.min,
    maxRel: bounds.max,
    onSelect: props.onSelect,
    onMoveStart: props.onMoveStart,
  });
  return (
    <button
      type="button"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 时间轨拖拽条采用水平滑块语义按钮
      role="slider"
      data-slot="rate-limit-planner-bar"
      data-on={selected ? "true" : undefined}
      data-drag={drag.dragging ? "true" : undefined}
      data-locked={locked ? "true" : undefined}
      data-running={running ? "true" : undefined}
      aria-label={run.name}
      aria-disabled={locked ? "true" : undefined}
      aria-valuemin={bounds.min}
      aria-valuemax={bounds.max}
      aria-valuenow={layout.relStart}
      aria-valuetext={valueText}
      aria-describedby={verdictId}
      style={barStyle}
      onPointerDown={drag.onPointerDown}
      onPointerMove={drag.onPointerMove}
      onPointerUp={drag.endDrag}
      onPointerCancel={drag.endDrag}
      onKeyDown={(e) => handleBarKey(e, props, bounds)}
    >
      <BarOverSlices slices={layout.overSlices} />
      <span className="relative truncate">{peakText}</span>
    </button>
  );
}
function useChartWidth(ref: React.RefObject<HTMLDivElement | null>): number {
  const [width, setWidth] = useState(548);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sync = () => {
      const next = Math.round(el.getBoundingClientRect().width);
      if (next > 0) setWidth(next);
    };
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

function ChartAxisRow({ startHour }: { startHour: number }) {
  return (
    <div data-slot="rate-limit-planner-row">
      <span />
      <div data-slot="rate-limit-planner-axis" aria-hidden="true">
        {Array.from({ length: 8 }, (_, idx) => (
          <span key={idx} style={{ left: `${idx * 12.5}%` }}>
            {formatClockMinutes(startHour * 60 + idx * 180)}
          </span>
        ))}
      </div>
    </div>
  );
}

function ChartScaleMarks({
  firstLimit,
  buffer,
  maxY,
  formatValue,
}: {
  firstLimit: number;
  buffer: number;
  maxY: number;
  formatValue: (value: number) => string;
}) {
  const limitY = CHART_HEIGHT - (firstLimit / maxY) * CHART_HEIGHT;
  const bufferY = CHART_HEIGHT - ((firstLimit * buffer) / maxY) * CHART_HEIGHT;
  return (
    <div data-slot="rate-limit-planner-scale" aria-hidden="true">
      <span data-limit="true" style={{ top: `${limitY}px` }}>
        {formatValue(firstLimit)}
      </span>
      <span style={{ top: `${bufferY}px` }}>{formatValue(firstLimit * buffer)}</span>
    </div>
  );
}

function resolveHoverRel(event: React.PointerEvent<HTMLDivElement>): number {
  const rect = event.currentTarget.getBoundingClientRect();
  const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / Math.max(1, rect.width)));
  return Math.round((ratio * DAY_MINUTES) / SAMPLE_STEP) * SAMPLE_STEP;
}

interface RateLimitChartProps {
  profile: DayLoadProfile;
  buffer: number;
  startHour: number;
  now?: number;
  checkpoint?: RateLimitCheckpoint;
  previewTotal?: readonly number[] | null;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

function RateLimitChart(props: RateLimitChartProps) {
  const { profile, buffer, startHour, now, checkpoint, previewTotal, labels, formatValue } = props;
  const uid = useId();
  const chartRef = useRef<HTMLDivElement | null>(null);
  const width = useChartWidth(chartRef);
  const [hoverRel, setHoverRel] = useState<number | null>(null);
  const nowRel = now !== undefined ? toWindowRel(now, startHour) : null;
  const cpRel = checkpoint ? toWindowRel(checkpoint.at, startHour) : null;
  const firstLimit = profile.limitSeries[0] ?? profile.baseLimit;
  const sharedPlot = { profile, nowRel, cpRel, hoverRel, width };

  return (
    <>
      <div data-slot="rate-limit-planner-row" className="h-[132px]">
        <ChartScaleMarks
          firstLimit={firstLimit}
          buffer={buffer}
          maxY={profile.maxY}
          formatValue={formatValue}
        />
        <div
          ref={chartRef}
          data-slot="rate-limit-planner-chart"
          onPointerMove={(e) => setHoverRel(resolveHoverRel(e))}
          onPointerLeave={() => setHoverRel(null)}
        >
          <RateLimitChartSvg
            uid={uid}
            buffer={buffer}
            previewTotal={previewTotal}
            {...sharedPlot}
          />
          <ChartPlotOverlays
            startHour={startHour}
            checkpoint={checkpoint}
            labels={labels}
            formatValue={formatValue}
            {...sharedPlot}
          />
        </div>
      </div>
      <ChartAxisRow startHour={startHour} />
    </>
  );
}
function SpreadWaveGlyph() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 11.5c1.6 0 2-6 3.5-6s1.9 6 3.5 6 1.9-6 3.5-6" />
      <path d="M2.5 13.5h11" />
    </svg>
  );
}

function buildBadgeLabel(
  status: "ok" | "close" | "over",
  peakRatio: number,
  firstOver: { startRel: number; endRel: number } | undefined,
  startHour: number,
  labels: RateLimitPlannerLabels,
): string {
  const pct = Math.round(peakRatio * 100);
  if (status === "over" && firstOver) {
    const from = formatClockMinutes(fromWindowRel(firstOver.startRel, startHour));
    const to = formatClockMinutes(fromWindowRel(firstOver.endRel, startHour));
    return labels.badgeOver(from, to);
  }
  if (status === "close") return labels.badgeClose(pct);
  return labels.badgeOk(pct);
}

interface HeaderProps {
  titleId: string;
  title: ReactNode;
  showMetrics: boolean;
  runCount: number;
  totalTokens: number;
  baseLimit: number;
  metric: RateLimitMetric;
  avgUtilization: number;
  costPerMillionTokens?: number;
  status: "ok" | "close" | "over";
  badgeText: string;
  hasMovable: boolean;
  canUndo: boolean;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
  onUndo: () => void;
  onSpreadOut: () => void;
  onPreviewSpread: (active: boolean) => void;
}

function HeaderActions(props: HeaderProps) {
  const { labels } = props;
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <span
        data-testid="rate-limit-badge"
        data-slot="rate-limit-planner-badge"
        data-state={props.status === "ok" ? undefined : props.status}
      >
        {props.badgeText}
      </span>
      {props.canUndo && (
        <button type="button" data-slot="rate-limit-planner-undo" onClick={props.onUndo}>
          <Undo2 className="size-3.5" aria-hidden="true" />
          <span>{labels.undo}</span>
        </button>
      )}
      <button
        type="button"
        data-slot="rate-limit-planner-spread"
        disabled={!props.hasMovable}
        onClick={props.onSpreadOut}
        onPointerEnter={() => props.onPreviewSpread(true)}
        onPointerLeave={() => props.onPreviewSpread(false)}
        onFocus={() => props.onPreviewSpread(true)}
        onBlur={() => props.onPreviewSpread(false)}
      >
        <SpreadWaveGlyph />
        <span>{labels.spreadOut}</span>
      </button>
    </div>
  );
}

function RateLimitPlannerHeader(props: HeaderProps) {
  const { labels, formatValue } = props;
  const costText =
    props.costPerMillionTokens !== undefined
      ? labels.costEstimate(
          formatPlannerCost((props.totalTokens / 1_000_000) * props.costPerMillionTokens),
          Math.round(props.avgUtilization * 100),
        )
      : "";
  const unit = labels.metricShortUnits[props.metric];

  return (
    <div data-slot="rate-limit-planner-head">
      <div className="min-w-0">
        <h3 id={props.titleId} data-slot="rate-limit-planner-title">
          {props.title}
        </h3>
        {props.showMetrics && (
          <p className="mt-0.5 text-[12px] leading-[18px]" style={{ color: "var(--rlp-muted)" }}>
            {labels.summaryLine(
              props.runCount,
              formatTokensCompact(props.totalTokens),
              formatValue(props.baseLimit),
              unit,
            )}
            {costText}
          </p>
        )}
      </div>
      {props.showMetrics && <HeaderActions {...props} />}
    </div>
  );
}

interface FooterProps {
  verdictId: string;
  text: string;
  fixRunId: string | null;
  fixStart: number | null;
  altPoolId: string | null;
  altPoolLabel: string | null;
  labels: RateLimitPlannerLabels;
  onApplyFix: (id: string, start: number) => void;
  onSwitchPool: (id: string, poolId: string) => void;
  onPreviewFix: (active: boolean) => void;
  onPreviewPool: (active: boolean) => void;
}

function RateLimitPlannerFooter(props: FooterProps) {
  const { labels } = props;
  return (
    <div data-slot="rate-limit-planner-foot">
      <p
        id={props.verdictId}
        data-testid="rate-limit-verdict"
        aria-live="polite"
        className="m-0 min-w-0 text-[12.5px] leading-[18px]"
      >
        {props.text}
      </p>
      {props.fixRunId && (props.fixStart !== null || props.altPoolId) && (
        <div className="flex flex-none items-center gap-2">
          {props.altPoolId && props.altPoolLabel && (
            <button
              type="button"
              data-slot="rate-limit-planner-alt"
              onClick={() => props.onSwitchPool(props.fixRunId!, props.altPoolId!)}
              onPointerEnter={() => props.onPreviewPool(true)}
              onPointerLeave={() => props.onPreviewPool(false)}
              onFocus={() => props.onPreviewPool(true)}
              onBlur={() => props.onPreviewPool(false)}
            >
              {labels.switchPoolTo(props.altPoolLabel)}
            </button>
          )}
          {props.fixStart !== null && (
            <button
              type="button"
              data-slot="rate-limit-planner-fix"
              onClick={() => props.onApplyFix(props.fixRunId!, props.fixStart!)}
              onPointerEnter={() => props.onPreviewFix(true)}
              onPointerLeave={() => props.onPreviewFix(false)}
              onFocus={() => props.onPreviewFix(true)}
              onBlur={() => props.onPreviewFix(false)}
            >
              {labels.moveTo(formatClockMinutes(props.fixStart))}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
interface PoolTabSummary {
  id: string;
  label: string;
  peakPct: number;
  over: boolean;
}

interface MetricTabSummary {
  metric: RateLimitMetric;
  label: string;
  over: boolean;
}

interface RateLimitControlsBarProps {
  poolTabs: readonly PoolTabSummary[];
  activePoolId: string | null;
  onSelectPool: (id: string) => void;
  metricTabs: readonly MetricTabSummary[];
  activeMetric: RateLimitMetric;
  onSelectMetric: (metric: RateLimitMetric) => void;
  showDayToggle: boolean;
  today: "weekdays" | "weekend";
  onSelectToday: (day: "weekdays" | "weekend") => void;
  capacityScales?: readonly number[];
  capacityScale: number;
  onSelectScale: (scale: number) => void;
  labels: RateLimitPlannerLabels;
}

function PoolSegmented({
  poolTabs,
  activePoolId,
  labels,
  onSelectPool,
}: Pick<RateLimitControlsBarProps, "poolTabs" | "activePoolId" | "labels" | "onSelectPool">) {
  if (poolTabs.length < 2) return null;
  return (
    <fieldset
      data-slot="rate-limit-planner-seg"
      aria-label={labels.poolGroup}
      className="m-0 border-0"
    >
      {poolTabs.map((pool) => (
        <button
          key={pool.id}
          type="button"
          aria-pressed={activePoolId === pool.id}
          onClick={() => onSelectPool(pool.id)}
        >
          <span>{pool.label}</span>
          <span className="opacity-65">{pool.peakPct}%</span>
          {pool.over && (
            <>
              <i data-slot="rate-limit-planner-dot" aria-hidden="true" />
              <span className="sr-only">{labels.overSrOnly}</span>
            </>
          )}
        </button>
      ))}
    </fieldset>
  );
}

function MetricSegmented({
  metricTabs,
  activeMetric,
  labels,
  onSelectMetric,
}: Pick<RateLimitControlsBarProps, "metricTabs" | "activeMetric" | "labels" | "onSelectMetric">) {
  if (metricTabs.length < 2) return null;
  return (
    <fieldset
      data-slot="rate-limit-planner-seg"
      aria-label={labels.metricGroup}
      className="m-0 border-0"
    >
      {metricTabs.map((item) => (
        <button
          key={item.metric}
          type="button"
          aria-pressed={activeMetric === item.metric}
          onClick={() => onSelectMetric(item.metric)}
        >
          <span>{item.label}</span>
          {item.over && (
            <>
              <i data-slot="rate-limit-planner-dot" aria-hidden="true" />
              <span className="sr-only">{labels.overSrOnly}</span>
            </>
          )}
        </button>
      ))}
    </fieldset>
  );
}

function DaySegmented({
  today,
  labels,
  onSelectToday,
}: {
  today: "weekdays" | "weekend";
  labels: RateLimitPlannerLabels;
  onSelectToday: (day: "weekdays" | "weekend") => void;
}) {
  return (
    <fieldset
      data-slot="rate-limit-planner-seg"
      aria-label={labels.dayGroup}
      className="m-0 border-0"
    >
      <button
        type="button"
        aria-pressed={today === "weekdays"}
        onClick={() => onSelectToday("weekdays")}
      >
        {labels.weekdays}
      </button>
      <button
        type="button"
        aria-pressed={today === "weekend"}
        onClick={() => onSelectToday("weekend")}
      >
        {labels.weekend}
      </button>
    </fieldset>
  );
}

function ScaleSegmented({
  capacityScales,
  capacityScale,
  labels,
  onSelectScale,
}: {
  capacityScales: readonly number[];
  capacityScale: number;
  labels: RateLimitPlannerLabels;
  onSelectScale: (scale: number) => void;
}) {
  return (
    <fieldset
      data-slot="rate-limit-planner-seg"
      aria-label={labels.scaleGroup}
      className="m-0 border-0"
    >
      {capacityScales.map((scale) => (
        <button
          key={scale}
          type="button"
          aria-pressed={capacityScale === scale}
          onClick={() => onSelectScale(scale)}
        >
          {scale}×
        </button>
      ))}
    </fieldset>
  );
}

function DayAndScaleControls({
  showDayToggle,
  today,
  onSelectToday,
  capacityScales,
  capacityScale,
  onSelectScale,
  labels,
}: Pick<
  RateLimitControlsBarProps,
  | "showDayToggle"
  | "today"
  | "onSelectToday"
  | "capacityScales"
  | "capacityScale"
  | "onSelectScale"
  | "labels"
>) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {showDayToggle && (
        <DaySegmented today={today} labels={labels} onSelectToday={onSelectToday} />
      )}
      {capacityScales && capacityScales.length > 1 && (
        <ScaleSegmented
          capacityScales={capacityScales}
          capacityScale={capacityScale}
          labels={labels}
          onSelectScale={onSelectScale}
        />
      )}
    </div>
  );
}

function RateLimitControlsBar(props: RateLimitControlsBarProps) {
  const hasAny =
    props.poolTabs.length > 1 ||
    props.metricTabs.length > 1 ||
    props.showDayToggle ||
    Boolean(props.capacityScales && props.capacityScales.length > 1);
  if (!hasAny) return null;

  return (
    <div data-slot="rate-limit-planner-ctrl">
      <div className="flex flex-wrap items-center gap-2">
        <PoolSegmented
          poolTabs={props.poolTabs}
          activePoolId={props.activePoolId}
          labels={props.labels}
          onSelectPool={props.onSelectPool}
        />
        <MetricSegmented
          metricTabs={props.metricTabs}
          activeMetric={props.activeMetric}
          labels={props.labels}
          onSelectMetric={props.onSelectMetric}
        />
      </div>
      <DayAndScaleControls
        showDayToggle={props.showDayToggle}
        today={props.today}
        onSelectToday={props.onSelectToday}
        capacityScales={props.capacityScales}
        capacityScale={props.capacityScale}
        onSelectScale={props.onSelectScale}
        labels={props.labels}
      />
    </div>
  );
}
type PreviewMode = null | "spread" | "fix" | "pool";

function allocateNextRunId(runs: readonly PlannedRun[]): string {
  const used = new Set(runs.map((r) => r.id));
  let seq = 1;
  while (used.has(`run-${seq}`)) seq += 1;
  return `run-${seq}`;
}

function createDefaultRun(
  id: string,
  name: string,
  limit: number,
  startHour: number,
  now: number | undefined,
  poolId: string | null,
): PlannedRun {
  const start =
    now !== undefined
      ? fromWindowRel(toWindowRel(now, startHour), startHour)
      : startHour * 60 + 180;
  return {
    id,
    name,
    start,
    peak: Math.max(10_000, Math.round(limit * 0.5)),
    rise: 30,
    halfLife: 45,
    ...(poolId ? { pool: poolId } : {}),
  };
}

function computePoolTabs(
  plan: RateLimitPlannerData,
  todayRuns: readonly PlannedRun[],
  activeMetric: RateLimitMetric,
  startHour: number,
  capacityScale: number,
): PoolTabSummary[] {
  return (plan.pools ?? []).map((pool) => {
    const pRuns = filterRunsByPool(todayRuns, plan.pools, pool.id);
    const prof = computeDayProfile({
      runs: pRuns,
      selectedId: null,
      limit: pool.limit,
      buffer: pool.buffer ?? plan.buffer ?? 0.8,
      startHour,
      now: plan.now,
      metric: activeMetric,
      capacityScale,
    });
    return {
      id: pool.id,
      label: pool.label,
      peakPct: Math.round(prof.peakRatio * 100),
      over: prof.status === "over",
    };
  });
}

function computeMetricTabs(
  plan: RateLimitPlannerData,
  activeRuns: readonly PlannedRun[],
  poolLimit: number,
  poolBuffer: number,
  startHour: number,
  capacityScale: number,
  labels: RateLimitPlannerLabels,
): MetricTabSummary[] {
  return listEnabledMetrics(plan.metrics).map((metric) => {
    const bound = resolveMetricBound(metric, poolLimit, poolBuffer, plan.metrics);
    const prof = computeDayProfile({
      runs: activeRuns,
      selectedId: null,
      limit: bound.limit,
      buffer: bound.buffer,
      startHour,
      now: plan.now,
      metric,
      limitSchedule: plan.limitSchedule,
      capacityScale,
    });
    return { metric, label: labels.metricLabels[metric], over: prof.status === "over" };
  });
}

function computePreviewProfile(
  previewMode: PreviewMode,
  activeRuns: readonly PlannedRun[],
  verdict: VerdictInfo,
  selectedId: string | null,
  ctx: ScheduleContext,
  palette?: readonly string[],
): DayLoadProfile | null {
  if (!previewMode) return null;
  let nextRuns: PlannedRun[] | null = null;
  if (previewMode === "spread") nextRuns = spreadOutRuns(activeRuns, ctx);
  else if (previewMode === "fix" && verdict.fixRunId && verdict.fixStart !== null) {
    nextRuns = activeRuns.map((r) =>
      r.id === verdict.fixRunId ? { ...r, start: verdict.fixStart! } : r,
    );
  } else if (previewMode === "pool" && verdict.fixRunId) {
    nextRuns = activeRuns.filter((r) => r.id !== verdict.fixRunId);
  }
  if (!nextRuns) return null;
  return computeDayProfile({
    runs: nextRuns,
    selectedId,
    limit: ctx.limit,
    buffer: ctx.buffer,
    startHour: ctx.startHour,
    now: ctx.now,
    metric: ctx.metric,
    limitSchedule: ctx.limitSchedule,
    blackoutWindows: ctx.blackoutWindows,
    capacityScale: ctx.capacityScale,
    palette,
  });
}

interface PlannerDerivedInput {
  plan: RateLimitPlannerData;
  allRuns: readonly PlannedRun[];
  selected?: string;
  palette?: readonly string[];
  today: "weekdays" | "weekend";
  activeMetric: RateLimitMetric;
  activePoolId: string | null;
  capacityScale: number;
  internalSel: string | null;
  previewMode: PreviewMode;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

function resolveSelectedId(
  controlled: string | undefined,
  internal: string | null,
  activeRuns: readonly PlannedRun[],
): string | null {
  if (controlled !== undefined) return controlled;
  if (internal && activeRuns.some((r) => r.id === internal)) return internal;
  return activeRuns[0]?.id ?? null;
}

function resolvePoolLimitBuffer(plan: RateLimitPlannerData, activePoolId: string | null) {
  const pool = plan.pools?.find((p) => p.id === activePoolId);
  return {
    poolLimit: pool?.limit ?? plan.limit,
    poolBuffer: pool?.buffer ?? plan.buffer ?? 0.8,
  };
}

function resolveActiveSlice(input: PlannerDerivedInput) {
  const { plan, allRuns, selected, today, activeMetric, activePoolId, capacityScale, internalSel } =
    input;
  const startHour = plan.startHour ?? 6;
  const todayRuns = filterRunsForToday(allRuns, today);
  const activeRuns = filterRunsByPool(todayRuns, plan.pools, activePoolId);
  const { poolLimit, poolBuffer } = resolvePoolLimitBuffer(plan, activePoolId);
  const bound = resolveMetricBound(activeMetric, poolLimit, poolBuffer, plan.metrics);
  const selectedId = resolveSelectedId(selected, internalSel, activeRuns);
  const ctx: ScheduleContext = {
    limit: bound.limit,
    buffer: bound.buffer,
    startHour,
    now: plan.now,
    metric: activeMetric,
    metrics: plan.metrics,
    limitSchedule: plan.limitSchedule,
    blackoutWindows: plan.blackoutWindows,
    capacityScale,
  };
  return { startHour, todayRuns, activeRuns, poolLimit, poolBuffer, bound, selectedId, ctx };
}

function buildDerivedTabs(input: PlannerDerivedInput, s: ReturnType<typeof resolveActiveSlice>) {
  return {
    poolTabs: computePoolTabs(
      input.plan,
      s.todayRuns,
      input.activeMetric,
      s.startHour,
      input.capacityScale,
    ),
    metricTabs: computeMetricTabs(
      input.plan,
      s.activeRuns,
      s.poolLimit,
      s.poolBuffer,
      s.startHour,
      input.capacityScale,
      input.labels,
    ),
  };
}

function buildActiveProfile(input: PlannerDerivedInput, s: ReturnType<typeof resolveActiveSlice>) {
  return computeDayProfile({
    runs: s.activeRuns,
    selectedId: s.selectedId,
    limit: s.bound.limit,
    buffer: s.bound.buffer,
    startHour: s.startHour,
    now: input.plan.now,
    actual: input.plan.actual,
    metric: input.activeMetric,
    limitSchedule: input.plan.limitSchedule,
    blackoutWindows: input.plan.blackoutWindows,
    capacityScale: input.capacityScale,
    palette: input.palette,
  });
}

function computePlannerDerived(input: PlannerDerivedInput) {
  const s = resolveActiveSlice(input);
  const profile = buildActiveProfile(input, s);
  const verdict = buildPlannerVerdict({
    runs: s.activeRuns,
    allTodayRuns: s.todayRuns,
    profile,
    selectedId: s.selectedId,
    pools: input.plan.pools,
    activePoolId: input.activePoolId,
    checkpoint: input.plan.checkpoint,
    ctx: s.ctx,
    labels: input.labels,
    formatValue: input.formatValue,
  });
  const previewProfile = computePreviewProfile(
    input.previewMode,
    s.activeRuns,
    verdict,
    s.selectedId,
    s.ctx,
    input.palette,
  );
  return {
    ...s,
    buffer: s.bound.buffer,
    profile,
    verdict,
    previewProfile,
    tabs: buildDerivedTabs(input, s),
  };
}
function parseTimeToMinutes(value: string, fallback: number): number {
  const parts = value.split(":");
  if (parts.length !== 2) return fallback;
  const h = Number(parts[0]);
  const m = Number(parts[1]);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return fallback;
  return (((h * 60 + m) % 1440) + 1440) % 1440;
}

interface NumberUnitFieldProps {
  label: string;
  value: number;
  min: number;
  step: number;
  unit: string;
  paddingRight: string;
  onCommit: (next: number) => void;
}

function NumberUnitField(props: NumberUnitFieldProps) {
  return (
    <label data-slot="rate-limit-planner-field" className="grid gap-1">
      <span className="text-[11px] font-medium" style={{ color: "var(--rlp-muted)" }}>
        {props.label}
      </span>
      <span className="relative block">
        <input
          type="number"
          min={props.min}
          step={props.step}
          value={props.value}
          style={{ paddingRight: props.paddingRight }}
          onChange={(e) => {
            const v = Number(e.target.value);
            if (Number.isFinite(v) && v >= props.min) props.onCommit(Math.round(v));
          }}
        />
        <i className="pointer-events-none absolute top-0 right-2 text-[11px] leading-[28px] not-italic opacity-55">
          {props.unit}
        </i>
      </span>
    </label>
  );
}

function RunMetricFields({
  run,
  metrics,
  labels,
  onChange,
}: {
  run: PlannedRun;
  metrics?: RateLimitMetricsConfig;
  labels: RateLimitPlannerLabels;
  onChange: (patch: Partial<PlannedRun>) => void;
}) {
  return (
    <>
      {metrics?.rpm && (
        <NumberUnitField
          label={labels.fieldRpm}
          value={run.rpm ?? Math.max(1, Math.round(run.peak / 1200))}
          min={1}
          step={5}
          unit={labels.metricShortUnits.rpm}
          paddingRight="34px"
          onCommit={(rpm) => onChange({ rpm })}
        />
      )}
      {metrics?.concurrency && (
        <NumberUnitField
          label={labels.fieldConcurrency}
          value={run.concurrency ?? Math.max(1, Math.round(run.peak / 6000))}
          min={1}
          step={1}
          unit={labels.metricShortUnits.concurrency}
          paddingRight="34px"
          onCommit={(concurrency) => onChange({ concurrency })}
        />
      )}
    </>
  );
}

function RunRoutingFields({
  run,
  pools,
  labels,
  onChange,
}: {
  run: PlannedRun;
  pools?: readonly RateLimitPool[];
  labels: RateLimitPlannerLabels;
  onChange: (patch: Partial<PlannedRun>) => void;
}) {
  return (
    <>
      {pools && pools.length > 1 && (
        <label data-slot="rate-limit-planner-field" className="grid gap-1">
          <span className="text-[11px] font-medium" style={{ color: "var(--rlp-muted)" }}>
            {labels.fieldPool}
          </span>
          <select
            value={run.pool ?? pools[0]?.id ?? ""}
            onChange={(e) => onChange({ pool: e.target.value })}
          >
            {pools.map((pool) => (
              <option key={pool.id} value={pool.id}>
                {pool.label}
              </option>
            ))}
          </select>
        </label>
      )}
      <label data-slot="rate-limit-planner-field" className="grid gap-1">
        <span className="text-[11px] font-medium" style={{ color: "var(--rlp-muted)" }}>
          {labels.fieldPriority}
        </span>
        <select
          value={run.priority ?? "normal"}
          onChange={(e) => onChange({ priority: e.target.value as PlannedRunPriority })}
        >
          <option value="high">{labels.priorityHigh}</option>
          <option value="normal">{labels.priorityNormal}</option>
          <option value="low">{labels.priorityLow}</option>
        </select>
      </label>
    </>
  );
}

interface RunNumericFieldsProps {
  run: PlannedRun;
  locked: boolean;
  pools?: readonly RateLimitPool[];
  metrics?: RateLimitMetricsConfig;
  labels: RateLimitPlannerLabels;
  onChange: (patch: Partial<PlannedRun>) => void;
}

function RunNumericFields(props: RunNumericFieldsProps) {
  const { run, locked, pools, metrics, labels, onChange } = props;
  return (
    <>
      <label data-slot="rate-limit-planner-field" className="grid gap-1">
        <span className="text-[11px] font-medium" style={{ color: "var(--rlp-muted)" }}>
          {labels.fieldStartTime}
        </span>
        <input
          type="time"
          step={300}
          disabled={locked}
          value={formatClockMinutes(run.start)}
          onChange={(e) => onChange({ start: parseTimeToMinutes(e.target.value, run.start) })}
        />
      </label>
      <NumberUnitField
        label={labels.fieldPeakRate}
        value={Math.max(1, Math.round(run.peak / 1000))}
        min={1}
        step={1}
        unit="k / min"
        paddingRight="48px"
        onCommit={(v) => onChange({ peak: v * 1000 })}
      />
      <NumberUnitField
        label={labels.fieldRiseDuration}
        value={run.rise ?? 30}
        min={5}
        step={5}
        unit="min"
        paddingRight="34px"
        onCommit={(rise) => onChange({ rise })}
      />
      <NumberUnitField
        label={labels.fieldHalfLife}
        value={run.halfLife ?? 45}
        min={5}
        step={5}
        unit="min"
        paddingRight="34px"
        onCommit={(halfLife) => onChange({ halfLife })}
      />
      <RunMetricFields run={run} metrics={metrics} labels={labels} onChange={onChange} />
      <RunRoutingFields run={run} pools={pools} labels={labels} onChange={onChange} />
    </>
  );
}

function usePopoverFocusAndDismiss(
  dialogRef: React.RefObject<HTMLDivElement | null>,
  nameRef: React.RefObject<HTMLInputElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    nameRef.current?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!dialogRef.current?.contains(event.target as Node)) onClose();
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [dialogRef, nameRef, onClose]);
}

interface RunSettingsPopoverProps {
  run: PlannedRun;
  locked: boolean;
  pools?: readonly RateLimitPool[];
  metrics?: RateLimitMetricsConfig;
  labels: RateLimitPlannerLabels;
  onChange: (patch: Partial<PlannedRun>) => void;
  onClose: () => void;
}

function PopoverDoneRow({ label, onClose }: { label: string; onClose: () => void }) {
  return (
    <div className="col-span-2 flex justify-end">
      <button
        type="button"
        onClick={onClose}
        className="h-[26px] cursor-pointer rounded-[7px] border-0 px-2.5 text-[12px] font-medium"
        style={{ background: "var(--rlp-btn)", color: "var(--rlp-btn-text)" }}
      >
        {label}
      </button>
    </div>
  );
}

function RunSettingsPopover({
  run,
  locked,
  pools,
  metrics,
  labels,
  onChange,
  onClose,
}: RunSettingsPopoverProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const nameRef = useRef<HTMLInputElement | null>(null);
  usePopoverFocusAndDismiss(dialogRef, nameRef, onClose);

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 弹层容器响应 Esc 关闭设置面板
    <div
      ref={dialogRef}
      data-slot="rate-limit-planner-editor"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 锚定式参数设置浮层使用 role="dialog"
      role="dialog"
      aria-label={labels.editorDialogLabel(run.name)}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          onClose();
        }
      }}
    >
      <label data-slot="rate-limit-planner-field" className="col-span-2 grid gap-1">
        <span className="text-[11px] font-medium" style={{ color: "var(--rlp-muted)" }}>
          {labels.fieldName}
        </span>
        <input
          ref={nameRef}
          type="text"
          value={run.name}
          onChange={(e) => onChange({ name: e.target.value })}
        />
      </label>
      <RunNumericFields
        run={run}
        locked={locked}
        pools={pools}
        metrics={metrics}
        labels={labels}
        onChange={onChange}
      />
      <PopoverDoneRow label={labels.editorDone} onClose={onClose} />
    </div>
  );
}
const DEFAULT_COST_FORMATTER = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const defaultFormatPlannerValue = (value: number): string => formatRateCompact(value);

const formatPlannerCost = (amount: number): string => DEFAULT_COST_FORMATTER.format(amount);

const DEFAULT_RATE_LIMIT_PLANNER_LABELS: RateLimitPlannerLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  defaultTitle: "限流排期",
  newRunName: "新任务",
  summaryLine: (runCount, totalTokens, baseLimit, unit) =>
    `${runCount} 个任务 · ${totalTokens} tokens · ${baseLimit} ${unit}`,
  costEstimate: (amount, avgUtilizationPct) => ` · 预估 $${amount} · 均值 ${avgUtilizationPct}%`,
  badgeOver: (from, to) => `超出上限 · ${from}–${to}`,
  badgeClose: (peakPct) => `接近上限 · 峰值 ${peakPct}%`,
  badgeOk: (peakPct) => `正常裕度 · 峰值 ${peakPct}%`,
  undo: "撤销",
  spreadOut: "错峰排期",
  poolGroup: "配额池",
  metricGroup: "限流维度",
  dayGroup: "日历视角",
  scaleGroup: "限额倍率模拟",
  weekdays: "工作日",
  weekend: "周末",
  overSrOnly: "超限",
  metricLabels: { tpm: "TPM", rpm: "RPM", concurrency: "并发" },
  metricUnits: { tpm: "tokens/min", rpm: "req/min", concurrency: "路并发" },
  metricShortUnits: { tpm: "/ min", rpm: "rpm", concurrency: "并发" },
  lanesGroup: "已排期任务",
  running: "运行中",
  pinned: "已锁定",
  priorityHighShort: "高",
  priorityLowShort: "低",
  lockRun: (name) => `锁定 ${name}`,
  unlockRun: (name) => `解锁 ${name}`,
  lockTitle: "锁定时间",
  unlockTitle: "取消锁定",
  removeRun: (name) => `移除 ${name}`,
  removeTitle: "移除",
  editRun: (name) => `编辑 ${name}`,
  editTitle: "编辑",
  addRun: "添加任务",
  sliderValueText: (name, start, peak, unit) => `${name}，开始于 ${start}，峰值 ${peak} ${unit}`,
  editorDialogLabel: (name) => `编辑 ${name}`,
  fieldName: "名称",
  fieldStartTime: "开始时间",
  fieldPeakRate: "峰值速率",
  fieldRiseDuration: "爬坡时长",
  fieldHalfLife: "半衰期",
  fieldRpm: "请求速率",
  fieldConcurrency: "并发槽位",
  fieldPool: "配额池",
  fieldPriority: "优先级",
  priorityHigh: "高优先级",
  priorityNormal: "标准",
  priorityLow: "低优先级",
  editorDone: "完成",
  nowFlag: (time) => `现在 ${time}`,
  peakFlag: (value, time) => `峰值 ${value} · ${time}`,
  blackoutShort: "禁排",
  moveTo: (time) => `移至 ${time}`,
  switchPoolTo: (poolLabel) => `转至 ${poolLabel}`,
  verdictEmpty: "点击“添加任务”以规划当日速率负载。",
  verdictActualAligned: "与计划基本一致",
  verdictActualHigher: "高于计划",
  verdictActualLower: "低于计划",
  verdictActualNote: (measured, trend) => `当前实测 ${measured} tokens/min，${trend}。`,
  verdictSuggestion: (name, overTime, actions) =>
    `${name} 在 ${overTime} 超出限流上限，${actions} 可平稳运行。`,
  verdictSuggestionJoin: " 或 ",
  verdictOverFallback: (actualNote, overTime, limit, unit) =>
    `${actualNote}在 ${overTime} 超出 ${limit} ${unit} 上限，可点击“错峰排期”重新分配。`,
  verdictCheckpoint: (actualNote, peakPct, at, label, load, unit) =>
    `${actualNote}全天峰值 ${peakPct}%，${at} ${label}时负载约 ${load} ${unit}。`,
  verdictSafe: (actualNote, peak, unit, peakPct) =>
    `${actualNote}全天峰值 ${peak} ${unit}（占上限 ${peakPct}%），所有任务处于安全裕度内。`,
};

function mergeRateLimitPlannerLabels(
  labels?: Partial<RateLimitPlannerLabels>,
): RateLimitPlannerLabels {
  if (!labels) return DEFAULT_RATE_LIMIT_PLANNER_LABELS;
  return {
    ...DEFAULT_RATE_LIMIT_PLANNER_LABELS,
    ...labels,
    metricLabels: { ...DEFAULT_RATE_LIMIT_PLANNER_LABELS.metricLabels, ...labels.metricLabels },
    metricUnits: { ...DEFAULT_RATE_LIMIT_PLANNER_LABELS.metricUnits, ...labels.metricUnits },
    metricShortUnits: {
      ...DEFAULT_RATE_LIMIT_PLANNER_LABELS.metricShortUnits,
      ...labels.metricShortUnits,
    },
  };
}
interface RunLaneRowProps {
  layout: ComputedRunLayout;
  previewLayout?: ComputedRunLayout;
  selected: boolean;
  editing: boolean;
  metric: RateLimitMetric;
  startHour: number;
  minRel: number;
  verdictId: string;
  pinnable: boolean;
  pools?: readonly RateLimitPool[];
  metrics?: RateLimitMetricsConfig;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
  onSelect: () => void;
  onPatchRun: (patch: Partial<PlannedRun>) => void;
  onToggleEdit: () => void;
  onCloseEdit: () => void;
  onRemove: () => void;
}

function RunLaneActions(props: RunLaneRowProps) {
  const { layout, editing, pinnable, labels } = props;
  const editBtnRef = useRef<HTMLButtonElement | null>(null);
  const { run, locked, running, pinned } = layout;
  const closeAndFocus = () => {
    props.onCloseEdit();
    window.requestAnimationFrame(() => editBtnRef.current?.focus());
  };
  return (
    <>
      <RunLaneTools
        runName={run.name}
        editing={editing}
        running={running}
        pinned={pinned}
        showPin={pinnable || pinned}
        labels={labels}
        editBtnRef={editBtnRef}
        onTogglePin={() => props.onPatchRun({ pinned: !pinned })}
        onRemove={props.onRemove}
        onToggleEdit={props.onToggleEdit}
      />
      {editing && (
        <RunSettingsPopover
          run={run}
          locked={locked}
          pools={props.pools}
          metrics={props.metrics}
          labels={labels}
          onChange={props.onPatchRun}
          onClose={closeAndFocus}
        />
      )}
    </>
  );
}

function RunLaneSlot(props: RunLaneRowProps) {
  return (
    <div data-slot="rate-limit-planner-slot">
      <LaneSlotOverlays layout={props.layout} previewLayout={props.previewLayout} />
      <RunSliderBar
        layout={props.layout}
        selected={props.selected}
        metric={props.metric}
        startHour={props.startHour}
        minRel={props.minRel}
        maxRel={DAY_MINUTES - 60}
        verdictId={props.verdictId}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelect={props.onSelect}
        onMoveStart={(start) => props.onPatchRun({ start })}
        onOpenEdit={props.onToggleEdit}
        onRemove={props.onRemove}
      />
      <RunLaneActions {...props} />
    </div>
  );
}

function RunLaneRow(props: RunLaneRowProps) {
  const { layout, selected, editing, labels } = props;
  return (
    <div
      data-slot="rate-limit-planner-lane"
      data-lane-id={layout.run.id}
      data-on={selected ? "true" : undefined}
      data-locked={layout.locked ? "true" : undefined}
      data-editing={editing ? "true" : undefined}
      style={{ "--k": layout.color } as CSSProperties}
    >
      <RunLaneWho layout={layout} selected={selected} labels={labels} />
      <RunLaneSlot {...props} />
    </div>
  );
}

interface RateLimitLanesProps {
  runLayouts: readonly ComputedRunLayout[];
  previewLayouts?: readonly ComputedRunLayout[] | null;
  selectedId: string | null;
  editingId: string | null;
  metric: RateLimitMetric;
  startHour: number;
  now?: number;
  checkpoint?: RateLimitCheckpoint;
  verdictId: string;
  pinnable: boolean;
  pools?: readonly RateLimitPool[];
  metrics?: RateLimitMetricsConfig;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
  onSelect: (id: string) => void;
  onPatchRun: (id: string, patch: Partial<PlannedRun>) => void;
  onSetEditing: (id: string | null) => void;
  onRemoveRun: (id: string) => void;
  onAddRun: () => void;
}

function RateLimitLanes(props: RateLimitLanesProps) {
  const { runLayouts, previewLayouts, selectedId, editingId, startHour, now, checkpoint, labels } =
    props;
  const nowRel = now !== undefined ? toWindowRel(now, startHour) : null;
  const cpRel = checkpoint ? toWindowRel(checkpoint.at, startHour) : null;
  const previewMap = previewLayouts
    ? new Map(previewLayouts.map((item) => [item.run.id, item]))
    : null;

  return (
    <fieldset
      data-slot="rate-limit-planner-lanes"
      aria-label={labels.lanesGroup}
      className="m-0 border-0 p-0"
    >
      <LaneTrackGuides nowRel={nowRel} cpRel={cpRel} />
      {runLayouts.map((layout) => (
        <RunLaneRow
          key={layout.run.id}
          layout={layout}
          previewLayout={previewMap?.get(layout.run.id)}
          selected={selectedId === layout.run.id}
          editing={editingId === layout.run.id}
          metric={props.metric}
          startHour={startHour}
          minRel={nowRel ?? 0}
          verdictId={props.verdictId}
          pinnable={props.pinnable}
          pools={props.pools}
          metrics={props.metrics}
          labels={labels}
          formatValue={props.formatValue}
          onSelect={() => props.onSelect(layout.run.id)}
          onPatchRun={(patch) => props.onPatchRun(layout.run.id, patch)}
          onToggleEdit={() =>
            props.onSetEditing(editingId === layout.run.id ? null : layout.run.id)
          }
          onCloseEdit={() => props.onSetEditing(null)}
          onRemove={() => props.onRemoveRun(layout.run.id)}
        />
      ))}
      <AddRunRow label={labels.addRun} onAddRun={props.onAddRun} />
    </fieldset>
  );
}
interface OverflowWindow {
  startRel: number;
  endRel: number;
}

interface BarOverSlice {
  leftPct: number;
  widthPct: number;
}

interface ComputedRunLayout {
  run: PlannedRun;
  color: string;
  relStart: number;
  span: number;
  leftPct: number;
  widthPct: number;
  running: boolean;
  pinned: boolean;
  locked: boolean;
  windowBounds: { leftPct: number; widthPct: number } | null;
  overSlices: BarOverSlice[];
}

interface HoverContributor {
  id: string;
  name: string;
  color: string;
  rate: number;
  sharePct: number;
}

interface DayLoadProfile {
  metric: RateLimitMetric;
  total: number[];
  selected: number[];
  limitSeries: number[];
  baseLimit: number;
  actualSamples: number[] | null;
  blackoutSpans: RelativeSpan[];
  peakValue: number;
  peakRel: number;
  peakRatio: number;
  avgUtilization: number;
  maxY: number;
  totalTokens: number;
  overflowWindows: OverflowWindow[];
  status: "ok" | "close" | "over";
  runLayouts: ComputedRunLayout[];
}

function computeRunSpan(run: PlannedRun): number {
  const rise = safeNumber(run.rise, 30, 1);
  const halfLife = safeNumber(run.halfLife, 45, 5);
  return Math.min(DAY_MINUTES - 30, Math.max(45, Math.round(rise + halfLife * 2.2)));
}

function evaluateRunLoadAt(
  run: PlannedRun,
  relMinute: number,
  startHour: number,
  metric: RateLimitMetric = "tpm",
): number {
  const peak = resolveRunPeakForMetric(run, metric);
  const rise = safeNumber(run.rise, 30, 1);
  const halfLife = safeNumber(run.halfLife, 45, 5);
  const relStart = toWindowRel(run.start, startHour);
  const dt = relMinute - relStart;
  if (dt <= 0) return 0;
  if (dt <= rise) return peak * (0.5 - 0.5 * Math.cos((Math.PI * dt) / rise));
  return peak * 0.5 ** ((dt - rise) / halfLife);
}

function filterRunsForToday(
  runs: readonly PlannedRun[],
  today: "weekdays" | "weekend",
): PlannedRun[] {
  return runs.filter((run) => !run.days || run.days === "daily" || run.days === today);
}

function collectOverflowWindows(
  total: readonly number[],
  limitSeries: readonly number[],
): OverflowWindow[] {
  const windows: OverflowWindow[] = [];
  let start: number | null = null;
  for (let i = 0; i < total.length; i += 1) {
    const over = total[i]! > (limitSeries[i] ?? 1);
    if (over && start === null) start = i * SAMPLE_STEP;
    else if (!over && start !== null) {
      windows.push({ startRel: start, endRel: i * SAMPLE_STEP });
      start = null;
    }
  }
  if (start !== null) windows.push({ startRel: start, endRel: DAY_MINUTES });
  return windows;
}

function computeBarOverSlices(
  relStart: number,
  span: number,
  windows: readonly OverflowWindow[],
): BarOverSlice[] {
  const relEnd = relStart + span;
  const slices: BarOverSlice[] = [];
  for (const win of windows) {
    const left = Math.max(relStart, win.startRel);
    const right = Math.min(relEnd, win.endRel);
    if (right <= left) continue;
    slices.push({
      leftPct: ((left - relStart) / span) * 100,
      widthPct: ((right - left) / span) * 100,
    });
  }
  return slices;
}

function sampleActualSeries(
  actual: readonly number[] | undefined,
  nowRel: number | null,
): number[] | null {
  if (!actual || actual.length === 0) return null;
  const endRel = nowRel ?? Math.min(DAY_MINUTES, actual.length);
  const count = Math.max(2, Math.min(SAMPLE_COUNT, Math.floor(endRel / SAMPLE_STEP) + 1));
  const perMinute = actual.length >= endRel && endRel > 0;
  return Array.from({ length: count }, (_, i) => {
    if (perMinute) return safeNumber(actual[Math.min(actual.length - 1, i * SAMPLE_STEP)], 0, 0);
    const pos = count > 1 ? (i / (count - 1)) * (actual.length - 1) : 0;
    const lo = Math.floor(pos);
    const hi = Math.min(actual.length - 1, Math.ceil(pos));
    const v0 = safeNumber(actual[lo], 0, 0);
    const v1 = safeNumber(actual[hi], 0, 0);
    return v0 + (v1 - v0) * (pos - lo);
  });
}

function accumulateDaySeries(
  runs: readonly PlannedRun[],
  selectedId: string | null,
  startHour: number,
  metric: RateLimitMetric,
  limitSeries: readonly number[],
) {
  const total = Array.from({ length: SAMPLE_COUNT }, () => 0);
  const selected = Array.from({ length: SAMPLE_COUNT }, () => 0);
  let totalTokens = 0;
  let peakValue = 0;
  let peakRel = 0;
  let peakRatio = 0;
  let utilSum = 0;

  for (let i = 0; i < SAMPLE_COUNT; i += 1) {
    const minute = i * SAMPLE_STEP;
    let sum = 0;
    let tokenSum = 0;
    for (const run of runs) {
      const val = evaluateRunLoadAt(run, minute, startHour, metric);
      sum += val;
      if (run.id === selectedId) selected[i] = val;
      tokenSum += metric === "tpm" ? val : evaluateRunLoadAt(run, minute, startHour, "tpm");
    }
    total[i] = sum;
    if (i < SAMPLE_COUNT - 1) totalTokens += tokenSum * SAMPLE_STEP;
    const ratio = sum / Math.max(1, limitSeries[i] ?? 1);
    utilSum += ratio;
    if (sum > peakValue) {
      peakValue = sum;
      peakRel = minute;
    }
    if (ratio > peakRatio) peakRatio = ratio;
  }
  return {
    total,
    selected,
    totalTokens,
    peakValue,
    peakRel,
    peakRatio,
    avgUtilization: utilSum / SAMPLE_COUNT,
  };
}

function buildRunLayouts(args: {
  runs: readonly PlannedRun[];
  startHour: number;
  nowRel: number | null;
  overflowWindows: readonly OverflowWindow[];
  palette?: readonly string[];
}): ComputedRunLayout[] {
  const { runs, startHour, nowRel, overflowWindows, palette } = args;
  return runs.map((run, idx) => {
    const relStart = toWindowRel(run.start, startHour);
    const span = Math.max(20, Math.min(computeRunSpan(run), DAY_MINUTES - relStart));
    const running = nowRel !== null && relStart < nowRel;
    const pinned = Boolean(run.pinned);
    const bounds = resolveRunStartBounds(run, startHour, 0, DAY_MINUTES);
    const windowBounds = bounds.hasWindow
      ? {
          leftPct: (bounds.min / DAY_MINUTES) * 100,
          widthPct: ((bounds.max - bounds.min) / DAY_MINUTES) * 100,
        }
      : null;
    return {
      run,
      color: resolveRunColor(run, idx, palette),
      relStart,
      span,
      leftPct: (relStart / DAY_MINUTES) * 100,
      widthPct: (span / DAY_MINUTES) * 100,
      running,
      pinned,
      locked: running || pinned,
      windowBounds,
      overSlices: computeBarOverSlices(relStart, span, overflowWindows),
    };
  });
}

interface DayProfileParams {
  runs: readonly PlannedRun[];
  selectedId: string | null;
  limit: number;
  buffer: number;
  startHour: number;
  now?: number;
  actual?: readonly number[];
  metric?: RateLimitMetric;
  limitSchedule?: readonly RateLimitScheduleSegment[];
  blackoutWindows?: readonly RateLimitBlackoutWindow[];
  capacityScale?: number;
  palette?: readonly string[];
}

function computeDayProfile(params: DayProfileParams): DayLoadProfile {
  const metric = params.metric ?? "tpm";
  const baseLimit = safeNumber(params.limit, 100_000, 1);
  const buffer = Math.min(1, Math.max(0.1, safeNumber(params.buffer, 0.8, 0.1)));
  const limitSeries = buildLimitSeries(
    baseLimit,
    metric === "tpm" ? params.limitSchedule : undefined,
    params.startHour,
    params.capacityScale ?? 1,
  );
  const nowRel = params.now !== undefined ? toWindowRel(params.now, params.startHour) : null;
  const series = accumulateDaySeries(
    params.runs,
    params.selectedId,
    params.startHour,
    metric,
    limitSeries,
  );
  const overflowWindows = collectOverflowWindows(series.total, limitSeries);
  const actualSamples = metric === "tpm" ? sampleActualSeries(params.actual, nowRel) : null;
  const maxY = Math.max(
    Math.max(...limitSeries, baseLimit) * 1.28,
    series.peakValue * 1.14,
    (actualSamples ? Math.max(...actualSamples, 0) : 0) * 1.14,
  );
  const status = overflowWindows.length > 0 ? "over" : series.peakRatio > buffer ? "close" : "ok";
  const blackoutSpans = normalizeBlackoutWindows(params.blackoutWindows, params.startHour);
  const runLayouts = buildRunLayouts({
    runs: params.runs,
    startHour: params.startHour,
    nowRel,
    overflowWindows,
    palette: params.palette,
  });

  return {
    metric,
    ...series,
    limitSeries,
    baseLimit: Math.round(baseLimit * safeNumber(params.capacityScale, 1, 0.25)),
    actualSamples,
    blackoutSpans,
    maxY,
    overflowWindows,
    status,
    runLayouts,
  };
}
const DAY_MINUTES = 1440;
const SAMPLE_STEP = 5;
const SAMPLE_COUNT = DAY_MINUTES / SAMPLE_STEP + 1;

interface RelativeSpan {
  startRel: number;
  endRel: number;
  label?: string;
}

function safeNumber(value: number | undefined, fallback: number, min = 0): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.max(min, value);
}

function toWindowRel(minutesAfterMidnight: number, startHour: number): number {
  const origin = startHour * 60;
  const raw = Math.round(safeNumber(minutesAfterMidnight, origin, 0)) - origin;
  return ((raw % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
}

function fromWindowRel(rel: number, startHour: number): number {
  const abs = Math.round(startHour * 60 + rel);
  return ((abs % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
}

function formatClockMinutes(minutesAfterMidnight: number): string {
  const norm = ((Math.round(minutesAfterMidnight) % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  const hh = String(Math.floor(norm / 60)).padStart(2, "0");
  const mm = String(norm % 60).padStart(2, "0");
  return `${hh}:${mm}`;
}

function formatRateCompact(rate: number): string {
  const safe = Math.max(0, Math.round(rate));
  if (safe >= 1_000_000) return `${(safe / 1_000_000).toFixed(1)}M`;
  if (safe >= 1_000) return `${Math.round(safe / 1_000)}k`;
  return String(safe);
}

function formatTokensCompact(tokens: number): string {
  if (tokens >= 1_000_000) return `${Math.round(tokens / 1_000_000)}M`;
  if (tokens >= 1_000) return `${Math.round(tokens / 1_000)}k`;
  return String(Math.round(tokens));
}

function resolveRunPeakForMetric(run: PlannedRun, metric: RateLimitMetric): number {
  if (metric === "rpm") return safeNumber(run.rpm, Math.max(1, Math.round(run.peak / 1200)), 1);
  if (metric === "concurrency") {
    return safeNumber(run.concurrency, Math.max(1, Math.round(run.peak / 6000)), 1);
  }
  return safeNumber(run.peak, 10_000, 1);
}

function listEnabledMetrics(config?: RateLimitMetricsConfig): RateLimitMetric[] {
  if (!config) return ["tpm"];
  const keys: RateLimitMetric[] = [];
  if (config.tpm) keys.push("tpm");
  if (config.rpm) keys.push("rpm");
  if (config.concurrency) keys.push("concurrency");
  return keys.length > 0 ? keys : ["tpm"];
}

function resolveMetricBound(
  metric: RateLimitMetric,
  fallbackLimit: number,
  fallbackBuffer: number,
  config?: RateLimitMetricsConfig,
): { limit: number; buffer: number } {
  const entry = config?.[metric];
  const limit = safeNumber(entry?.limit, fallbackLimit, 1);
  const buffer = Math.min(1, Math.max(0.1, safeNumber(entry?.buffer, fallbackBuffer, 0.1)));
  return { limit, buffer };
}

function buildLimitSeries(
  baseLimit: number,
  schedule: readonly RateLimitScheduleSegment[] | undefined,
  startHour: number,
  scale = 1,
): number[] {
  const factor = safeNumber(scale, 1, 0.25);
  if (!schedule || schedule.length === 0) {
    const val = Math.round(baseLimit * factor);
    return Array.from({ length: SAMPLE_COUNT }, () => val);
  }
  const points: Array<{ rel: number; limit: number }> = [];
  for (const seg of schedule) {
    const rel = toWindowRel(seg.from, startHour);
    let idx = 0;
    while (idx < points.length && points[idx]!.rel <= rel) idx += 1;
    points.splice(idx, 0, { rel, limit: safeNumber(seg.limit, baseLimit, 1) });
  }
  const initialLimit = points[points.length - 1]?.limit ?? baseLimit;
  return Array.from({ length: SAMPLE_COUNT }, (_, i) => {
    const minute = i * SAMPLE_STEP;
    let current = initialLimit;
    for (const pt of points) {
      if (pt.rel <= minute) current = pt.limit;
    }
    return Math.round(current * factor);
  });
}

function normalizeBlackoutWindows(
  windows: readonly RateLimitBlackoutWindow[] | undefined,
  startHour: number,
): RelativeSpan[] {
  if (!windows || windows.length === 0) return [];
  const out: RelativeSpan[] = [];
  for (const win of windows) {
    const startRel = toWindowRel(win.start, startHour);
    const endRel = toWindowRel(win.end, startHour);
    if (endRel > startRel) {
      out.push({ startRel, endRel, label: win.label });
    } else if (endRel < startRel) {
      out.push({ startRel, endRel: DAY_MINUTES, label: win.label });
      if (endRel > 0) out.push({ startRel: 0, endRel, label: win.label });
    }
  }
  return out;
}

function resolveRunStartBounds(
  run: PlannedRun,
  startHour: number,
  minRel: number,
  maxRel = DAY_MINUTES - 60,
): { min: number; max: number; hasWindow: boolean } {
  if (!run.window) return { min: minRel, max: maxRel, hasWindow: false };
  const wStart = toWindowRel(run.window[0], startHour);
  const wEnd = toWindowRel(run.window[1], startHour);
  if (wEnd <= wStart) return { min: minRel, max: maxRel, hasWindow: false };
  const lo = Math.max(minRel, wStart);
  const hi = Math.max(lo, Math.min(maxRel, wEnd));
  return { min: lo, max: hi, hasWindow: true };
}

const RUN_PALETTE = ["#0190fe", "#a651f0", "#13b3a0", "#ee3e9e", "#f28a2e", "#5fc88a"];

function resolveRunColor(run: PlannedRun, index: number, palette?: readonly string[]): string {
  const colors = palette && palette.length > 0 ? palette : RUN_PALETTE;
  return run.color ?? colors[index % colors.length] ?? "#0190fe";
}

function filterRunsByPool(
  runs: readonly PlannedRun[],
  pools: readonly RateLimitPool[] | undefined,
  activePoolId: string | null,
): PlannedRun[] {
  if (!pools || pools.length === 0 || !activePoolId) return [...runs];
  const fallbackPool = pools[0]?.id;
  return runs.filter((run) => (run.pool ?? fallbackPool) === activePoolId);
}
function computeHoverBreakdown(
  profile: DayLoadProfile,
  hoverRel: number,
  startHour: number,
): HoverContributor[] {
  const items: Array<{ id: string; name: string; color: string; rate: number }> = [];
  let sum = 0;
  for (const layout of profile.runLayouts) {
    const rate = evaluateRunLoadAt(layout.run, hoverRel, startHour, profile.metric);
    if (rate < 0.5) continue;
    sum += rate;
    items.push({ id: layout.run.id, name: layout.run.name, color: layout.color, rate });
  }
  if (sum <= 0) return [];
  const sorted: HoverContributor[] = [];
  for (const item of items) {
    const sharePct = Math.round((item.rate / sum) * 100);
    if (sharePct < 1) continue;
    let idx = 0;
    while (idx < sorted.length && sorted[idx]!.rate >= item.rate) idx += 1;
    sorted.splice(idx, 0, { ...item, sharePct });
  }
  return sorted.slice(0, 4);
}

function TooltipContributors({
  contributors,
  formatValue,
}: {
  contributors: readonly HoverContributor[];
  formatValue: (value: number) => string;
}) {
  if (contributors.length === 0) return null;
  return (
    <div className="mt-1 grid gap-0.5 border-t border-white/15 pt-1 text-[10.5px]">
      {contributors.map((item) => (
        <div key={item.id} className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 truncate">
            <i className="inline-block size-1.5 rounded-full" style={{ background: item.color }} />
            <span className="max-w-[96px] truncate">{item.name}</span>
          </span>
          <span className="opacity-80">
            {formatValue(item.rate)} · {item.sharePct}%
          </span>
        </div>
      ))}
    </div>
  );
}

interface TooltipProps {
  profile: DayLoadProfile;
  startHour: number;
  hoverRel: number;
  width: number;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

function ChartHoverTooltip({
  profile,
  startHour,
  hoverRel,
  width,
  labels,
  formatValue,
}: TooltipProps) {
  const idx = Math.min(profile.total.length - 1, Math.max(0, Math.round(hoverRel / SAMPLE_STEP)));
  const rate = profile.total[idx] ?? 0;
  const excess = rate - (profile.limitSeries[idx] ?? profile.baseLimit);
  const hoverX = (hoverRel / DAY_MINUTES) * width;
  const hoverY = Math.min(
    CHART_HEIGHT - 24,
    Math.max(24, CHART_HEIGHT - (rate / profile.maxY) * CHART_HEIGHT),
  );
  const contributors = computeHoverBreakdown(profile, hoverRel, startHour);
  const inBlackout = profile.blackoutSpans.some(
    (b) => hoverRel >= b.startRel && hoverRel <= b.endRel,
  );

  return (
    <div
      data-slot="rate-limit-planner-tip"
      data-side={hoverX > width * 0.64 ? "left" : undefined}
      style={{ left: `${hoverX}px`, top: `${hoverY}px` }}
    >
      <div className="flex items-center justify-between gap-3 font-medium">
        <span>
          {formatClockMinutes(fromWindowRel(hoverRel, startHour))} · {formatValue(rate)}{" "}
          {labels.metricShortUnits[profile.metric]}
        </span>
        {excess > 0 && (
          <span style={{ color: "var(--ui-destructive)" }}>+{formatValue(excess)}</span>
        )}
        {excess <= 0 && inBlackout && <span className="opacity-70">{labels.blackoutShort}</span>}
      </div>
      <TooltipContributors contributors={contributors} formatValue={formatValue} />
    </div>
  );
}

function NowFlag({
  startHour,
  nowRel,
  peakPct,
  peakNearTop,
  labels,
}: {
  startHour: number;
  nowRel: number | null;
  peakPct: number;
  peakNearTop: boolean;
  labels: RateLimitPlannerLabels;
}) {
  if (nowRel === null) return null;
  const pct = (nowRel / DAY_MINUTES) * 100;
  const quiet = peakNearTop && Math.abs(peakPct - pct) < 16;
  return (
    <span
      data-slot="rate-limit-planner-flag"
      data-now="true"
      data-quiet={quiet ? "true" : undefined}
      style={{ left: `${pct}%` }}
    >
      {labels.nowFlag(formatClockMinutes(fromWindowRel(nowRel, startHour)))}
    </span>
  );
}

function CheckpointFlag({
  checkpoint,
  cpRel,
  peakPct,
  peakNearTop,
}: {
  checkpoint?: RateLimitCheckpoint;
  cpRel: number | null;
  peakPct: number;
  peakNearTop: boolean;
}) {
  if (!checkpoint || cpRel === null) return null;
  const pct = (cpRel / DAY_MINUTES) * 100;
  const quiet = peakNearTop && Math.abs(peakPct - pct) < 18;
  return (
    <span
      data-slot="rate-limit-planner-flag"
      data-side={cpRel > DAY_MINUTES * 0.65 ? "left" : undefined}
      data-quiet={quiet ? "true" : undefined}
      style={{ left: `${pct}%` }}
    >
      {checkpoint.label} {formatClockMinutes(checkpoint.at)}
    </span>
  );
}

function ChartPeakPill({
  profile,
  startHour,
  quiet,
  labels,
  formatValue,
}: {
  profile: DayLoadProfile;
  startHour: number;
  quiet: boolean;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}) {
  if (profile.peakValue <= 0) return null;
  const peakPct = (profile.peakRel / DAY_MINUTES) * 100;
  const peakY = CHART_HEIGHT - (profile.peakValue / profile.maxY) * CHART_HEIGHT;
  return (
    <span
      data-slot="rate-limit-planner-peak"
      data-over={profile.status === "over" ? "true" : undefined}
      data-side={peakPct > 82 ? "left" : undefined}
      data-quiet={quiet ? "true" : undefined}
      style={{ left: `${peakPct}%`, top: `${peakY}px` }}
    >
      <i />
      <b>
        {labels.peakFlag(
          formatValue(profile.peakValue),
          formatClockMinutes(fromWindowRel(profile.peakRel, startHour)),
        )}
      </b>
    </span>
  );
}

interface ChartPlotOverlaysProps {
  profile: DayLoadProfile;
  startHour: number;
  nowRel: number | null;
  cpRel: number | null;
  checkpoint?: RateLimitCheckpoint;
  hoverRel: number | null;
  width: number;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

function ChartPlotOverlays(props: ChartPlotOverlaysProps) {
  const { profile, startHour, nowRel, cpRel, checkpoint, hoverRel, width, labels, formatValue } =
    props;
  const peakPct = (profile.peakRel / DAY_MINUTES) * 100;
  const peakY = CHART_HEIGHT - (profile.peakValue / profile.maxY) * CHART_HEIGHT;
  const peakNearTop = profile.peakValue > 0 && peakY < 26;
  const quietPeak = hoverRel !== null && Math.abs(hoverRel - profile.peakRel) < 210;
  return (
    <>
      <NowFlag
        startHour={startHour}
        nowRel={nowRel}
        peakPct={peakPct}
        peakNearTop={peakNearTop}
        labels={labels}
      />
      <CheckpointFlag
        checkpoint={checkpoint}
        cpRel={cpRel}
        peakPct={peakPct}
        peakNearTop={peakNearTop}
      />
      <ChartPeakPill
        profile={profile}
        startHour={startHour}
        quiet={quietPeak}
        labels={labels}
        formatValue={formatValue}
      />
      {hoverRel !== null && (
        <ChartHoverTooltip
          profile={profile}
          startHour={startHour}
          hoverRel={hoverRel}
          width={width}
          labels={labels}
          formatValue={formatValue}
        />
      )}
    </>
  );
}
function RunPixelMark({ seed }: { seed: string }) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const bits = Array.from({ length: 9 }, (_, i) => ((h >> (i + 2)) & 1) === 1);
  bits[4] = true;
  return (
    <span data-slot="rate-limit-planner-mark" aria-hidden="true">
      {bits.map((on, i) => (
        <i key={i} data-on={on ? "true" : undefined} />
      ))}
    </span>
  );
}

function RunLaneWho({
  layout,
  selected,
  labels,
}: {
  layout: ComputedRunLayout;
  selected: boolean;
  labels: RateLimitPlannerLabels;
}) {
  const { run, running, pinned, locked } = layout;
  const statusLabel = running
    ? labels.running
    : pinned
      ? labels.pinned
      : formatClockMinutes(run.start);
  return (
    <div data-slot="rate-limit-planner-who">
      <RunPixelMark seed={run.id} />
      <span
        className="min-w-0 truncate"
        style={{ color: locked ? "var(--rlp-muted)" : "var(--rlp-ink)" }}
        title={run.name}
      >
        {run.name}
      </span>
      {run.priority && run.priority !== "normal" && (
        <span
          data-slot="rate-limit-planner-prio"
          data-high={run.priority === "high" ? "true" : undefined}
        >
          {run.priority === "high" ? labels.priorityHighShort : labels.priorityLowShort}
        </span>
      )}
      <span
        className="ml-auto shrink-0 text-[12px] whitespace-nowrap"
        style={{ color: selected ? "var(--k)" : "var(--rlp-muted)" }}
      >
        {statusLabel}
      </span>
    </div>
  );
}

interface RunLaneToolsProps {
  runName: string;
  editing: boolean;
  running: boolean;
  pinned: boolean;
  showPin: boolean;
  labels: RateLimitPlannerLabels;
  editBtnRef: React.RefObject<HTMLButtonElement | null>;
  onTogglePin: () => void;
  onRemove: () => void;
  onToggleEdit: () => void;
}

function RunLaneTools(props: RunLaneToolsProps) {
  const { runName, editing, running, pinned, showPin, labels, editBtnRef } = props;
  return (
    <span data-slot="rate-limit-planner-tools">
      {showPin && !running && (
        <button
          type="button"
          data-slot="rate-limit-planner-sq"
          data-pinned={pinned ? "true" : undefined}
          aria-label={pinned ? labels.unlockRun(runName) : labels.lockRun(runName)}
          aria-pressed={pinned}
          title={pinned ? labels.unlockTitle : labels.lockTitle}
          onClick={props.onTogglePin}
        >
          <Pin className="size-3" />
        </button>
      )}
      <button
        type="button"
        data-slot="rate-limit-planner-sq"
        aria-label={labels.removeRun(runName)}
        title={labels.removeTitle}
        onClick={props.onRemove}
      >
        <X className="size-3" />
      </button>
      <button
        ref={editBtnRef}
        type="button"
        data-slot="rate-limit-planner-sq"
        aria-label={labels.editRun(runName)}
        aria-haspopup="dialog"
        aria-expanded={editing}
        title={labels.editTitle}
        onClick={props.onToggleEdit}
      >
        <MoreHorizontal className="size-3" />
      </button>
    </span>
  );
}

function LaneTrackGuides({ nowRel, cpRel }: { nowRel: number | null; cpRel: number | null }) {
  return (
    <div data-slot="rate-limit-planner-track" aria-hidden="true">
      {Array.from({ length: 7 }, (_, i) => (
        <i key={i} data-slot="rate-limit-planner-vline" style={{ left: `${(i + 1) * 12.5}%` }} />
      ))}
      {cpRel !== null && (
        <i
          data-slot="rate-limit-planner-vline"
          data-dashed="true"
          style={{ left: `${(cpRel / DAY_MINUTES) * 100}%` }}
        />
      )}
      {nowRel !== null && (
        <i
          data-slot="rate-limit-planner-vline"
          data-now="true"
          style={{ left: `${(nowRel / DAY_MINUTES) * 100}%` }}
        />
      )}
    </div>
  );
}

function AddRunRow({ label, onAddRun }: { label: string; onAddRun: () => void }) {
  return (
    <div data-slot="rate-limit-planner-row" data-add-row="true" className="h-[34px]">
      <div data-slot="rate-limit-planner-who">
        <button
          type="button"
          onClick={onAddRun}
          className="inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-[5px] border-0 bg-transparent px-1.5 text-[12.5px] transition-colors hover:bg-[var(--rlp-subtle)]"
          style={{ color: "var(--rlp-muted)" }}
        >
          <Plus aria-hidden="true" className="size-3.5" />
          <span>{label}</span>
        </button>
      </div>
    </div>
  );
}

function LaneSlotOverlays({
  layout,
  previewLayout,
}: {
  layout: ComputedRunLayout;
  previewLayout?: ComputedRunLayout;
}) {
  const showGhost = previewLayout && Math.abs(previewLayout.relStart - layout.relStart) >= 5;
  return (
    <>
      {layout.windowBounds && (
        <span
          data-slot="rate-limit-planner-window"
          aria-hidden="true"
          style={{
            left: `${layout.windowBounds.leftPct.toFixed(2)}%`,
            width: `${layout.windowBounds.widthPct.toFixed(2)}%`,
          }}
        />
      )}
      {showGhost && (
        <span
          data-slot="rate-limit-planner-ghost"
          aria-hidden="true"
          style={{
            left: `min(${previewLayout.leftPct.toFixed(3)}%, calc(100% - 18px))`,
            width: `${previewLayout.widthPct.toFixed(3)}%`,
          }}
        />
      )}
    </>
  );
}
interface ScheduleContext {
  limit: number;
  buffer: number;
  startHour: number;
  now?: number;
  metric: RateLimitMetric;
  metrics?: RateLimitMetricsConfig;
  limitSchedule?: readonly RateLimitScheduleSegment[];
  blackoutWindows?: readonly RateLimitBlackoutWindow[];
  capacityScale: number;
}

interface MetricChannel {
  metric: RateLimitMetric;
  limitSeries: number[];
  baseLoad: number[];
}

function buildChannels(runs: readonly PlannedRun[], ctx: ScheduleContext): MetricChannel[] {
  const enabled = listEnabledMetrics(ctx.metrics);
  return enabled.map((metric) => {
    const bound = resolveMetricBound(metric, ctx.limit, ctx.buffer, ctx.metrics);
    const limitSeries = buildLimitSeries(
      bound.limit,
      metric === "tpm" ? ctx.limitSchedule : undefined,
      ctx.startHour,
      ctx.capacityScale,
    );
    const baseLoad = Array.from({ length: SAMPLE_COUNT }, (_, i) => {
      let sum = 0;
      for (const run of runs) sum += evaluateRunLoadAt(run, i * SAMPLE_STEP, ctx.startHour, metric);
      return sum;
    });
    return { metric, limitSeries, baseLoad };
  });
}

function hitsBlackout(rel: number, span: number, blackouts: readonly RelativeSpan[]): boolean {
  const riseEnd = rel + Math.min(span, 45);
  for (const b of blackouts) {
    if (rel < b.endRel && riseEnd > b.startRel) return true;
  }
  return false;
}

function scoreCandidateSlot(
  probe: PlannedRun,
  channels: readonly MetricChannel[],
  startHour: number,
  inBlackout: boolean,
): { maxRatio: number; cost: number } {
  let maxRatio = 0;
  for (const ch of channels) {
    for (let i = 0; i < SAMPLE_COUNT; i += 1) {
      const val = ch.baseLoad[i]! + evaluateRunLoadAt(probe, i * SAMPLE_STEP, startHour, ch.metric);
      const ratio = val / Math.max(1, ch.limitSeries[i] ?? 1);
      if (ratio > maxRatio) maxRatio = ratio;
    }
  }
  return { maxRatio, cost: maxRatio + (inBlackout ? 10 : 0) };
}

function searchBestRel(
  run: PlannedRun,
  channels: readonly MetricChannel[],
  ctx: ScheduleContext,
  blackouts: readonly RelativeSpan[],
  step: number,
): { rel: number; maxRatio: number } {
  const nowRel = ctx.now !== undefined ? toWindowRel(ctx.now, ctx.startHour) : 0;
  const bounds = resolveRunStartBounds(
    run,
    ctx.startHour,
    Math.ceil(nowRel / step) * step,
    DAY_MINUTES - 90,
  );
  const origRel = toWindowRel(run.start, ctx.startHour);
  let bestRel = bounds.min;
  let bestCost = Infinity;
  let bestRatio = Infinity;

  for (let cand = bounds.min; cand <= bounds.max; cand += step) {
    const probe: PlannedRun = { ...run, start: fromWindowRel(cand, ctx.startHour) };
    const inBlk = hitsBlackout(cand, run.rise ?? 30, blackouts);
    const scored = scoreCandidateSlot(probe, channels, ctx.startHour, inBlk);
    const totalCost = scored.cost + Math.abs(cand - origRel) * 0.00001;
    if (totalCost < bestCost) {
      bestCost = totalCost;
      bestRatio = scored.maxRatio;
      bestRel = cand;
    }
  }
  return { rel: bestRel, maxRatio: bestRatio };
}

function isRunFixed(run: PlannedRun, startHour: number, now?: number): boolean {
  if (run.pinned) return true;
  if (now === undefined) return false;
  return toWindowRel(run.start, startHour) < toWindowRel(now, startHour);
}

function priorityRank(run: PlannedRun): number {
  if (run.priority === "high") return 2;
  if (run.priority === "low") return 0;
  return 1;
}

function orderMovableRuns(runs: readonly PlannedRun[]): PlannedRun[] {
  const ordered: PlannedRun[] = [];
  for (const run of runs) {
    let idx = 0;
    while (idx < ordered.length) {
      const cur = ordered[idx]!;
      const pDiff = priorityRank(cur) - priorityRank(run);
      if (pDiff < 0 || (pDiff === 0 && cur.peak < run.peak)) break;
      idx += 1;
    }
    ordered.splice(idx, 0, run);
  }
  return ordered;
}

function findBestSlotForRun(
  runs: readonly PlannedRun[],
  targetId: string,
  ctx: ScheduleContext,
): number | null {
  const target = runs.find((r) => r.id === targetId);
  if (!target || isRunFixed(target, ctx.startHour, ctx.now)) return null;
  const others = runs.filter((r) => r.id !== targetId);
  const channels = buildChannels(others, ctx);
  const blackouts = normalizeBlackoutWindows(ctx.blackoutWindows, ctx.startHour);
  const best = searchBestRel(target, channels, ctx, blackouts, 10);
  return best.maxRatio <= 1 ? fromWindowRel(best.rel, ctx.startHour) : null;
}

function spreadOutRuns(runs: readonly PlannedRun[], ctx: ScheduleContext): PlannedRun[] {
  const fixed: PlannedRun[] = [];
  const movable: PlannedRun[] = [];
  for (const run of runs) {
    if (isRunFixed(run, ctx.startHour, ctx.now)) fixed.push(run);
    else movable.push(run);
  }
  if (movable.length === 0) return [...runs];

  const placed: PlannedRun[] = [...fixed];
  const blackouts = normalizeBlackoutWindows(ctx.blackoutWindows, ctx.startHour);
  for (const run of orderMovableRuns(movable)) {
    const channels = buildChannels(placed, ctx);
    const best = searchBestRel(run, channels, ctx, blackouts, 15);
    placed.push({ ...run, start: fromWindowRel(best.rel, ctx.startHour) });
  }
  const map = new Map(placed.map((r) => [r.id, r]));
  return runs.map((r) => map.get(r.id) ?? r);
}

function findAlternativePoolForRun(args: {
  allTodayRuns: readonly PlannedRun[];
  target: PlannedRun;
  pools?: readonly RateLimitPool[];
  activePoolId: string | null;
  ctx: ScheduleContext;
}): { poolId: string; poolLabel: string } | null {
  const { allTodayRuns, target, pools, activePoolId, ctx } = args;
  if (!pools || pools.length < 2 || !activePoolId) return null;
  for (const pool of pools) {
    if (pool.id === activePoolId) continue;
    const poolRuns = [
      ...filterRunsByPool(allTodayRuns, pools, pool.id),
      { ...target, pool: pool.id },
    ];
    const prof = computeDayProfile({
      runs: poolRuns,
      selectedId: null,
      limit: pool.limit,
      buffer: pool.buffer ?? ctx.buffer,
      startHour: ctx.startHour,
      now: ctx.now,
      metric: ctx.metric,
      capacityScale: ctx.capacityScale,
    });
    if (prof.status !== "over") return { poolId: pool.id, poolLabel: pool.label };
  }
  return null;
}
const EMPTY_PLAN: RateLimitPlannerData = { runs: [], limit: 100_000 };

function useControllable<T>(
  controlled: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [inner, setInner] = useState<T>(initial);
  const value = controlled !== undefined ? controlled : inner;
  const setValue = (next: T) => {
    if (controlled === undefined) setInner(next);
    onChange?.(next);
  };
  return [value, setValue];
}

function useGlideFlag() {
  const [gliding, setGliding] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
  const trigger = () => {
    setGliding(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setGliding(false), 750);
  };
  return { gliding, trigger };
}

function resolveViewDefaults(props: RateLimitPlannerBaseProps, plan: RateLimitPlannerData) {
  const firstPool = plan.pools?.[0]?.id ?? "";
  return {
    today: props.defaultToday ?? ("weekdays" as const),
    metric: props.defaultMetric ?? listEnabledMetrics(plan.metrics)[0] ?? ("tpm" as const),
    pool: props.defaultPool ?? firstPool,
    firstPool,
    scale: props.defaultCapacityScale ?? 1,
  };
}

function usePlannerViewState(props: RateLimitPlannerBaseProps, plan: RateLimitPlannerData) {
  const defs = resolveViewDefaults(props, plan);
  const [today, setToday] = useControllable(props.today, defs.today, props.onTodayChange);
  const [activeMetric, setMetric] = useControllable<RateLimitMetric>(
    props.activeMetric,
    defs.metric,
    props.onActiveMetricChange,
  );
  const [rawPool, setPool] = useControllable(props.activePool, defs.pool, props.onActivePoolChange);
  const [capacityScale, setScale] = useControllable(
    props.capacityScale,
    defs.scale,
    props.onCapacityScaleChange,
  );
  const activePoolId = defs.firstPool ? rawPool || defs.firstPool : null;
  return {
    today,
    setToday,
    activeMetric,
    setMetric,
    activePoolId,
    setPool,
    capacityScale,
    setScale,
  };
}

interface CommitOpts {
  animate?: boolean;
  saveUndo?: boolean;
}

interface MutatorArgs {
  allRuns: PlannedRun[];
  derived: ReturnType<typeof computePlannerDerived>;
  editingId: string | null;
  undoSnapshot: PlannedRun[] | null;
  now?: number;
  activePoolId: string | null;
  newRunName: string;
  commitRuns: (next: PlannedRun[], opts?: CommitOpts) => void;
  selectRun: (id: string) => void;
  setEditingId: (id: string | null) => void;
}

function buildMutators(args: MutatorArgs) {
  const {
    allRuns,
    derived,
    editingId,
    undoSnapshot,
    now,
    activePoolId,
    newRunName,
    commitRuns,
    selectRun,
    setEditingId,
  } = args;
  return {
    undo: () => undoSnapshot && commitRuns(undoSnapshot, { animate: true }),
    patchRun: (id: string, patch: Partial<PlannedRun>, opts?: CommitOpts) =>
      commitRuns(
        allRuns.map((item) => (item.id === id ? { ...item, ...patch } : item)),
        opts,
      ),
    removeRun: (id: string) => {
      if (editingId === id) setEditingId(null);
      commitRuns(allRuns.filter((item) => item.id !== id));
    },
    addRun: () => {
      const id = allocateNextRunId(allRuns);
      const created = createDefaultRun(
        id,
        newRunName,
        derived.poolLimit,
        derived.startHour,
        now,
        activePoolId,
      );
      commitRuns([...allRuns, created], { animate: true });
      selectRun(id);
      setEditingId(id);
    },
    spreadOut: () => {
      const map = new Map(spreadOutRuns(derived.activeRuns, derived.ctx).map((r) => [r.id, r]));
      commitRuns(
        allRuns.map((r) => map.get(r.id) ?? r),
        { animate: true, saveUndo: true },
      );
    },
  };
}

function useLocalPlannerDraft(
  dataRuns: readonly PlannedRun[] | undefined,
  defaultSelected?: string,
) {
  const [internalRuns, setInternalRuns] = useState<PlannedRun[]>(() => [...(dataRuns ?? [])]);
  const [prevDataRuns, setPrevDataRuns] = useState(dataRuns);
  if (dataRuns !== prevDataRuns) {
    setPrevDataRuns(dataRuns);
    setInternalRuns([...(dataRuns ?? [])]);
  }
  const [internalSel, setInternalSel] = useState<string | null>(defaultSelected ?? null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<PlannedRun[] | null>(null);
  const [previewMode, setPreviewMode] = useState<PreviewMode>(null);
  return {
    internalRuns,
    setInternalRuns,
    internalSel,
    setInternalSel,
    editingId,
    setEditingId,
    undoSnapshot,
    setUndoSnapshot,
    previewMode,
    setPreviewMode,
  };
}

function useDerivedPlan(args: {
  plan: RateLimitPlannerData;
  allRuns: readonly PlannedRun[];
  selected?: string;
  palette?: readonly string[];
  view: ReturnType<typeof usePlannerViewState>;
  draft: ReturnType<typeof useLocalPlannerDraft>;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}) {
  const { plan, allRuns, selected, palette, view, draft, labels, formatValue } = args;
  return useMemo(
    () =>
      computePlannerDerived({
        plan,
        allRuns,
        selected,
        palette,
        today: view.today,
        activeMetric: view.activeMetric,
        activePoolId: view.activePoolId,
        capacityScale: view.capacityScale,
        internalSel: draft.internalSel,
        previewMode: draft.previewMode,
        labels,
        formatValue,
      }),
    [
      plan,
      allRuns,
      selected,
      palette,
      view.today,
      view.activeMetric,
      view.activePoolId,
      view.capacityScale,
      draft.internalSel,
      draft.previewMode,
      labels,
      formatValue,
    ],
  );
}

function buildPlannerActions(args: {
  props: RateLimitPlannerBaseProps;
  plan: RateLimitPlannerData;
  allRuns: PlannedRun[];
  derived: ReturnType<typeof computePlannerDerived>;
  view: ReturnType<typeof usePlannerViewState>;
  draft: ReturnType<typeof useLocalPlannerDraft>;
  glide: ReturnType<typeof useGlideFlag>;
  newRunName: string;
}) {
  const { props, plan, allRuns, derived, view, draft, glide, newRunName } = args;
  const commitRuns = (next: PlannedRun[], opts?: CommitOpts) => {
    draft.setPreviewMode(null);
    draft.setUndoSnapshot(opts?.saveUndo ? allRuns.map((r) => ({ ...r })) : null);
    if (opts?.animate) glide.trigger();
    if (props.runs === undefined) draft.setInternalRuns(next);
    props.onRunsChange?.(next);
  };
  const selectRun = (id: string) => {
    if (props.selected === undefined) draft.setInternalSel(id);
    props.onSelectedChange?.(id);
  };
  const mutators = buildMutators({
    allRuns,
    derived,
    editingId: draft.editingId,
    undoSnapshot: draft.undoSnapshot,
    now: plan.now,
    activePoolId: view.activePoolId,
    newRunName,
    commitRuns,
    selectRun,
    setEditingId: draft.setEditingId,
  });
  return { ...mutators, selectRun };
}

function useRateLimitPlannerState(
  props: RateLimitPlannerBaseProps,
  adaptedData: RateLimitPlannerData | undefined,
  labels: RateLimitPlannerLabels,
  formatValue: (value: number) => string,
) {
  const plan = adaptedData ?? EMPTY_PLAN;
  const view = usePlannerViewState(props, plan);
  const draft = useLocalPlannerDraft(adaptedData?.runs, props.defaultSelected);
  const glide = useGlideFlag();
  const allRuns = useMemo(
    () => (props.runs !== undefined ? [...props.runs] : draft.internalRuns),
    [props.runs, draft.internalRuns],
  );
  const derived = useDerivedPlan({
    plan,
    allRuns,
    selected: props.selected,
    palette: props.palette,
    view,
    draft,
    labels,
    formatValue,
  });
  const actions = buildPlannerActions({
    props,
    plan,
    allRuns,
    derived,
    view,
    draft,
    glide,
    newRunName: labels.newRunName,
  });
  const hasDaySpecific = allRuns.some((r) => r.days && r.days !== "daily");
  return {
    plan,
    ...derived,
    ...actions,
    ...draft,
    view,
    gliding: glide.gliding,
    canUndo: draft.undoSnapshot !== null,
    showDayToggle: Boolean(props.showDayToggle || hasDaySpecific),
  };
}
const CHART_HEIGHT = 131;

function buildLinePath(values: readonly number[], width: number, maxY: number): string {
  if (values.length === 0) return "";
  const parts: string[] = [];
  for (let i = 0; i < values.length; i += 1) {
    const x = ((i * SAMPLE_STEP) / DAY_MINUTES) * width;
    const y = CHART_HEIGHT - (values[i]! / maxY) * CHART_HEIGHT;
    parts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return parts.join(" ");
}

function buildAreaPath(values: readonly number[], width: number, maxY: number): string {
  const line = buildLinePath(values, width, maxY);
  if (!line) return "";
  const endX = (((values.length - 1) * SAMPLE_STEP) / DAY_MINUTES) * width;
  return `${line} L${endX.toFixed(1)} ${CHART_HEIGHT} L0 ${CHART_HEIGHT} Z`;
}

function buildOverClipPath(limitSeries: readonly number[], width: number, maxY: number): string {
  const line = buildLinePath(limitSeries, width, maxY);
  if (!line) return "";
  return `M0 0 H${width.toFixed(1)} L${width.toFixed(1)} ${(CHART_HEIGHT - ((limitSeries[limitSeries.length - 1] ?? 0) / maxY) * CHART_HEIGHT).toFixed(1)} ${line.replace(/^M/, "L")} Z`;
}

function ChartSvgDefs(props: {
  uid: string;
  width: number;
  nowX: number;
  limitSeries: readonly number[];
  maxY: number;
}) {
  const { uid, width, nowX, limitSeries, maxY } = props;
  const overClip = buildOverClipPath(limitSeries, width, maxY);
  return (
    <defs>
      <linearGradient id={`${uid}-gray`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="var(--rlp-subtle)" />
        <stop offset="1" stopColor="var(--rlp-subtle)" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${uid}-sel`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="color-mix(in srgb, var(--rlp-accent) 16%, transparent)" />
        <stop offset="1" stopColor="color-mix(in srgb, var(--rlp-accent) 0%, transparent)" />
      </linearGradient>
      <pattern
        id={`${uid}-hatch`}
        width="6"
        height="6"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(45)"
      >
        <rect width="6" height="6" fill="var(--rlp-hatch-bg)" />
        <line x1="0" y1="0" x2="0" y2="6" stroke="var(--rlp-hatch)" strokeWidth="1.5" />
      </pattern>
      <pattern
        id={`${uid}-blk`}
        width="6"
        height="6"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-45)"
      >
        <rect width="6" height="6" fill="var(--rlp-blackout)" />
        <line x1="0" y1="0" x2="0" y2="6" stroke="var(--rlp-blackout-line)" strokeWidth="1" />
      </pattern>
      <clipPath id={`${uid}-over`}>
        <path d={overClip} />
      </clipPath>
      <clipPath id={`${uid}-future`}>
        <rect x={nowX} y="-20" width={Math.max(0, width - nowX)} height={CHART_HEIGHT + 40} />
      </clipPath>
    </defs>
  );
}

function ChartGuideLines(props: {
  width: number;
  nowRel: number | null;
  cpRel: number | null;
  hoverRel: number | null;
  nowX: number;
}) {
  const { width, nowRel, cpRel, hoverRel, nowX } = props;
  return (
    <>
      {cpRel !== null && (
        <line
          x1={(cpRel / DAY_MINUTES) * width}
          x2={(cpRel / DAY_MINUTES) * width}
          y1="0"
          y2={CHART_HEIGHT}
          stroke="var(--rlp-hair)"
          strokeDasharray="2 3"
        />
      )}
      {nowRel !== null && (
        <line x1={nowX} x2={nowX} y1="0" y2={CHART_HEIGHT} stroke="var(--rlp-actual)" />
      )}
      {hoverRel !== null && (
        <line
          x1={(hoverRel / DAY_MINUTES) * width}
          x2={(hoverRel / DAY_MINUTES) * width}
          y1="0"
          y2={CHART_HEIGHT}
          stroke="var(--rlp-hair)"
        />
      )}
    </>
  );
}

interface ChartCurvesProps {
  uid: string;
  profile: DayLoadProfile;
  width: number;
  nowRel: number | null;
  previewTotal?: readonly number[] | null;
}

function ChartCurves({ uid, profile, width, nowRel, previewTotal }: ChartCurvesProps) {
  const totalPath = buildLinePath(profile.total, width, profile.maxY);
  const totalArea = buildAreaPath(profile.total, width, profile.maxY);
  const selPath = buildLinePath(profile.selected, width, profile.maxY);
  const selArea = buildAreaPath(profile.selected, width, profile.maxY);
  const actualPath = profile.actualSamples
    ? buildLinePath(profile.actualSamples, width, profile.maxY)
    : "";
  const previewPath = previewTotal ? buildLinePath(previewTotal, width, profile.maxY) : "";
  const futureClip = actualPath ? `url(#${uid}-future)` : undefined;

  return (
    <>
      <path d={totalArea} fill={`url(#${uid}-gray)`} clipPath={futureClip} />
      <path d={selArea} fill={`url(#${uid}-sel)`} />
      <path
        d={totalPath}
        fill="none"
        stroke="var(--rlp-stroke)"
        strokeWidth="1.5"
        strokeDasharray={actualPath || nowRel !== null ? "4 4" : undefined}
        clipPath={futureClip}
      />
      {actualPath && (
        <path d={actualPath} fill="none" stroke="var(--rlp-actual)" strokeWidth="1.6" />
      )}
      <path d={selPath} fill="none" stroke="var(--rlp-accent)" strokeWidth="1.5" />
      <path
        d={totalPath}
        fill="none"
        stroke="var(--rlp-warn)"
        strokeWidth="1.6"
        clipPath={`url(#${uid}-over)`}
      />
      {previewPath && (
        <path
          d={previewPath}
          data-slot="rate-limit-planner-preview-curve"
          fill="none"
          stroke="var(--rlp-preview)"
          strokeWidth="1.8"
          strokeDasharray="4 3"
        />
      )}
    </>
  );
}

function ChartRegions({
  uid,
  profile,
  width,
  buffer,
}: {
  uid: string;
  profile: DayLoadProfile;
  width: number;
  buffer: number;
}) {
  const limitPath = buildLinePath(profile.limitSeries, width, profile.maxY);
  const bufferPath = buildLinePath(
    profile.limitSeries.map((v) => v * buffer),
    width,
    profile.maxY,
  );
  return (
    <>
      {profile.blackoutSpans.map((b, i) => (
        <rect
          key={`blk-${i}`}
          x={(b.startRel / DAY_MINUTES) * width}
          y="0"
          width={Math.max(2, ((b.endRel - b.startRel) / DAY_MINUTES) * width)}
          height={CHART_HEIGHT}
          fill={`url(#${uid}-blk)`}
        />
      ))}
      <path d={bufferPath} fill="none" stroke="var(--rlp-hair)" strokeDasharray="2 3" />
      {profile.overflowWindows.map((w) => (
        <rect
          key={`${w.startRel}-${w.endRel}`}
          x={(w.startRel / DAY_MINUTES) * width}
          y="0"
          width={Math.max(2, ((w.endRel - w.startRel) / DAY_MINUTES) * width)}
          height={CHART_HEIGHT}
          fill={`url(#${uid}-hatch)`}
        />
      ))}
      <path
        d={limitPath}
        fill="none"
        stroke="var(--rlp-warn)"
        strokeDasharray="3 4"
        opacity="0.65"
      />
    </>
  );
}

interface RateLimitChartSvgProps {
  uid: string;
  profile: DayLoadProfile;
  buffer: number;
  width: number;
  nowRel: number | null;
  cpRel: number | null;
  hoverRel: number | null;
  previewTotal?: readonly number[] | null;
}

function RateLimitChartSvg(props: RateLimitChartSvgProps) {
  const { uid, profile, buffer, width, nowRel, cpRel, hoverRel, previewTotal } = props;
  const nowX = nowRel !== null ? (nowRel / DAY_MINUTES) * width : 0;

  return (
    <svg viewBox={`0 0 ${width} ${CHART_HEIGHT}`} aria-hidden="true">
      <ChartSvgDefs
        uid={uid}
        width={width}
        nowX={nowX}
        limitSeries={profile.limitSeries}
        maxY={profile.maxY}
      />
      <ChartRegions uid={uid} profile={profile} width={width} buffer={buffer} />
      <ChartCurves
        uid={uid}
        profile={profile}
        width={width}
        nowRel={nowRel}
        previewTotal={previewTotal}
      />
      <ChartGuideLines
        width={width}
        nowRel={nowRel}
        cpRel={cpRel}
        hoverRel={hoverRel}
        nowX={nowX}
      />
    </svg>
  );
}
interface VerdictInfo {
  text: string;
  fixRunId: string | null;
  fixStart: number | null;
  altPoolId: string | null;
  altPoolLabel: string | null;
}

function pickOffendingRun(profile: DayLoadProfile, selectedId: string | null): PlannedRun | null {
  const candidates = profile.runLayouts.filter(
    (item) => !item.locked && item.overSlices.length > 0,
  );
  if (candidates.length === 0) return null;
  const sel = candidates.find((item) => item.run.id === selectedId);
  if (sel && sel.run.priority !== "high") return sel.run;
  const lowest = candidates.reduce((best, cur) =>
    priorityRank(cur.run) < priorityRank(best.run) ? cur : best,
  );
  return lowest.run;
}

function buildActualComparison(
  profile: DayLoadProfile,
  labels: RateLimitPlannerLabels,
  formatValue: (value: number) => string,
): string {
  if (!profile.actualSamples || profile.actualSamples.length === 0) return "";
  const lastIdx = profile.actualSamples.length - 1;
  const measured = profile.actualSamples[lastIdx] ?? 0;
  const planned = profile.total[lastIdx] ?? 0;
  const diff = measured - planned;
  const trend =
    Math.abs(diff) < 1500
      ? labels.verdictActualAligned
      : diff > 0
        ? labels.verdictActualHigher
        : labels.verdictActualLower;
  return labels.verdictActualNote(formatValue(measured), trend);
}

function formatSuggestionText(
  name: string,
  overTime: string,
  fixStart: number | null,
  poolLabel: string | null,
  labels: RateLimitPlannerLabels,
): string {
  const parts: string[] = [];
  if (fixStart !== null) parts.push(labels.moveTo(formatClockMinutes(fixStart)));
  if (poolLabel) parts.push(labels.switchPoolTo(poolLabel));
  return labels.verdictSuggestion(name, overTime, parts.join(labels.verdictSuggestionJoin));
}

interface OverflowVerdictArgs {
  runs: readonly PlannedRun[];
  allTodayRuns: readonly PlannedRun[];
  profile: DayLoadProfile;
  selectedId: string | null;
  pools?: readonly RateLimitPool[];
  activePoolId: string | null;
  ctx: ScheduleContext;
  actualNote: string;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

function tryBuildOffenderVerdict(
  offender: PlannedRun,
  overTime: string,
  args: OverflowVerdictArgs,
): VerdictInfo | null {
  const fixStart = findBestSlotForRun(args.runs, offender.id, args.ctx);
  const altPool = findAlternativePoolForRun({
    allTodayRuns: args.allTodayRuns,
    target: offender,
    pools: args.pools,
    activePoolId: args.activePoolId,
    ctx: args.ctx,
  });
  if (fixStart === null && !altPool) return null;
  return {
    text: formatSuggestionText(
      offender.name,
      overTime,
      fixStart,
      altPool?.poolLabel ?? null,
      args.labels,
    ),
    fixRunId: offender.id,
    fixStart,
    altPoolId: altPool?.poolId ?? null,
    altPoolLabel: altPool?.poolLabel ?? null,
  };
}

function buildOverflowVerdict(args: OverflowVerdictArgs): VerdictInfo {
  const { profile, selectedId, ctx, actualNote, labels, formatValue } = args;
  const firstWin = profile.overflowWindows[0];
  const overTime = firstWin
    ? formatClockMinutes(fromWindowRel(firstWin.startRel, ctx.startHour))
    : "";
  const offender = pickOffendingRun(profile, selectedId);
  const suggestion = offender ? tryBuildOffenderVerdict(offender, overTime, args) : null;
  if (suggestion) return suggestion;
  const unit = labels.metricUnits[ctx.metric];
  return {
    text: labels.verdictOverFallback(actualNote, overTime, formatValue(profile.baseLimit), unit),
    fixRunId: null,
    fixStart: null,
    altPoolId: null,
    altPoolLabel: null,
  };
}

interface PlannerVerdictParams {
  runs: readonly PlannedRun[];
  allTodayRuns: readonly PlannedRun[];
  profile: DayLoadProfile;
  selectedId: string | null;
  pools?: readonly RateLimitPool[];
  activePoolId: string | null;
  checkpoint?: RateLimitCheckpoint;
  ctx: ScheduleContext;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

const EMPTY_VERDICT: VerdictInfo = {
  text: "",
  fixRunId: null,
  fixStart: null,
  altPoolId: null,
  altPoolLabel: null,
};

function buildCheckpointVerdict(
  params: PlannerVerdictParams,
  checkpoint: RateLimitCheckpoint,
  actualNote: string,
  unit: string,
): VerdictInfo {
  const { profile, ctx, labels, formatValue } = params;
  const cpIdx = Math.min(
    SAMPLE_COUNT - 1,
    Math.round(toWindowRel(checkpoint.at, ctx.startHour) / SAMPLE_STEP),
  );
  const cpLoad = profile.total[cpIdx] ?? 0;
  return {
    ...EMPTY_VERDICT,
    text: labels.verdictCheckpoint(
      actualNote,
      Math.round(profile.peakRatio * 100),
      formatClockMinutes(checkpoint.at),
      checkpoint.label,
      formatValue(cpLoad),
      unit,
    ),
  };
}

function buildPlannerVerdict(params: PlannerVerdictParams): VerdictInfo {
  const { runs, profile, checkpoint, ctx, labels, formatValue } = params;
  if (runs.length === 0) return { ...EMPTY_VERDICT, text: labels.verdictEmpty };
  const actualNote = buildActualComparison(profile, labels, formatValue);
  const unit = labels.metricUnits[ctx.metric];
  if (profile.status === "over") return buildOverflowVerdict({ ...params, actualNote });
  if (checkpoint) return buildCheckpointVerdict(params, checkpoint, actualNote, unit);
  return {
    ...EMPTY_VERDICT,
    text: labels.verdictSafe(
      actualNote,
      formatValue(profile.peakValue),
      unit,
      Math.round(profile.peakRatio * 100),
    ),
  };
}
function extractSectionProps<TSource>(props: RateLimitPlannerProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    runs: _r,
    onRunsChange: _orc,
    title: _t,
    surface: _sf,
    palette: _pal,
    formatValue: _fv,
    labels: _lab,
    today: _td,
    defaultToday: _dt,
    onTodayChange: _otc,
    showDayToggle: _sdt,
    selected: _s,
    defaultSelected: _ds,
    onSelectedChange: _osc,
    activeMetric: _am,
    defaultMetric: _dm,
    onActiveMetricChange: _oamc,
    activePool: _ap,
    defaultPool: _dp,
    onActivePoolChange: _oapc,
    pinnable: _pin,
    capacityScales: _cs,
    capacityScale: _c,
    defaultCapacityScale: _dcs,
    onCapacityScaleChange: _ocsc,
    className: _cn,
    style: _st,
    ...rest
  } = props;
  return rest;
}

type PlannerState = ReturnType<typeof useRateLimitPlannerState>;

function RateLimitPlannerBody({
  props,
  st,
  verdictId,
  labels,
  formatValue,
}: {
  props: RateLimitPlannerBaseProps;
  st: PlannerState;
  verdictId: string;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}) {
  return (
    <div data-slot="rate-limit-planner-body">
      <RateLimitChart
        profile={st.profile}
        buffer={st.buffer}
        startHour={st.startHour}
        now={st.plan.now}
        checkpoint={st.plan.checkpoint}
        previewTotal={st.previewProfile?.total ?? null}
        labels={labels}
        formatValue={formatValue}
      />
      <RateLimitLanes
        runLayouts={st.profile.runLayouts}
        previewLayouts={st.previewProfile?.runLayouts ?? null}
        selectedId={st.selectedId}
        editingId={st.editingId}
        metric={st.view.activeMetric}
        startHour={st.startHour}
        now={st.plan.now}
        checkpoint={st.plan.checkpoint}
        verdictId={verdictId}
        pinnable={Boolean(props.pinnable)}
        pools={st.plan.pools}
        metrics={st.plan.metrics}
        labels={labels}
        formatValue={formatValue}
        onSelect={st.selectRun}
        onPatchRun={(id, patch) => st.patchRun(id, patch)}
        onSetEditing={st.setEditingId}
        onRemoveRun={st.removeRun}
        onAddRun={st.addRun}
      />
    </div>
  );
}

function RateLimitPlannerTop({
  props,
  st,
  status,
  titleId,
  labels,
  formatValue,
}: {
  props: RateLimitPlannerBaseProps;
  st: PlannerState;
  status: DataStatus;
  titleId: string;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}) {
  const isSuccess = status === "success";
  const badgeText = buildBadgeLabel(
    st.profile.status,
    st.profile.peakRatio,
    st.profile.overflowWindows[0],
    st.startHour,
    labels,
  );
  return (
    <RateLimitPlannerHeader
      titleId={titleId}
      title={props.title ?? labels.defaultTitle}
      showMetrics={isSuccess}
      runCount={st.activeRuns.length}
      totalTokens={st.profile.totalTokens}
      baseLimit={st.profile.baseLimit}
      metric={st.view.activeMetric}
      avgUtilization={st.profile.avgUtilization}
      costPerMillionTokens={st.plan.costPerMillionTokens}
      status={st.profile.status}
      badgeText={badgeText}
      hasMovable={st.profile.runLayouts.some((item) => !item.locked)}
      canUndo={st.canUndo}
      labels={labels}
      formatValue={formatValue}
      onUndo={st.undo}
      onSpreadOut={st.spreadOut}
      onPreviewSpread={(on) => st.setPreviewMode(on ? "spread" : null)}
    />
  );
}

interface ContentProps {
  props: RateLimitPlannerBaseProps;
  st: PlannerState;
  verdictId: string;
  labels: RateLimitPlannerLabels;
  formatValue: (value: number) => string;
}

function RateLimitPlannerContent({ props, st, verdictId, labels, formatValue }: ContentProps) {
  return (
    <>
      <RateLimitControlsBar
        poolTabs={st.tabs.poolTabs}
        activePoolId={st.view.activePoolId}
        onSelectPool={st.view.setPool}
        metricTabs={st.tabs.metricTabs}
        activeMetric={st.view.activeMetric}
        onSelectMetric={st.view.setMetric}
        showDayToggle={st.showDayToggle}
        today={st.view.today}
        onSelectToday={st.view.setToday}
        capacityScales={props.capacityScales}
        capacityScale={st.view.capacityScale}
        onSelectScale={st.view.setScale}
        labels={labels}
      />
      <RateLimitPlannerBody
        props={props}
        st={st}
        verdictId={verdictId}
        labels={labels}
        formatValue={formatValue}
      />
      <RateLimitPlannerFooter
        verdictId={verdictId}
        text={st.verdict.text}
        fixRunId={st.verdict.fixRunId}
        fixStart={st.verdict.fixStart}
        altPoolId={st.verdict.altPoolId}
        altPoolLabel={st.verdict.altPoolLabel}
        labels={labels}
        onApplyFix={(id, start) => st.patchRun(id, { start }, { animate: true, saveUndo: true })}
        onSwitchPool={(id, pool) => st.patchRun(id, { pool }, { animate: true, saveUndo: true })}
        onPreviewFix={(on) => st.setPreviewMode(on ? "fix" : null)}
        onPreviewPool={(on) => st.setPreviewMode(on ? "pool" : null)}
      />
    </>
  );
}

function RateLimitPlannerDataRegion(props: ContentProps & { status: DataStatus }) {
  const { props: rootProps, status, labels } = props;
  return (
    <DataState
      status={status}
      error={rootProps.error}
      onRetry={rootProps.onRetry}
      loadingState={rootProps.loadingState}
      emptyState={rootProps.emptyState}
      errorState={rootProps.errorState}
      labels={labels}
      skeletonRows={5}
      className="min-h-[240px]"
    >
      <RateLimitPlannerContent {...props} />
    </DataState>
  );
}

export function RateLimitPlanner<TSource = RateLimitPlannerData>(
  props: RateLimitPlannerProps<TSource>,
) {
  const adaptedData = useAdaptedData(props);
  const status = resolveDataStatus(props.status, adaptedData === undefined);
  const labels = useMemo(() => mergeRateLimitPlannerLabels(props.labels), [props.labels]);
  const formatValue = props.formatValue ?? defaultFormatPlannerValue;
  const titleId = useId();
  const verdictId = useId();
  const st = useRateLimitPlannerState(props, adaptedData, labels, formatValue);
  const selColor = st.profile.runLayouts.find((item) => item.run.id === st.selectedId)?.color;

  return (
    <section
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      data-slot="rate-limit-planner"
      data-surface={props.surface ?? "clean"}
      data-status={status}
      data-gliding={st.gliding ? "true" : undefined}
      style={{ "--rlp-accent": selColor ?? "var(--ui-signal)", ...props.style } as CSSProperties}
      className={cn("font-sans [&_*]:box-border", props.className)}
      {...extractSectionProps(props)}
    >
      <style>{rateLimitPlannerStyles}</style>
      <RateLimitPlannerTop
        props={props}
        st={st}
        status={status}
        titleId={titleId}
        labels={labels}
        formatValue={formatValue}
      />
      <RateLimitPlannerDataRegion
        props={props}
        st={st}
        status={status}
        verdictId={verdictId}
        labels={labels}
        formatValue={formatValue}
      />
    </section>
  );
}

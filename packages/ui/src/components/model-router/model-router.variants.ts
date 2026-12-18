import type { ModelRouterSurface } from "./model-router.types.js";

export const modelRouterSurfaceStyles: Record<
  ModelRouterSurface,
  {
    root: string;
    envBadge: string;
    deltaGood: string;
    deltaBad: string;
    tabActive: string;
    tabIdle: string;
    fallbackBar: string;
    selectBtn: string;
    menu: string;
    menuItem: string;
    revertBtn: string;
    deployBtn: string;
  }
> = {
  clean: {
    root: "bg-card text-foreground",
    envBadge: "rounded-[6px] bg-muted/60 text-muted-foreground",
    deltaGood: "rounded-[5px]",
    deltaBad: "rounded-[5px]",
    tabActive: "rounded-[6px] bg-muted text-foreground",
    tabIdle: "rounded-[6px] bg-transparent text-muted-foreground hover:text-foreground",
    fallbackBar: "rounded-[10px] bg-muted/50",
    selectBtn: "rounded-[7px] bg-card text-foreground hover:bg-muted/70",
    menu: "rounded-[10px] bg-popover text-popover-foreground",
    menuItem: "rounded-[6px]",
    revertBtn: "rounded-[8px] text-muted-foreground hover:bg-muted hover:text-foreground",
    deployBtn: "rounded-[8px] bg-foreground text-background",
  },
  classic: {
    root: "bg-card text-foreground",
    envBadge: "rounded-full bg-muted text-muted-foreground",
    deltaGood: "rounded-full",
    deltaBad: "rounded-full",
    tabActive: "rounded-full bg-muted text-foreground",
    tabIdle: "rounded-full bg-transparent text-muted-foreground hover:text-foreground",
    fallbackBar: "rounded-[14px] bg-muted/65",
    selectBtn: "rounded-full bg-card text-foreground hover:bg-accent/70",
    menu: "rounded-[14px] bg-popover text-popover-foreground",
    menuItem: "rounded-[8px]",
    revertBtn: "rounded-full text-muted-foreground hover:bg-muted hover:text-foreground",
    deployBtn: "rounded-full bg-foreground text-background",
  },
};

export const modelRouterStyles = `
[data-slot="model-router"] {
  --mr-ease: cubic-bezier(0.32, 0.72, 0.24, 1);
  --mr-morph: cubic-bezier(0.65, 0, 0.35, 1);
  --mr-live: #2fb36a;
  --mr-good: #1a7f45;
  --mr-good-bg: rgba(31, 168, 85, 0.11);
  --mr-bad: #c2341f;
  --mr-bad-bg: rgba(240, 68, 56, 0.11);
  --mr-warn: #e8b000;
  --mr-blue: #0060e2;
  --mr-line: rgba(19, 20, 24, 0.08);
  position: relative;
  width: 100%;
  container-type: inline-size;
  border-radius: 14px;
  padding: 16px 18px 14px;
  font-size: 13px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 0 0 0.5px rgba(19, 20, 24, 0.08), 0 1px 1px -1px rgba(19, 20, 24, 0.1), 0 1px 2px 0 rgba(19, 20, 24, 0.05);
}
[data-slot="model-router"][data-surface="classic"] {
  border-radius: 16px;
  padding: 18px 20px 16px;
  font-size: 14px;
  box-shadow: 0 0 0 1px rgba(19, 20, 24, 0.08), 0 1px 2px rgba(19, 20, 24, 0.05);
}
.dark [data-slot="model-router"],
[data-theme="dark"] [data-slot="model-router"] {
  --mr-good: #6fd49a;
  --mr-good-bg: rgba(95, 200, 138, 0.15);
  --mr-bad: #ff8a80;
  --mr-bad-bg: rgba(240, 68, 56, 0.16);
  --mr-blue: #4d8dff;
  --mr-line: rgba(255, 255, 255, 0.1);
  box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.09), 0 1px 2px rgba(0, 0, 0, 0.45);
}
[data-slot="model-router-env"] {
  height: 24px;
  padding: 0 8px;
  font-size: 12px;
  box-shadow: inset 0 0 0 0.5px var(--mr-line);
}
[data-slot="model-router-env"] [data-slot="model-router-dot"] {
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--mr-live) 18%, transparent);
}
[data-slot="model-router-cost-row"] {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-top: 12px;
}
[data-slot="model-router"][data-surface="classic"] [data-slot="model-router-cost-row"] {
  flex-direction: column;
  gap: 10px;
}
[data-slot="model-router-price"] {
  font-size: 22px;
  line-height: 30px;
  letter-spacing: -0.02em;
  font-weight: 600;
}
[data-slot="model-router-delta"][data-dir="down"] { color: var(--mr-good); background: var(--mr-good-bg); }
[data-slot="model-router-delta"][data-dir="up"] { color: var(--mr-bad); background: var(--mr-bad-bg); }
[data-slot="model-router-tab"] { height: 26px; padding: 0 10px; font-size: 12px; max-width: 150px; }
[data-slot="model-router-flow"] { position: relative; width: 100%; margin: 14px 0 6px; }
[data-slot="model-router-flow"] svg { display: block; width: 100%; overflow: visible; }
[data-slot="model-router-route"] { transition: opacity 200ms ease; }
[data-slot="model-router-band"] {
  fill: none;
  stroke: color-mix(in srgb, var(--mr-c) 12%, transparent);
  stroke-linecap: round;
  transition: stroke-width 700ms var(--mr-morph);
}
[data-slot="model-router-line"] {
  fill: none;
  stroke: color-mix(in srgb, var(--mr-c) 38%, transparent);
  stroke-width: 1.25;
}
[data-slot="model-router-end"] {
  fill: var(--mr-c);
  stroke: var(--ui-card, var(--card, #ffffff));
  stroke-width: 1.5;
}
[data-slot="model-router-port"] {
  fill: var(--ui-card, var(--card, #ffffff));
  stroke: var(--ui-muted-foreground, var(--muted-foreground, rgba(0, 0, 0, 0.45)));
  stroke-width: 1.5;
}
[data-slot="model-router-streak"] {
  pointer-events: none;
  filter: drop-shadow(0 0 2.5px color-mix(in srgb, currentColor 70%, transparent));
}
[data-slot="model-router-streak"] > path {
  fill: none;
  stroke-width: 2.75;
  stroke-opacity: 0.14;
  stroke-linecap: butt;
}
[data-slot="model-router-flow"][data-hover="true"] [data-slot="model-router-route"]:not([data-on="true"]) { opacity: 0.3; }
[data-slot="model-router-flow"][data-hover="true"] [data-slot="model-router-label"]:not([data-on="true"]) { opacity: 0.3; }
[data-slot="model-router-table"] { width: 100%; border-collapse: collapse; table-layout: auto; }
[data-slot="model-router-table"] th,
[data-slot="model-router-table"] td {
  padding: 0 0 0 12px;
  font-weight: 400;
  text-align: right;
  white-space: nowrap;
}
[data-slot="model-router-table"] thead th { height: 28px; font-size: 11px; }
[data-slot="model-router-table"] thead th:first-child { font-size: 13px; font-weight: 500; }
[data-slot="model-router-table"] th:first-child { width: 100%; max-width: 0; padding: 0; text-align: left; }
[data-slot="model-router-table"] tbody tr { height: 32px; transition: opacity 200ms ease; }
[data-slot="model-router-table"][data-hover="true"] tbody tr:not([data-on="true"]) { opacity: 0.35; }
[data-slot="model-router-roll"] {
  display: inline-grid;
  vertical-align: bottom;
  overflow: hidden;
  justify-items: end;
}
[data-slot="model-router-price"] [data-slot="model-router-roll"] {
  justify-items: start;
}
[data-slot="model-router-table"] [data-slot="model-router-roll"] {
  min-width: 30px;
}
[data-slot="model-router-roll"] > span {
  grid-area: 1 / 1;
  white-space: nowrap;
}
[data-slot="model-router-share-track"] { width: 28px; height: 4px; border-radius: 2px; overflow: hidden; }
[data-slot="model-router-share-fill"] {
  display: block;
  height: 100%;
  border-radius: 2px;
  transition: width 700ms var(--mr-morph);
}
[data-slot="model-router-fallback"] {
  min-height: 42px;
  padding: 8px 10px;
  margin-top: 12px;
  box-shadow: inset 0 0 0 0.5px var(--mr-line);
}
[data-slot="model-router-fallback-rules"][data-off="true"] { opacity: 0.5; }
[data-slot="model-router-switch"] {
  width: 28px;
  height: 16px;
  border-radius: 999px;
  transition: background-color 200ms ease;
}
[data-slot="model-router-switch"][aria-checked="true"] { background: var(--mr-blue); }
[data-slot="model-router-switch-thumb"] {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  transition: transform 220ms var(--mr-ease);
}
[data-slot="model-router-switch"][aria-checked="true"] [data-slot="model-router-switch-thumb"] {
  transform: translateX(12px);
}
[data-slot="model-router-select-btn"] {
  height: 26px;
  padding: 0 8px;
  font-size: 12px;
  box-shadow: inset 0 0 0 0.5px var(--mr-line);
}
[data-slot="model-router-menu"] {
  position: absolute;
  bottom: calc(100% + 6px);
  z-index: var(--ui-z-popover, 500);
  min-width: 224px;
  padding: 4px;
  box-shadow: 0 0 0 0.5px rgba(19, 20, 24, 0.09), 0 2px 6px -1px rgba(19, 20, 24, 0.06), 0 14px 32px -8px rgba(19, 20, 24, 0.18);
}
.dark [data-slot="model-router-menu"],
[data-theme="dark"] [data-slot="model-router-menu"] {
  box-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.12), 0 16px 40px -8px rgba(0, 0, 0, 0.72);
}
[data-slot="model-router-foot"] { min-height: 30px; margin-top: 12px; }
[data-slot="model-router-deploy"],
[data-slot="model-router-revert"] { height: 30px; padding: 0 12px; font-size: 12px; }
[data-slot="model-router-deploy"][aria-disabled="true"] { opacity: 0.35; cursor: not-allowed; }
[data-slot="model-router-dot"][data-state="live"] { background: var(--mr-live); }
[data-slot="model-router-dot"][data-state="dirty"] { background: var(--mr-warn); }
[data-slot="model-router-dot"][data-state="deploying"] { background: var(--mr-blue); }
@container (max-width: 440px) {
  [data-slot="model-router-cost-row"] { flex-direction: column; gap: 10px; }
  [data-slot="model-router-p95"] { display: none; }
}
@container (max-width: 380px) {
  [data-slot="model-router-select-name"] { display: none; }
}
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-mr-roll-in {
    from { opacity: 0; transform: translateY(70%); filter: blur(2px); }
  }
  @keyframes matt-mr-roll-out {
    to { opacity: 0; transform: translateY(-70%); filter: blur(2px); }
  }
  @keyframes matt-mr-menu {
    from { opacity: 0; transform: translateY(4px) scale(0.97); }
    to { opacity: 1; transform: translateY(0) scale(1); }
  }
  @keyframes matt-mr-pulse {
    50% { opacity: 0.35; }
  }
  @keyframes matt-mr-spin {
    to { transform: rotate(360deg); }
  }
  [data-slot="model-router-roll"] > span[data-in] {
    animation: matt-mr-roll-in 460ms var(--mr-morph) both;
  }
  [data-slot="model-router-roll"] > span[data-out] {
    animation: matt-mr-roll-out 460ms var(--mr-morph) both;
  }
  [data-slot="model-router-menu"] { animation: matt-mr-menu 160ms var(--mr-ease) both; }
  [data-slot="model-router-dot"][data-state="deploying"] { animation: matt-mr-pulse 900ms ease-in-out infinite; }
  [data-slot="model-router-spin"] { animation: matt-mr-spin 800ms linear infinite; }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="model-router"] *,
  [data-slot="model-router"] *::before,
  [data-slot="model-router"] *::after {
    animation: none !important;
    transition: none !important;
  }
}`;

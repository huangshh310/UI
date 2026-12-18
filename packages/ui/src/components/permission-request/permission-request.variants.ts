export const permissionRequestStyles = `
[data-slot="permission-request"] {
  --pr-card: var(--ui-card, #ffffff); --pr-tray: transparent; --pr-strong: var(--ui-foreground, #000000);
  --pr-ink: rgba(0,0,0,0.88); --pr-text: rgba(0,0,0,0.61); --pr-muted: rgba(0,0,0,0.45);
  --pr-icon: rgba(0,0,0,0.45); --pr-line: rgba(0,0,0,0.06); --pr-wash: rgba(0,0,0,0.03);
  --pr-fill: rgba(0,0,0,0.06); --pr-chip: #f5f5f5; --pr-track: #e6e6e6; --pr-ok-fg: #007d2e;
  --pr-warn-bg: rgba(255,156,0,0.16); --pr-warn-fg: #b25e00; --pr-danger-bg: rgba(245,43,0,0.1);
  --pr-danger-fg: #c4320a; --pr-primary: #171717; --pr-on-primary: #ffffff; --pr-focus: rgba(0,96,226,0.7);
  --pr-shadow: 0 0 0 0.5px rgba(0,0,0,0.06), 0 1px 1px -1px rgba(0,0,0,0.1), 0 1px 2px 0 rgba(0,0,0,0.05);
  --pr-ease: cubic-bezier(0.32, 0.72, 0.24, 1);
  position: relative; width: 100%; max-width: 400px; container: matt-pr / inline-size;
  font-size: 13px; line-height: 20px; color: var(--pr-text); text-align: left; font-variant-numeric: tabular-nums;
}
[data-slot="permission-request"][data-surface="classic"] {
  --pr-tray: #f0f0f0; --pr-ink: #171717; --pr-text: #6b6b6b; --pr-muted: #71717a; --pr-line: #ececec;
  --pr-ok-fg: #1e8a4f; --pr-warn-bg: #fff1e0; --pr-danger-bg: #fdecea;
  --pr-shadow: 0 0 0 1px var(--pr-line), 0 1px 2px rgba(0,0,0,0.04); --pr-ease: cubic-bezier(0.22, 1, 0.36, 1);
  max-width: 420px; padding: 4px; border-radius: 20px; background: var(--pr-tray); font-size: 14px; letter-spacing: -0.006em;
}
.dark [data-slot="permission-request"], [data-theme="dark"] [data-slot="permission-request"] {
  --pr-card: #1c1c1f; --pr-strong: #ffffff; --pr-ink: rgba(255,255,255,0.9); --pr-text: rgba(255,255,255,0.62);
  --pr-muted: rgba(255,255,255,0.48); --pr-icon: rgba(255,255,255,0.5); --pr-line: rgba(255,255,255,0.08);
  --pr-wash: rgba(255,255,255,0.04); --pr-fill: rgba(255,255,255,0.08); --pr-chip: #26262a; --pr-track: #1f1f22;
  --pr-ok-fg: #5fc88a; --pr-warn-bg: rgba(251,106,0,0.16); --pr-warn-fg: #ffb35c;
  --pr-danger-bg: rgba(255,53,35,0.17); --pr-danger-fg: #ff8a7a; --pr-primary: #ededed; --pr-on-primary: #111113;
  --pr-focus: rgba(77,141,255,0.8); --pr-shadow: 0 0 0 0.5px rgba(255,255,255,0.1), 0 1px 2px 0 rgba(0,0,0,0.4);
}
.dark [data-slot="permission-request"][data-surface="classic"],
[data-theme="dark"] [data-slot="permission-request"][data-surface="classic"] {
  --pr-tray: #111113; --pr-ink: #ededed; --pr-text: #a1a1a6; --pr-muted: #8a8a92; --pr-line: #2a2a2e;
  --pr-warn-bg: #3a2610; --pr-danger-bg: #3b1c14; --pr-shadow: 0 0 0 1px var(--pr-line), 0 1px 2px rgba(0,0,0,0.4);
}
[data-slot="permission-request-card"] { overflow: hidden; border-radius: 10px; background: var(--pr-card); box-shadow: var(--pr-shadow); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-card"] { border-radius: 16px; background: transparent; box-shadow: none; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-body"] { border-radius: 16px; background: var(--pr-card); box-shadow: var(--pr-shadow); }
[data-slot="permission-request-body"][data-has-preview="false"] { padding-bottom: 14px; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-body"][data-has-preview="false"] { padding-bottom: 16px; }
[data-slot="permission-request-head"] { display: flex; align-items: center; gap: 10px; padding: 14px 14px 0 16px; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-head"] { gap: 12px; padding: 16px 16px 0; }
[data-slot="permission-request-avatar"] { display: grid; flex: none; place-items: center; width: 28px; height: 28px; border-radius: 7px; background: var(--pr-card); box-shadow: var(--pr-shadow); font-size: 11px; font-weight: 500; color: var(--pr-text); overflow: hidden; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-avatar"] { width: 32px; height: 32px; border-radius: 10px; font-size: 12px; font-weight: 600; }
[data-slot="permission-request-title"] b { font-weight: 500; color: var(--pr-strong); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-title"] b { font-weight: 600; color: var(--pr-ink); }
[data-slot="permission-request-risk"] { display: inline-flex; flex: none; align-self: flex-start; align-items: center; gap: 3px; height: 18px; margin-top: 1px; padding: 0 6px 0 4px; border-radius: 4px; background: var(--pr-warn-bg); font-size: 11px; font-weight: 500; line-height: 16px; color: var(--pr-warn-fg); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-risk"] { gap: 4px; height: 22px; padding: 0 8px 0 6px; border-radius: 999px; font-size: 12px; }
[data-slot="permission-request-risk"][data-risk="destructive"] { background: var(--pr-danger-bg); color: var(--pr-danger-fg); }
[data-slot="permission-request-why"] { margin: 12px 16px 0 54px; padding-left: 10px; border-left: 2px solid var(--pr-fill); font-size: 12px; line-height: 18px; color: var(--pr-text); white-space: pre-line; overflow-wrap: anywhere; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-why"] { margin-left: 60px; border-left-color: var(--pr-line); font-size: 13px; line-height: 19px; }
[data-slot="permission-request-preview"] { margin-top: 14px; padding: 12px 10px 4px; border-top: 0.5px solid var(--pr-line); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-preview"] { padding: 12px 8px 6px; border-top: 1px solid var(--pr-line); }
[data-slot="permission-request-count"] { display: grid; flex: none; place-items: center; min-width: 16px; height: 16px; padding: 0 4px; border-radius: 4px; background: var(--pr-card); box-shadow: var(--pr-shadow); font-size: 10px; font-weight: 500; color: var(--pr-text); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-count"] { min-width: 18px; height: 18px; padding: 0 5px; border-radius: 6px; background: var(--pr-chip); box-shadow: none; font-size: 11px; }
[data-slot="permission-request-preview"][data-open="true"] [data-slot="permission-request-list"] { max-height: 320px; overflow-y: auto; overscroll-behavior: contain; }
[data-slot="permission-request-item"] { display: flex; align-items: center; gap: 10px; min-height: 30px; padding: 0 6px; border-radius: 6px; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-item"] { min-height: 32px; padding: 0 8px; }
[data-slot="permission-request-answer"] { display: grid; gap: 12px; padding: 12px 16px 16px; border-top: 0.5px solid var(--pr-line); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-answer"] { padding: 12px 8px 8px; border-top: 0; }
[data-slot="permission-request-scopes"] { display: flex; gap: 8px; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-scopes"] { gap: 0; padding: 3px; border-radius: 12px; background: var(--pr-track); }
[data-slot="permission-request-scope"] { flex: 1; padding: 3px 8px; border: 0; border-radius: 6px; background: var(--pr-fill); font-size: 12px; font-weight: 500; line-height: 18px; color: var(--pr-text); text-align: center; white-space: nowrap; cursor: pointer; transition: color 180ms ease, background-color 180ms ease, box-shadow 180ms ease; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-scope"] { height: 30px; padding: 0 10px; border-radius: 9px; font-size: 13px; color: var(--pr-muted); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-scope"][aria-checked="false"] { background: transparent; }
[data-slot="permission-request-scope"][aria-checked="true"] { background: var(--pr-card); box-shadow: var(--pr-shadow); color: var(--pr-strong); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-scope"][aria-checked="true"] { background: var(--pr-card); box-shadow: 0 1px 2px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.04); color: var(--pr-ink); }
[data-slot="permission-request-buttons"] { display: flex; justify-content: flex-end; gap: 8px; }
[data-slot="permission-request-btn"] { display: inline-flex; align-items: center; justify-content: center; gap: 8px; height: 28px; padding: 0 8px 0 12px; border: 0; border-radius: 6px; background: var(--pr-card); box-shadow: var(--pr-shadow); font-size: 13px; font-weight: 500; color: var(--pr-ink); white-space: nowrap; cursor: pointer; transition: background-color 160ms ease, transform 120ms ease, opacity 160ms ease; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-btn"] { flex: 1; height: 40px; padding: 0 14px; border-radius: 12px; font-size: 14px; }
[data-slot="permission-request-btn"]:hover { background: var(--pr-wash); }
[data-slot="permission-request-btn"]:active { transform: scale(0.98); }
[data-slot="permission-request-btn"][data-primary="true"] { background: var(--pr-primary); box-shadow: none; color: var(--pr-on-primary); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-btn"][data-primary="true"] { flex: 1.4; }
[data-slot="permission-request-btn"][data-primary="true"]:hover { background: var(--pr-primary); opacity: 0.88; }
[data-slot="permission-request"][data-risk="destructive"] [data-slot="permission-request-btn"][data-primary="true"] { background: var(--pr-danger-fg); color: #ffffff; }
.dark [data-slot="permission-request"][data-risk="destructive"] [data-slot="permission-request-btn"][data-primary="true"],
[data-theme="dark"] [data-slot="permission-request"][data-risk="destructive"] [data-slot="permission-request-btn"][data-primary="true"] { background: #f04438; color: #ffffff; }
[data-slot="permission-request-kbd"] { display: grid; place-items: center; min-width: 18px; height: 18px; padding: 0 4px; border-radius: 4px; background: var(--pr-fill); font-family: inherit; font-size: 10px; font-weight: 500; color: var(--pr-muted); }
[data-slot="permission-request-btn"][data-primary="true"] [data-slot="permission-request-kbd"] { background: rgba(255,255,255,0.16); color: rgba(255,255,255,0.76); }
.dark [data-slot="permission-request"]:not([data-risk="destructive"]) [data-slot="permission-request-btn"][data-primary="true"] [data-slot="permission-request-kbd"],
[data-theme="dark"] [data-slot="permission-request"]:not([data-risk="destructive"]) [data-slot="permission-request-btn"][data-primary="true"] [data-slot="permission-request-kbd"] { background: rgba(0,0,0,0.1); color: rgba(0,0,0,0.58); }
[data-slot="permission-request-result"] { position: relative; display: flex; align-items: center; gap: 10px; min-height: 56px; padding: 10px 10px 10px 16px; width: 100%; }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-result"] { gap: 12px; min-height: 60px; overflow: hidden; border-radius: 16px; background: var(--pr-card); box-shadow: var(--pr-shadow); }
[data-slot="permission-request-result"][data-kind="allowed"] [data-slot="permission-request-result-icon"] { color: var(--pr-ok-fg); }
[data-slot="permission-request-result"][data-kind="denied"] [data-slot="permission-request-result-icon"] { color: var(--pr-danger-fg); }
[data-slot="permission-request-result"][data-kind="expired"] [data-slot="permission-request-result-icon"] { color: var(--pr-muted); }
[data-slot="permission-request-ghost"] { flex: none; height: 28px; padding: 0 10px; border: 0; border-radius: 6px; background: transparent; font-size: 12px; font-weight: 500; color: var(--pr-text); cursor: pointer; transition: background-color 160ms ease, color 160ms ease; }
[data-slot="permission-request-ghost"]:hover { background: var(--pr-fill); color: var(--pr-ink); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-ghost"] { height: 32px; padding: 0 12px; border-radius: 999px; background: var(--pr-chip); font-size: 13px; color: var(--pr-ink); }
[data-slot="permission-request-drain"] { position: absolute; right: 0; bottom: 0; left: 0; height: 2px; background: var(--pr-wash); }
[data-slot="permission-request"][data-surface="classic"] [data-slot="permission-request-drain"] { height: 3px; background: var(--pr-chip); }
[data-slot="permission-request-drain"] > span { display: block; height: 100%; background: var(--pr-ok-fg); opacity: 0.7; transform-origin: left; transition: transform 900ms linear; }
[data-slot="permission-request"] button:focus-visible { outline: 2px solid var(--pr-focus); outline-offset: 2px; }
@container matt-pr (max-width: 340px) {
  [data-slot="permission-request-why"] { margin-left: 16px; }
  [data-slot="permission-request-scopes"] { gap: 4px; }
  [data-slot="permission-request-buttons"] > [data-slot="permission-request-btn"] { flex: 1; }
  [data-slot="permission-request-kbd"] { display: none; }
}
@media (hover: none) { [data-slot="permission-request-kbd"] { display: none; } }
@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-pr-in { from { opacity: 0; transform: translateY(3px); } }
  @keyframes matt-pr-swap { from { opacity: 0; transform: translateY(2px); } }
  @keyframes matt-pr-pop { 0% { opacity: 0; transform: scale(0.5); } 60% { opacity: 1; transform: scale(1.12); } }
  [data-slot="permission-request-ask"], [data-slot="permission-request-item"] { animation: matt-pr-in 260ms var(--pr-ease) both; }
  [data-slot="permission-request-result"] { animation: matt-pr-in 300ms var(--pr-ease) both; }
  [data-slot="permission-request-result-icon"] { animation: matt-pr-pop 360ms var(--pr-ease) both; }
  [data-slot="permission-request-btn-label"] { animation: matt-pr-swap 220ms var(--pr-ease) both; }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="permission-request"] *, [data-slot="permission-request"] *::before, [data-slot="permission-request"] *::after { animation: none !important; transition: none !important; }
}`;

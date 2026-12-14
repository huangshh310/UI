export const fbkPopClass = "fbk-pop";
/**
 * FallbackChain 的样式类名与作用域样式（含响应式容器查询与 reduced-motion 降级）。
 */
export const fbkRootClass = "fbk ui-fbk";
export const fbkBarClass = "fbk-bar";
export const fbkTitleClass = "fbk-title";
export const fbkSummaryClass = "fbk-summary";
export const fbkCardClass = "fbk-card";
export const fbkFlowClass = "fbk-flow";
export const fbkMidClass = "fbk-mid";
export const fbkModelsClass = "fbk-models";
export const fbkModelClass = "fbk-model fbk-hov";
export const fbkNodeClass = "fbk-node";
export const fbkNodeFromClass = "fbk-node fbk-node--from fbk-hov";
export const fbkNodeToClass = "fbk-node fbk-node--to fbk-hov";
export const fbkLinksInClass = "fbk-links fbk-links--wide fbk-links--in";
export const fbkLinksOutClass = "fbk-links fbk-links--wide fbk-links--out";
export const fbkLinksTreeClass = "fbk-links fbk-links--tree";
export const fbkEmptyClass = "fbk-empty";
export const fbkRetryWrapClass = "fbk-retry-wrap";
export const fbkRetryClass = "fbk-retry";
export const fbkSrClass = "fbk-sr";

export const fallbackChainStyles = `
.fbk{--fd-card:var(--ui-card,var(--card));--fd-ink:var(--ui-card-foreground,var(--card-foreground));--fd-dim:var(--ui-muted-foreground,var(--muted-foreground));--fd-accent:var(--ui-trail-strong,var(--primary));--fd-accent-fg:var(--ui-info-foreground,var(--ui-primary-foreground,var(--fd-card)));--fd-ok:var(--ui-success,var(--success));--fd-ok-fg:var(--ui-success-foreground,var(--fd-card));--fd-bad:var(--ui-destructive,var(--destructive));--fd-bad-fg:var(--ui-destructive-foreground,var(--fd-card));--fd-border:var(--ui-border,var(--border));--fd-ring:var(--ui-ring,var(--ring));--fd-surface:color-mix(in oklab,var(--fd-card) 94%,var(--ui-muted,var(--muted,var(--fd-card))));--fd-dot:color-mix(in oklab,var(--fd-ink) 4%,transparent);--fd-line:color-mix(in oklab,var(--fd-ink) 14%,transparent);container-type:inline-size;container-name:fbk;position:relative;margin:0 auto;width:100%;max-width:756px;min-width:0;box-sizing:border-box;font-family:var(--ui-font-sans,sans-serif);font-size:12px;line-height:16px;color:var(--fd-ink);user-select:none;-webkit-user-select:none}
.fbk *,.fbk *::before,.fbk *::after{box-sizing:border-box}
.fbk ol{margin:0;padding:0;list-style:none}
.fbk button{margin:0;padding:0;border:0;appearance:none;background:none;font:inherit;color:inherit}
.fbk i{font-style:normal}
.fbk-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:2px 12px;min-height:28px;padding:0 2px}
.fbk-title{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;line-height:20px;font-weight:500;color:var(--fd-ink)}
.fbk-summary{display:inline-flex;flex-wrap:wrap;align-items:center;gap:12px;font-size:12px;line-height:16px;color:var(--fd-dim);font-variant-numeric:tabular-nums}
.fbk-state{display:inline-flex;align-items:center;gap:5px}
.fbk-state::before{content:"";width:6px;height:6px;border-radius:var(--ui-radius-full);background:currentColor;flex:none}
.fbk-summary[data-state=answered] .fbk-state{color:var(--fd-ok)}
.fbk-summary[data-state=failed] .fbk-state{color:var(--fd-bad)}
.fbk-summary[data-state=trying] .fbk-state{color:var(--fd-dim)}
.fbk-summary[data-state=trying] .fbk-state::before{background:var(--fd-accent)}
.fbk-summary b{color:var(--fd-ink);font-weight:600}
.fbk-total{display:inline-flex;align-items:center;gap:4px;color:var(--fd-dim)}
.fbk-total svg{flex:none}
.fbk-card{position:relative;margin-top:10px;border-radius:var(--ui-radius-xl);background-color:var(--fd-surface);background-image:radial-gradient(circle at 1px 1px,var(--fd-dot) .75px,transparent .9px);background-size:16px 16px;box-shadow:0 0 0 .5px var(--fd-border),var(--ui-shadow-xs)}
.fbk-flow{display:grid;grid-template-columns:140px 48px minmax(0,342px) 48px 140px;grid-template-areas:"from in models out to";justify-content:center;align-items:center;padding:28px 16px}
.fbk-flow[data-empty=true]{grid-template-columns:140px minmax(0,280px) 140px;grid-template-areas:"from models to"}
.fbk-mid{grid-area:models;min-width:0}
.fbk-models{display:grid;gap:10px;min-width:0}
.fbk-empty{display:grid;place-items:center;min-height:60px;border-radius:var(--ui-radius-lg);border:1px dashed color-mix(in oklab,var(--fd-ink) 18%,transparent);background:color-mix(in oklab,var(--fd-card) 65%,transparent);color:var(--fd-dim);font-size:12px}
.fbk-node{position:relative;display:flex;align-items:center;gap:8px;width:140px;height:52px;padding:0 8px;border-radius:var(--ui-radius-lg);background:var(--fd-card);box-shadow:0 0 0 .5px var(--fd-border),var(--ui-shadow-xs);color:var(--fd-ink);outline:none}
.fbk-node--from{grid-area:from}.fbk-node--to{grid-area:to}
.fbk-node-icon{display:grid;place-items:center;width:26px;height:26px;flex:none;border-radius:var(--ui-radius-md);background:color-mix(in oklab,var(--fd-accent) 10%,var(--fd-card));color:var(--fd-accent)}
.fbk-node-icon svg{width:16px;height:16px}
.fbk-node-text{display:grid;min-width:0}
.fbk-node-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;line-height:17px;font-weight:500;color:var(--fd-ink)}
.fbk-node-sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;line-height:15px;color:var(--fd-dim)}
.fbk-node--to .fbk-node-title{color:var(--fd-dim)}
.fbk-node--to[data-state=answered] .fbk-node-icon{background:color-mix(in oklab,var(--fd-ok) 12%,var(--fd-card));color:var(--fd-ok)}
.fbk-node--to[data-state=answered] .fbk-node-title{color:var(--fd-ink)}
.fbk-node--to:not([data-state=answered]) .fbk-node-icon{background:color-mix(in oklab,var(--fd-ink) 5%,var(--fd-card));color:var(--fd-dim)}
.fbk-hov{position:relative;outline:none}
.fbk-hov:hover,.fbk-hov:focus{z-index:2}
.fbk-hov:focus-visible{outline:2px solid var(--fd-ring);outline-offset:2px}
.fbk-model{display:grid;grid-template-columns:26px minmax(0,1fr) auto;grid-template-areas:"logo who meta" "logo blocks blocks";align-items:center;column-gap:10px;row-gap:4px;min-height:60px;padding:7px 12px 10px 10px;border-radius:var(--ui-radius-lg);background:var(--fd-card);box-shadow:0 0 0 .5px var(--fd-border),var(--ui-shadow-xs);transition:box-shadow var(--ui-duration-fast) var(--ui-ease-standard),background-color var(--ui-duration-fast) var(--ui-ease-standard)}
.fbk-logo{position:relative;grid-area:logo;display:grid;place-items:center;width:26px;height:26px;border-radius:var(--ui-radius-md);background:var(--fd-card);box-shadow:0 0 0 .5px var(--fd-border),var(--ui-shadow-xs);color:var(--fd-dim)}
.fbk-logo svg{display:block;width:16px;height:16px}
.fbk-n{position:absolute;right:-5px;bottom:-5px;display:grid;place-items:center;min-width:15px;height:15px;padding:0 3px;border:1.5px solid var(--fd-card);border-radius:var(--ui-radius-full);background:var(--fd-card);color:var(--fd-dim);box-shadow:0 0 0 .5px var(--fd-border);font-size:9px;line-height:1;font-weight:600;font-variant-numeric:tabular-nums}
.fbk-model[data-status=failed] .fbk-n{background:var(--fd-bad);color:var(--fd-bad-fg);box-shadow:none}
.fbk-model[data-status=trying] .fbk-n{background:var(--fd-accent);color:var(--fd-accent-fg);box-shadow:none}
.fbk-model[data-status=answered] .fbk-n{background:var(--fd-ok);color:var(--fd-ok-fg);box-shadow:none}
.fbk-who{grid-area:who;display:grid;min-width:0}
.fbk-top{display:flex;align-items:baseline;gap:6px;min-width:0}
.fbk-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12.5px;line-height:17px;font-weight:500;color:var(--fd-ink)}
.fbk-provider{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10px;line-height:15px;color:var(--fd-dim)}
.fbk-status{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;line-height:16px;color:var(--fd-dim)}
.fbk-model[data-status=failed] .fbk-status{color:var(--fd-bad)}
.fbk-model[data-status=trying] .fbk-status{color:var(--fd-accent)}
.fbk-model[data-status=answered] .fbk-status{color:var(--fd-ok)}
.fbk-model[data-status=waiting] .fbk-logo,.fbk-model[data-status=waiting] .fbk-name,.fbk-model[data-status=skipped] .fbk-logo,.fbk-model[data-status=skipped] .fbk-name{color:var(--fd-dim)}
.fbk-meta{grid-area:meta;display:grid;justify-items:end;font-size:11.5px;line-height:16px;color:var(--fd-dim);font-variant-numeric:tabular-nums;white-space:nowrap}
.fbk-meta span:first-child{color:color-mix(in oklab,var(--fd-ink) 83%,transparent)}
.fbk-blocks{grid-area:blocks;display:flex;align-items:center;gap:2px;height:5px}
.fbk-blocks i{flex:1 1 0;min-width:2px;height:5px;border-radius:var(--ui-radius-sm);background:color-mix(in oklab,var(--fd-ink) 8%,transparent)}
.fbk-blocks i[data-on]{background:color-mix(in oklab,var(--fd-bad) 38%,transparent)}
.fbk-model[data-status=trying] .fbk-blocks i[data-on]{background:var(--fd-accent)}
.fbk-model[data-status=answered] .fbk-blocks i[data-on]{background:color-mix(in oklab,var(--fd-ok) 34%,transparent)}
.fbk-model[data-status=trying]{box-shadow:0 0 0 1px color-mix(in oklab,var(--fd-accent) 32%,transparent),0 0 0 4px color-mix(in oklab,var(--fd-accent) 8%,transparent),0 0 0 .5px var(--fd-border),var(--ui-shadow-xs)}
.fbk-model[data-status=answered]{box-shadow:0 0 0 1px color-mix(in oklab,var(--fd-ok) 34%,transparent),0 0 0 4px color-mix(in oklab,var(--fd-ok) 7%,transparent),0 0 0 .5px var(--fd-border),var(--ui-shadow-xs)}
.fbk-pop{position:absolute;top:calc(100% + 6px);left:0;z-index:var(--ui-z-tooltip);display:grid;gap:10px;width:280px;max-width:calc(100cqw - 28px);padding:12px;border-radius:var(--ui-radius-xl);background:var(--fd-card);color:var(--fd-ink);box-shadow:0 0 0 .5px var(--fd-border),var(--ui-shadow-lg);text-align:left;white-space:normal;opacity:0;visibility:hidden;pointer-events:none;transform:translateY(-4px);transition:opacity var(--ui-duration-fast) var(--ui-ease-standard),transform var(--ui-duration-fast) var(--ui-ease-standard),visibility var(--ui-duration-fast)}
.fbk-node--to>.fbk-pop{left:auto;right:0}
.fbk-hov:hover>.fbk-pop,.fbk-hov:focus>.fbk-pop,.fbk-hov:focus-visible>.fbk-pop{opacity:1;visibility:visible;transform:translateY(0)}
.fbk-pop-head{display:flex;align-items:center;gap:8px;min-width:0}
.fbk-pop-logo{display:grid;place-items:center;width:26px;height:26px;flex:none;overflow:hidden;border-radius:var(--ui-radius-md);background:var(--fd-card);box-shadow:0 0 0 .5px var(--fd-border);color:var(--fd-dim)}
.fbk-pop-logo svg{width:16px;height:16px}
.fbk-pop-who{display:grid;flex:1 1 auto;min-width:0}
.fbk-pop-title{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:16px;font-weight:600;color:var(--fd-ink)}
.fbk-pop-sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;line-height:14px;color:var(--fd-dim)}
.fbk-pop-badge{flex:none;border-radius:var(--ui-radius-full);padding:2px 7px;font-size:10px;line-height:14px;font-weight:500;background:color-mix(in oklab,var(--fd-dim) 14%,transparent);color:var(--fd-dim)}
.fbk-pop-badge[data-tone=answered]{background:color-mix(in oklab,var(--fd-ok) 12%,transparent);color:var(--fd-ok)}
.fbk-pop-badge[data-tone=failed]{background:color-mix(in oklab,var(--fd-bad) 12%,transparent);color:var(--fd-bad)}
.fbk-pop-badge[data-tone=trying]{background:color-mix(in oklab,var(--fd-accent) 12%,transparent);color:var(--fd-accent)}
.fbk-pop-quote{display:block;padding:8px 10px;border-radius:var(--ui-radius-md);background:color-mix(in oklab,var(--fd-ink) 4%,var(--fd-card));color:color-mix(in oklab,var(--fd-ink) 82%,transparent);font-size:11.5px;line-height:16px;max-height:72px;overflow:hidden}
.fbk-pop-rows{display:grid;gap:5px}
.fbk-pop-row{display:flex;align-items:baseline;justify-content:space-between;gap:12px;font-size:11px;line-height:15px}
.fbk-pop-label{flex:none;color:var(--fd-dim)}
.fbk-pop-value{min-width:0;text-align:right;color:var(--fd-ink);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.fbk-links{display:block;overflow:visible;pointer-events:none}
.fbk-links--wide{width:48px}
.fbk-links--in{grid-area:in}.fbk-links--out{grid-area:out}
.fbk-links--tree{display:none;width:44px}
.fbk-link{fill:none;stroke:var(--fd-line);stroke-width:1.25;stroke-linecap:round;stroke-dasharray:.012 .028;transition:stroke var(--ui-duration-normal) var(--ui-ease-standard)}
.fbk-link[data-status=skipped]{opacity:.5}
.fbk-link[data-status=failed]{stroke:color-mix(in oklab,var(--fd-bad) 42%,transparent);stroke-dasharray:.03 .032;animation:fbk-dash var(--ui-duration-slow) var(--ui-ease-out) both}
.fbk-link[data-status=trying]{stroke:color-mix(in oklab,var(--fd-accent) 32%,transparent);stroke-dasharray:1;animation:fbk-draw var(--ui-duration-slow) var(--ui-ease-out) both}
.fbk-link[data-status=answered]{stroke:color-mix(in oklab,var(--fd-ok) 86%,transparent);stroke-dasharray:1;animation:fbk-draw var(--ui-duration-slow) var(--ui-ease-out) both}
.fbk-light{pointer-events:none}
.fbk-retry-wrap{display:flex;justify-content:center;padding:0 16px 16px}
.fbk-retry{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border-radius:var(--ui-radius-lg);background:var(--fd-card);color:var(--fd-ink);box-shadow:0 0 0 1px var(--fd-border),var(--ui-shadow-xs);font-size:12px;line-height:16px;font-weight:500;cursor:pointer;transition:background-color var(--ui-duration-fast) var(--ui-ease-standard)}
.fbk-retry:hover{background:color-mix(in oklab,var(--fd-ink) 5%,var(--fd-card))}
.fbk-retry:focus-visible{outline:2px solid var(--fd-ring);outline-offset:2px}
.fbk-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
@keyframes fbk-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes fbk-dash{from{stroke-dashoffset:1.2;opacity:.25}to{stroke-dashoffset:0;opacity:1}}
@keyframes fbk-shimmer{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes fbk-swap{from{opacity:0;transform:translateY(2px)}to{opacity:1;transform:translateY(0)}}
.fbk-summary[data-state=trying] .fbk-state::before{animation:fbk-shimmer calc(var(--ui-duration-slow) * 6) var(--ui-ease-in-out) infinite}
@container fbk (max-width: 679px){.fbk-provider{display:none}}
@container fbk (max-width: 519px){
.fbk-bar{min-height:0}
.fbk-flow{grid-template-columns:44px minmax(0,1fr);grid-template-areas:"from from" "tree models";justify-content:stretch;align-items:start;padding:16px 14px;column-gap:0;row-gap:0}
.fbk-flow[data-empty=true]{grid-template-columns:minmax(0,1fr);grid-template-areas:"from" "models"}
.fbk-links--wide,.fbk-node--to{display:none}
.fbk-links--tree{display:block;grid-area:tree;align-self:start}
.fbk-mid{grid-area:models;margin-top:12px;padding-right:2px}
.fbk-node--from>.fbk-pop{max-width:calc(100cqw - 28px)}
.fbk-model>.fbk-pop{max-width:calc(100cqw - 70px)}
}
@media (prefers-reduced-motion: reduce){
.fbk *,.fbk *::before,.fbk *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}
}
`;

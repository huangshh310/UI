// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * Metro：在线路图上对比直达与换乘出行方案，切换路线即可加深高亮对应区段并突出显示预计耗时。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type MetroProps = Omit<UxElementProps, "spec">;
const METRO_SPEC: UxElementSpec = {
  id: "107",
  slug: "metro",
  fluid: true,
  css: ".u107{width:100%;max-width:400px;min-width:0;font-size:13px}.u107 button{font:inherit;color:inherit;cursor:pointer}.u107 input[type=range]{min-width:0;width:100%;accent-color:var(--ux-accent)}.u107 .sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.u107 .map{height:200px;background:var(--ux-surface-2);border-radius:22px 4px;overflow:hidden}.u107 svg{width:100%;height:100%}.u107 .route{fill:none;stroke:#378a96;stroke-width:8;stroke-linecap:round;transition:opacity .3s}.u107 .alt{stroke:#bd8750;opacity:.2}.u107[data-route=alt] .alt{opacity:1}.u107[data-route=alt] .main{opacity:.2}.u107 circle{fill:var(--ux-surface);stroke:var(--ux-ink-2);stroke-width:2.5}.u107 svg text{fill:var(--ux-ink);font-size:12px;font-weight:600}.u107 .options{display:flex;justify-content:center;gap:8px;margin-top:14px}.u107 .options button{padding:10px 13px;min-height:44px;border:1px solid var(--ux-line-2);border-radius:24px;background:transparent;font-size:13px}.u107 .options button[aria-pressed=true]{border-color:var(--ux-accent);color:var(--ux-accent);background:var(--ux-accent-soft)}",
  html: '<div class="ux u107"><div class="map"><svg viewBox="0 0 360 180" role="img" aria-label="Line map with Central, Plaza, Garden, Harbor and Coast stations"><path class="route main" d="M30 130H130L210 55H330"/><path class="route alt" d="M30 130L105 45H175L250 130H330V55"/><g><circle cx="30" cy="130" r="7"/><circle cx="130" cy="130" r="7"/><circle cx="210" cy="55" r="7"/><circle cx="105" cy="45" r="7"/><circle cx="250" cy="130" r="7"/><circle cx="330" cy="55" r="7"/></g><text x="18" y="153">Central</text><text x="116" y="153">Plaza</text><text x="191" y="34">Garden</text><text x="89" y="25">Museum</text><text x="236" y="154">Harbor</text><text x="312" y="34">Coast</text></svg></div><div class="options"><button data-route="main" aria-pressed="true">Direct · 18 min</button><button data-route="alt" aria-pressed="false">Transfer · 24 min</button></div></div>',
  script:
    '(()=>{const root=document.currentScript.previousElementSibling,q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];function select(r){root.dataset.route=r;qa(".options button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.route===r))}qa(".options button").forEach(b=>b.onclick=()=>select(b.dataset.route));})();',
};
export const Metro = (props: MetroProps) => <UxElement spec={METRO_SPEC} {...props} />;

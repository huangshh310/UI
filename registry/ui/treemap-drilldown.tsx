// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * TreemapDrilldown：按文件夹体积切分面积的矩形树图，点击任意分类区块可下钻查看内部构成并支持返回上一级。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type TreemapDrilldownProps = Omit<UxElementProps, "spec">;
const TREEMAP_DRILLDOWN_SPEC: UxElementSpec = {
  id: "152",
  slug: "treemap-drilldown",
  fluid: true,
  css: '.u152{width:100%;max-width:390px;padding:16px;position:relative;font-size:13px;line-height:1.45}.u152 button{border:1px solid var(--ux-line-2);background:var(--ux-surface);padding:8px 12px;border-radius:10px;min-height:44px;font-size:12px;transition:background .2s,transform .3s var(--ux-ease)}.u152 button[aria-pressed="true"]{background:var(--ux-accent-soft);border-color:var(--ux-accent)}.u152 button:active{transform:scale(.97)}.u152 small{color:var(--ux-ink-2);font-size:12px}.u152 .status{margin-top:10px;color:var(--ux-ink-2);font-size:12px;line-height:1.5}.u152 .status b{color:var(--ux-ink)}.u152 .controls{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}.u152 svg{display:block;width:100%;overflow:visible}.u152 svg text{font-family:inherit;fill:var(--ux-ink-2);font-size:11px}.u152 .gridline{stroke:var(--ux-line-2);fill:none}.u152 input[type="range"]{width:100%;height:44px;accent-color:var(--ux-accent);margin:0}.u152 .inline{display:flex;align-items:center;justify-content:space-between;gap:12px}\n.u152{padding:0;overflow:hidden}.u152 .head{padding:18px 18px 0}.u152 .path{padding:0 18px 10px;display:flex;align-items:center;gap:8px;color:var(--ux-ink-2)}.u152 .map{height:205px;display:grid;grid-template-columns:1.35fr 1fr;grid-template-rows:1.1fr .9fr;gap:5px;padding:0 12px}.u152 .map button{color:#fff;border:0;display:flex;flex-direction:column;justify-content:end;align-items:start;padding:14px;border-radius:7px;transition:transform .35s,background .4s;font-weight:700}.u152 .map button:first-child{grid-row:span 2;background:#357A64}.u152 .map button:nth-child(2){background:#4F6DA5}.u152 .map button:nth-child(3){background:#B06447}.u152 .map small{color:#fff;font-weight:400;margin-top:5px}.u152 .status{padding:0 18px}.u152 .back{border:0;background:transparent;min-height:28px;padding:3px}.u152 .map button{animation:u152-enter .45s var(--ux-ease)}@keyframes u152-enter{from{transform:scale(.92)}to{transform:scale(1)}}.u152 .map.zoom{grid-template-columns:1fr 1fr 1fr;grid-template-rows:1fr}.u152 .map.zoom button:first-child{grid-row:auto}.u152{min-height:0;box-shadow:none}.u152 .status{background:transparent;border:0;padding:0;min-height:0;height:auto}.u152 .inline{margin-bottom:8px}.u152{padding:12px;background:transparent;overflow:visible}.u152 .path{padding:0 0 8px;min-height:44px;font-size:12px}.u152 .back{min-width:44px;min-height:44px}.u152 .map{padding:0;height:210px}.u152 .map button:first-child{background:#3E6585}.u152 .map button:nth-child(2){background:#466F8C}.u152 .map button:nth-child(3){background:#56717F}.u152 .map button{font-size:14px}.u152 .map small{font-size:12px}',
  html: '<div class="ux u152"><div class="path" aria-live="polite"><button class="back" aria-label="Parent folder">↖</button><span>All storage</span></div><div class="map"></div></div>',
  script:
    "(()=>{const root=document.currentScript.previousElementSibling;const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];let folder=false;function draw(){const d=folder?[['Raw video','12 GB'],['Photos','8 GB'],['Audio','4 GB']]:[['Media','24 GB'],['Projects','16 GB'],['Documents','8 GB']];q('.map').classList.toggle('zoom',folder);q('.map').innerHTML=d.map((x,i)=>`<button data-i=\"${i}\">${x[0]}<small>${x[1]}</small></button>`).join('');q('.path span').textContent=folder?'All storage / Media':'All storage';root.dataset.state=folder?'media':'root'}q('.map').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(!folder&&+b.dataset.i===0){folder=true;draw();q('.back').focus()}else{qa('.map button').forEach(x=>x.setAttribute('aria-pressed',x===b));q('.path span').textContent=b.textContent;root.dataset.state='selected'+b.dataset.i}};q('.back').onclick=()=>{folder=false;draw();q('.map button').focus()};draw();})();",
};
export const TreemapDrilldown = (props: TreemapDrilldownProps) => (
  <UxElement spec={TREEMAP_DRILLDOWN_SPEC} {...props} />
);

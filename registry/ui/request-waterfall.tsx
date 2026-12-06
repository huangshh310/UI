// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * RequestWaterfall：网络请求耗时瀑布图将加载拆解为等待、TLS 与传输阶段，点击请求名称可聚焦高亮其传输阶段耗时。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type RequestWaterfallProps = Omit<UxElementProps, "spec">;
const REQUEST_WATERFALL_SPEC: UxElementSpec = {
  id: "168",
  slug: "request-waterfall",
  fluid: true,
  css: '.u168{width:100%;max-width:390px;padding:16px;position:relative;font-size:13px;line-height:1.45}.u168 button{border:1px solid var(--ux-line-2);background:var(--ux-surface);padding:8px 12px;border-radius:10px;min-height:44px;font-size:12px;transition:background .2s,transform .3s var(--ux-ease)}.u168 button[aria-pressed="true"]{background:var(--ux-accent-soft);border-color:var(--ux-accent)}.u168 button:active{transform:scale(.97)}.u168 small{color:var(--ux-ink-2);font-size:12px}.u168 .status{margin-top:10px;color:var(--ux-ink-2);font-size:12px;line-height:1.5}.u168 .status b{color:var(--ux-ink)}.u168 .controls{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}.u168 svg{display:block;width:100%;overflow:visible}.u168 svg text{font-family:inherit;fill:var(--ux-ink-2);font-size:11px}.u168 .gridline{stroke:var(--ux-line-2);fill:none}.u168 input[type="range"]{width:100%;height:44px;accent-color:var(--ux-accent);margin:0}.u168 .inline{display:flex;align-items:center;justify-content:space-between;gap:12px}\n.u168{border-radius:16px;border:1px solid var(--ux-line-2);padding:15px}.u168 .requests{display:flex;flex-direction:column;gap:9px;margin-top:18px}.u168 .req{display:grid;grid-template-columns:76px 1fr;gap:8px;padding:4px;background:transparent;border:0;text-align:left;min-height:31px}.u168 .req>span:first-child{font-size:10px;white-space:nowrap}.u168 .lane{display:flex;position:relative;height:16px;margin-left:var(--offset);border-radius:3px;overflow:hidden;transition:transform .4s,box-shadow .3s}.u168 .lane i{width:var(--w);background:var(--col);flex:none}.u168 .req[aria-pressed="true"]{background:var(--ux-accent-soft)}.u168 .req[aria-pressed="true"] .lane{transform:scaleY(1.25);box-shadow:0 0 0 2px var(--ux-accent-soft)}.u168 .legend{display:flex;gap:10px;margin-top:16px;font-size:10px;color:var(--ux-ink-2)}.u168 .legend i{width:7px;height:7px;display:inline-block;margin-right:4px;background:var(--c)}.u168{min-height:0;box-shadow:none}.u168 .status{background:transparent;border:0;padding:0;min-height:0;height:auto}.u168 .inline{margin-bottom:8px}.u168{border:0;background:transparent;border-radius:0}.u168 .requests{margin-top:0;gap:3px}.u168 .req{align-items:center;min-height:34px;grid-template-columns:83px 1fr;gap:10px;padding:0 10px;border-radius:8px;transition:background .15s}.u168 .req:hover{background:var(--ux-surface-2)}.u168 .req>span:first-child{font-size:12px}.u168 .legend{font-size:12px;margin-top:10px}.u168 .status{margin-top:8px}',
  html: '<div class="ux u168"><div class="requests"></div><div class="legend"><span><i style="--c:#9B85BD"></i>Wait</span><span><i style="--c:#668EBC"></i>TLS</span><span><i style="--c:#449D81"></i>Transfer</span></div><div class="status" aria-live="polite"></div></div>',
  script:
    "(()=>{const root=document.currentScript.previousElementSibling;const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];const d=[['document',0,40,30,90],['app.js',40,60,20,75],['theme.css',55,35,20,30],['cover.webp',95,80,25,125],['fonts.woff2',100,40,20,80]];q('.requests').innerHTML=d.map((x,i)=>`<button class=\"req\" data-k=\"${i}\" aria-label=\"${x[0]} request details\"><span>${x[0]}</span><span class=\"lane\" style=\"--offset:${x[1]/400*100}%;width:${(x[2]+x[3]+x[4])/400*100}%\">${x.slice(2).map((v,j)=>`<i style=\"--w:${v/(x[2]+x[3]+x[4])*100}%;--col:${['#9B85BD','#668EBC','#449D81'][j]}\"></i>`).join('')}</span></button>`).join('');function choose(k){qa('.req').forEach((b,i)=>b.setAttribute('aria-pressed',i===k));q('.status').innerHTML=k<0?'Page load · 400 ms':`${d[k][0]} · transfer <b>${d[k][4]} ms</b>`;root.dataset.state=String(k)}qa('.req').forEach((b,i)=>b.onclick=()=>choose(root.dataset.state===String(i)?-1:i));choose(-1);})();",
};
export const RequestWaterfall = (props: RequestWaterfallProps) => (
  <UxElement spec={REQUEST_WATERFALL_SPEC} {...props} />
);

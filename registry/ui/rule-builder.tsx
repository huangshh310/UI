// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * RuleBuilder：受众筛选条件分支编辑器，通过且或逻辑组合购买次数与地域条件，修改条件值或逻辑符即刻重算人数。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type RuleBuilderProps = Omit<UxElementProps, "spec">;
const RULE_BUILDER_SPEC: UxElementSpec = {
  id: "132",
  slug: "rule-builder",
  fluid: true,
  css: '.u132{width:min(100%,370px);font-size:14px;line-height:1.6;color:var(--ux-ink)}.u132 button,.u132 input,.u132 textarea,.u132 select{font:inherit;color:inherit;max-width:100%;min-width:0}.u132 button{cursor:pointer;min-height:44px;border:1px solid var(--ux-line-2);border-radius:8px;background:var(--ux-surface);padding:8px 12px}.u132 input,.u132 textarea,.u132 select{border:1px solid var(--ux-line-2);border-radius:6px;background:var(--ux-surface);padding:8px 10px}.u132 .quiet{color:var(--ux-ink-2)}.u132 .primary{background:var(--ux-accent);color:var(--ux-accent-ink);border-color:transparent}.u132 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.u132 [hidden]{display:none!important}.u132 :focus-visible:not(input,textarea,select,[contenteditable]){outline:2px solid var(--ux-accent);outline-offset:2px}.u132 :is(input:not([type="checkbox"],[type="radio"],[type="range"]),textarea,select):focus-visible{outline:none;border-color:var(--ux-accent)}@media(prefers-reduced-motion:reduce){.u132 *{animation:none!important;transition:none!important}}\n.u132{padding:16px 0}.u132 .logic{border-left:2px solid var(--ux-accent);padding-left:20px}.u132 .rule{display:flex;align-items:center;gap:8px;min-height:48px}.u132 .rule b{font-size:14px;font-weight:500;flex:none}.u132 select{border:0;background:var(--ux-surface-2);min-height:44px;padding:8px}.u132 [data-op]{width:104px}.u132 [data-num]{width:63px}.u132 [data-city]{width:110px}.u132 [data-mode]{margin:13px 0;border:0;border-radius:100px;color:var(--ux-accent);background:var(--ux-accent-soft);font:700 12px ui-monospace,monospace;padding:8px 16px}.u132 .out{padding:23px 0 0 21px;color:var(--ux-ink-2)}.u132 output{font-size:32px;font-weight:750;color:var(--ux-accent);padding-right:8px}',
  html: '<div class="ux u132"><div class="logic"><label class="rule"><b>Purchases</b><input data-num type="number" min="0" max="20" value="3" aria-label="Purchase count threshold"><span>times</span><select data-op aria-label="Purchase comparison"><option value="gte">or more</option><option value="lte">or fewer</option></select></label><button data-mode aria-label="Condition operator">AND</button><label class="rule"><b>Region</b><select data-city aria-label="Region"><option>Seoul</option><option>Busan</option></select></label></div><div class="out"><output>2</output>people match</div></div>',
  script:
    "(()=>{const root=document.currentScript.previousElementSibling,$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],esc=v=>String(v).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));const motion=(node,frames,opts={})=>{if(node?.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)node.animate(frames,{duration:220,easing:'cubic-bezier(.2,.8,.2,1)',...opts})};const records=[['Seoul',5],['Seoul',2],['Busan',4],['Seoul',6],['Busan',1],['Busan',7]];let mode='AND';function render(){const n=+$('[data-num]').value;const count=records.filter(([city,v])=>{const a=$('[data-op]').value==='gte'?v>=n:v<=n,b=city===$('[data-city]').value;return mode==='AND'?a&&b:a||b}).length;$('output').textContent=count;$('[data-mode]').textContent=mode;root.dataset.logicMode=mode}$$('input,select').forEach(i=>i.oninput=render);$('[data-mode]').onclick=()=>{mode=mode==='AND'?'OR':'AND';render();motion($('output'),[{transform:'translateY(5px)'},{transform:'none'}])};render();})();",
};
export const RuleBuilder = (props: RuleBuilderProps) => (
  <UxElement spec={RULE_BUILDER_SPEC} {...props} />
);

// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * UnitConverter：支持双向实时联动换算的长度单位转换器，修改任一侧数值或切换计量单位后另一侧立即更新。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type UnitConverterProps = Omit<UxElementProps, "spec">;
const UNIT_CONVERTER_SPEC: UxElementSpec = {
  id: "133",
  slug: "unit-converter",
  fluid: true,
  css: '.u133{width:min(100%,370px);font-size:14px;line-height:1.6;color:var(--ux-ink)}.u133 button,.u133 input,.u133 textarea,.u133 select{font:inherit;color:inherit;max-width:100%;min-width:0}.u133 button{cursor:pointer;min-height:44px;border:1px solid var(--ux-line-2);border-radius:8px;background:var(--ux-surface);padding:8px 12px}.u133 input,.u133 textarea,.u133 select{border:1px solid var(--ux-line-2);border-radius:6px;background:var(--ux-surface);padding:8px 10px}.u133 .quiet{color:var(--ux-ink-2)}.u133 .primary{background:var(--ux-accent);color:var(--ux-accent-ink);border-color:transparent}.u133 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.u133 [hidden]{display:none!important}.u133 :focus-visible:not(input,textarea,select,[contenteditable]){outline:2px solid var(--ux-accent);outline-offset:2px}.u133 :is(input:not([type="checkbox"],[type="radio"],[type="range"]),textarea,select):focus-visible{outline:none;border-color:var(--ux-accent)}@media(prefers-reduced-motion:reduce){.u133 *{animation:none!important;transition:none!important}}\n.u133{padding:18px 5px 25px;border-bottom:3px solid var(--ux-ink)}.u133 .ruler{height:35px;margin-bottom:25px;background:repeating-linear-gradient(90deg,var(--ux-line-2) 0 1px,transparent 1px 14px);mask-image:linear-gradient(black 45%,transparent 100%)}.u133 .convert{display:grid;grid-template-columns:1fr 27px 1fr;gap:8px;align-items:center}.u133 .well input{display:block;width:100%;padding:4px 0;border:0;border-radius:0;border-bottom:1px solid var(--ux-accent);background:transparent;font:700 25px/1.6 ui-monospace,monospace}.u133 .well select{width:100%;border:0;background:transparent;padding:8px 0;min-height:44px}.u133 .equals{color:var(--ux-ink-2);font-size:24px;text-align:center}.u133 .well input:focus-visible{outline:none;border-bottom-color:var(--ux-accent);box-shadow:0 1px 0 var(--ux-accent)}',
  html: '<div class="ux u133"><div class="ruler" aria-hidden="true"></div><div class="convert"><label class="well"><input data-a type="number" value="12" step="any" aria-label="Input length"><select data-from aria-label="Input unit"><option value="cm">cm</option><option value="in">inch</option><option value="m">m</option></select></label><span class="equals" aria-hidden="true">=</span><label class="well"><input data-b type="number" step="any" aria-label="Converted length"><select data-to aria-label="Output unit"><option value="in">inch</option><option value="cm">cm</option><option value="m">m</option></select></label></div></div>',
  script:
    "(()=>{const root=document.currentScript.previousElementSibling,$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],esc=v=>String(v).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));const motion=(node,frames,opts={})=>{if(node?.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)node.animate(frames,{duration:220,easing:'cubic-bezier(.2,.8,.2,1)',...opts})};const units={cm:1,in:2.54,m:100};function render(reverse=false){const a=$('[data-a]'),b=$('[data-b]'),f=$('[data-from]').value,t=$('[data-to]').value,src=reverse?b:a,dst=reverse?a:b;dst.value=+(Number(src.value)*(reverse?units[t]/units[f]:units[f]/units[t])).toFixed(4);motion(dst,[{transform:'translateY(3px)'},{transform:'none'}])}$$('[data-a],[data-from],[data-to]').forEach(i=>i.oninput=()=>render());$('[data-b]').oninput=()=>render(true);render();})();",
};
export const UnitConverter = (props: UnitConverterProps) => (
  <UxElement spec={UNIT_CONVERTER_SPEC} {...props} />
);

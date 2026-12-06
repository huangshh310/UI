// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * RecipeScale：食谱份量换算卡片根据设定的用餐人数按等比例实时重算所有食材用量，方便快速调整烹饪备料清单。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type RecipeScaleProps = Omit<UxElementProps, "spec">;
const RECIPE_SCALE_SPEC: UxElementSpec = {
  id: "135",
  slug: "recipe-scale",
  fluid: true,
  css: '.u135{width:min(100%,370px);font-size:14px;line-height:1.6;color:var(--ux-ink)}.u135 button,.u135 input,.u135 textarea,.u135 select{font:inherit;color:inherit;max-width:100%;min-width:0}.u135 button{cursor:pointer;min-height:44px;border:1px solid var(--ux-line-2);border-radius:8px;background:var(--ux-surface);padding:8px 12px}.u135 input,.u135 textarea,.u135 select{border:1px solid var(--ux-line-2);border-radius:6px;background:var(--ux-surface);padding:8px 10px}.u135 .quiet{color:var(--ux-ink-2)}.u135 .primary{background:var(--ux-accent);color:var(--ux-accent-ink);border-color:transparent}.u135 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.u135 [hidden]{display:none!important}.u135 :focus-visible:not(input,textarea,select,[contenteditable]){outline:2px solid var(--ux-accent);outline-offset:2px}.u135 :is(input:not([type="checkbox"],[type="radio"],[type="range"]),textarea,select):focus-visible{outline:none;border-color:var(--ux-accent)}@media(prefers-reduced-motion:reduce){.u135 *{animation:none!important;transition:none!important}}\n.u135{background:var(--ux-surface);border-radius:2px 15px 15px 2px;border-left:5px double var(--ux-line-2);padding:22px 24px;box-shadow:0 8px 20px var(--ux-shadow)}.u135 .recipe{font:700 25px/1.4 Georgia,\'Apple SD Gothic Neo\',serif;margin:0 0 20px}.u135 .serving{display:flex;align-items:center;gap:10px;padding-bottom:15px;margin-bottom:3px;border-bottom:1px solid var(--ux-line)}.u135 .serving>span{flex:1;color:var(--ux-ink-2)}.u135 .serving button{width:44px;padding:0;border-radius:50%;font-size:20px;color:var(--ux-accent)}.u135 output{font-size:21px;font-weight:750}.u135 .ingredient{display:flex;align-items:center;justify-content:space-between;padding:11px 0;border-bottom:1px solid var(--ux-line)}.u135 .ingredient:last-child{border:0}.u135 .ingredient b{font:600 14px ui-monospace,monospace}.u135 button:disabled{opacity:.4}',
  html: '<div class="ux u135"><h3 class="recipe">Lemon pancakes</h3><div class="serving"><span>Servings</span><button data-less aria-label="Fewer servings">−</button><output>2</output><button data-more aria-label="More servings">+</button></div><div class="ingredients"><div class="ingredient"><span>Flour</span><b data-qty="120"></b></div><div class="ingredient"><span>Milk</span><b data-qty="160" data-unit="ml"></b></div><div class="ingredient"><span>Sugar</span><b data-qty="20"></b></div></div></div>',
  script:
    "(()=>{const root=document.currentScript.previousElementSibling,$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],esc=v=>String(v).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));const motion=(node,frames,opts={})=>{if(node?.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)node.animate(frames,{duration:220,easing:'cubic-bezier(.2,.8,.2,1)',...opts})};let servings=2;function render(){$('output').textContent=servings;$$('[data-qty]').forEach(e=>e.textContent=(+e.dataset.qty*servings/2)+' '+(e.dataset.unit||'g'));$('[data-less]').disabled=servings<=1;$('[data-more]').disabled=servings>=8}$('[data-more]').onclick=()=>{servings=Math.min(8,servings+1);render();$$('[data-qty]').forEach(o=>motion(o,[{transform:'translateY(3px)'},{transform:'none'}]))};$('[data-less]').onclick=()=>{servings=Math.max(1,servings-1);render()};render();})();",
};
export const RecipeScale = (props: RecipeScaleProps) => (
  <UxElement spec={RECIPE_SCALE_SPEC} {...props} />
);

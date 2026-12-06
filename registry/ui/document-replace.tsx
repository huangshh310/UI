// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * DocumentReplace：实时高亮正文中所有匹配词并支持一键全部替换的查找替换面板，大幅简化文本批量修订操作。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type DocumentReplaceProps = Omit<UxElementProps, "spec">;
const DOCUMENT_REPLACE_SPEC: UxElementSpec = {
  id: "128",
  slug: "document-replace",
  fluid: true,
  css: '.u128{width:min(100%,370px);font-size:14px;line-height:1.6;color:var(--ux-ink)}.u128 button,.u128 input,.u128 textarea,.u128 select{font:inherit;color:inherit;max-width:100%;min-width:0}.u128 button{cursor:pointer;min-height:44px;border:1px solid var(--ux-line-2);border-radius:8px;background:var(--ux-surface);padding:8px 12px}.u128 input,.u128 textarea,.u128 select{border:1px solid var(--ux-line-2);border-radius:6px;background:var(--ux-surface);padding:8px 10px}.u128 .quiet{color:var(--ux-ink-2)}.u128 .primary{background:var(--ux-accent);color:var(--ux-accent-ink);border-color:transparent}.u128 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.u128 [hidden]{display:none!important}.u128 :focus-visible:not(input,textarea,select,[contenteditable]){outline:2px solid var(--ux-accent);outline-offset:2px}.u128 :is(input:not([type="checkbox"],[type="radio"],[type="range"]),textarea,select):focus-visible{outline:none;border-color:var(--ux-accent)}@media(prefers-reduced-motion:reduce){.u128 *{animation:none!important;transition:none!important}}\n.u128{background:var(--ux-surface);border-radius:2px;padding:21px 23px 25px;border-top:2px solid var(--ux-accent);box-shadow:0 8px 18px var(--ux-shadow)}.u128 .search{display:grid;grid-template-columns:1fr 15px 1fr 44px;gap:6px;align-items:center}.u128 .search input{width:100%;font-size:14px;border:0;border-bottom:1px solid var(--ux-line-2);border-radius:0;padding:8px 2px;background:transparent}.u128 [data-apply]{padding:6px;min-width:44px}.u128 .paper{font:17px/2.1 Georgia,\'Apple SD Gothic Neo\',serif;padding-top:26px;white-space:pre-wrap}.u128 mark{background:color-mix(in srgb,var(--ux-warn) 24%,transparent);color:inherit;border-radius:2px}.u128 [data-apply]:disabled{opacity:.5}',
  html: '<div class="ux u128"><div class="search"><input data-find value="garden" aria-label="Find"><span class="quiet" aria-hidden="true">→</span><input data-replace value="forest" aria-label="Replace with"><button class="primary" data-apply aria-label="Replace all">↵</button></div><div class="paper" aria-label="Document being edited"></div><span class="sr" data-state aria-live="polite"></span></div>',
  script:
    "(()=>{const root=document.currentScript.previousElementSibling,$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],esc=v=>String(v).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));const motion=(node,frames,opts={})=>{if(node?.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)node.animate(frames,{duration:220,easing:'cubic-bezier(.2,.8,.2,1)',...opts})};let text='Sunlight reached the small garden.\\nWe found new leaves in the garden.\\nWe will tend the garden again tomorrow.';function render(){const q=$('[data-find]').value,count=q?text.split(q).length-1:0;$('.paper').innerHTML=q?text.split(q).map(esc).join('<mark>'+esc(q)+'</mark>'):esc(text);$('[data-apply]').disabled=!count;$('[data-state]').textContent=count+(count===1?' match':' matches')}$$('input').forEach(i=>i.oninput=render);$('[data-apply]').onclick=()=>{const q=$('[data-find]').value,count=text.split(q).length-1;text=text.split(q).join($('[data-replace]').value);render();$('[data-state]').textContent=count+' replaced';motion($('.paper'),[{opacity:.65},{opacity:1}])};render();})();",
};
export const DocumentReplace = (props: DocumentReplaceProps) => (
  <UxElement spec={DOCUMENT_REPLACE_SPEC} {...props} />
);

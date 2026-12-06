// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * DocumentNotes：为正文每句话挂载专属旁注的批注编辑器，点击句末加号即可原地展开或收起对应便签并留存内容。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type DocumentNotesProps = Omit<UxElementProps, "spec">;
const DOCUMENT_NOTES_SPEC: UxElementSpec = {
  id: "139",
  slug: "document-notes",
  fluid: true,
  css: '.u139{width:min(100%,370px);font-size:14px;line-height:1.6;color:var(--ux-ink)}.u139 button,.u139 input,.u139 textarea,.u139 select{font:inherit;color:inherit;max-width:100%;min-width:0}.u139 button{cursor:pointer;min-height:44px;border:1px solid var(--ux-line-2);border-radius:8px;background:var(--ux-surface);padding:8px 12px}.u139 input,.u139 textarea,.u139 select{border:1px solid var(--ux-line-2);border-radius:6px;background:var(--ux-surface);padding:8px 10px}.u139 .quiet{color:var(--ux-ink-2)}.u139 .primary{background:var(--ux-accent);color:var(--ux-accent-ink);border-color:transparent}.u139 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.u139 [hidden]{display:none!important}.u139 :focus-visible:not(input,textarea,select,[contenteditable]){outline:2px solid var(--ux-accent);outline-offset:2px}.u139 :is(input:not([type="checkbox"],[type="radio"],[type="range"]),textarea,select):focus-visible{outline:none;border-color:var(--ux-accent)}@media(prefers-reduced-motion:reduce){.u139 *{animation:none!important;transition:none!important}}\n.u139{position:relative;background:var(--ux-surface);padding:27px 24px;border-left:2px solid var(--ux-line-2);box-shadow:0 8px 18px var(--ux-shadow)}.u139 h3{font:700 25px/1.4 Georgia,\'Apple SD Gothic Neo\',serif;margin:0 0 16px}.u139 .anchor{display:block;width:100%;text-align:left;border:0;background:transparent;padding:6px 0;font:16px/1.9 Georgia,\'Apple SD Gothic Neo\',serif;border-radius:0}.u139 .anchor:after{content:\'＋\';color:var(--ux-warn);padding-left:7px;font:12px sans-serif}.u139 .anchor[aria-pressed="true"]{text-decoration:underline;text-decoration-color:var(--ux-warn);text-underline-offset:6px}.u139 .margin{margin-top:14px;background:color-mix(in srgb,var(--ux-warn) 14%,var(--ux-surface));border-left:2px solid var(--ux-warn);padding:14px}.u139 textarea{border:0;background:transparent;padding:0;width:100%;height:60px;resize:none;font-size:14px;line-height:1.7}',
  html: '<div class="ux u139"><h3>A small forest in the city</h3><button class="anchor" data-anchor="0" aria-pressed="false">Rooftop gardens hold rainwater for a while.</button><button class="anchor" data-anchor="1" aria-pressed="false">Shade lowers the summer heat.</button><aside class="margin" hidden><textarea aria-label="Note for the selected sentence">Check the drainage too</textarea></aside></div>',
  script:
    "(()=>{const root=document.currentScript.previousElementSibling,$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],esc=v=>String(v).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));const motion=(node,frames,opts={})=>{if(node?.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)node.animate(frames,{duration:220,easing:'cubic-bezier(.2,.8,.2,1)',...opts})};let notes=['Check the drainage too',''],active=null;function render(){$$('[data-anchor]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.anchor===active)));$('.margin').hidden=active===null;if(active!==null)$('textarea').value=notes[active];root.dataset.notes=JSON.stringify(notes)}$$('[data-anchor]').forEach(b=>b.onclick=()=>{active=active===+b.dataset.anchor?null:+b.dataset.anchor;render();if(active!==null){$('textarea').focus();motion($('.margin'),[{transform:'translateY(-5px)',opacity:.6},{transform:'none',opacity:1}])}});$('textarea').oninput=()=>{notes[active]=$('textarea').value;root.dataset.notes=JSON.stringify(notes)};$('textarea').onkeydown=e=>{if(e.key==='Escape'){const b=$('[data-anchor=\"'+active+'\"]');active=null;render();b.focus()}};render();})();",
};
export const DocumentNotes = (props: DocumentNotesProps) => (
  <UxElement spec={DOCUMENT_NOTES_SPEC} {...props} />
);

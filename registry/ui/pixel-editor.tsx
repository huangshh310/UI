// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * PixelEditor：基于 8×8 网格的像素图标绘制工作台，点击或连续拖拽方格即可填色与擦除，轻松绘制极简图标。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type PixelEditorProps = Omit<UxElementProps, "spec">;
const PIXEL_EDITOR_SPEC: UxElementSpec = {
  id: "113",
  slug: "pixel-editor",
  fluid: true,
  css: ".u113{width:100%;max-width:400px;min-width:0;font-size:13px}.u113 button{font:inherit;color:inherit;cursor:pointer}.u113 input[type=range]{min-width:0;width:100%;accent-color:var(--ux-accent)}.u113 .sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.u113{max-width:264px;padding:4px}.u113 .pixels{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;aspect-ratio:1;padding:2px;background:var(--ux-line-2);border:5px solid var(--ux-surface);box-shadow:0 5px 18px var(--ux-shadow)}.u113 .pixel{border:0;border-radius:0;padding:0;min-height:0;aspect-ratio:1;background:var(--ux-surface);touch-action:none}.u113 .pixel[aria-pressed=true]{background:var(--ux-accent)}",
  html: '<div class="ux u113"><div class="pixels" aria-label="8 × 8 pixel icon"></div></div>',
  script:
    "(()=>{const root=document.currentScript.previousElementSibling,q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];const initial=[10,11,12,13,17,22,25,30,33,38,41,46,50,51,52,53];let pixels=new Set(initial),drag=false,draw=true;q('.pixels').innerHTML=Array.from({length:64},(_,i)=>`<button class=\"pixel\" data-i=\"${i}\" aria-label=\"row ${Math.floor(i/8)+1}, column ${i%8+1}\" aria-pressed=\"false\"></button>`).join('');function paint(){qa('.pixel').forEach(b=>b.setAttribute('aria-pressed',pixels.has(+b.dataset.i)))}function dot(b){if(!b)return;draw?pixels.add(+b.dataset.i):pixels.delete(+b.dataset.i);paint()}qa('.pixel').forEach(b=>{b.onpointerdown=e=>{draw=!pixels.has(+b.dataset.i);drag=true;b.setPointerCapture(e.pointerId);dot(b)};b.onpointermove=e=>{if(drag&&b.hasPointerCapture(e.pointerId)){const el=document.elementFromPoint(e.clientX,e.clientY);if(el?.classList.contains('pixel'))dot(el)}};b.onpointerup=()=>drag=false;b.onpointercancel=()=>drag=false;b.onclick=e=>{if(e.detail===0){draw=!pixels.has(+b.dataset.i);dot(b)}}});root.onkeydown=e=>{if(e.key==='Escape'){pixels=new Set(initial);paint()}};paint();})();",
};
export const PixelEditor = (props: PixelEditorProps) => (
  <UxElement spec={PIXEL_EDITOR_SPEC} {...props} />
);

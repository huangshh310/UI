// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * CornerRadii：同步调节矩形四角圆润度的交互编辑器，拖拽左上角手柄即可让四个圆角联动并实时更新数值。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type CornerRadiiProps = Omit<UxElementProps, "spec">;
const CORNER_RADII_SPEC: UxElementSpec = {
  id: "120",
  slug: "corner-radii",
  fluid: true,
  css: '.u120{width:100%;max-width:400px;min-width:0;font-size:13px}.u120 button{font:inherit;color:inherit;cursor:pointer}.u120 input[type=range]{min-width:0;width:100%;accent-color:var(--ux-accent)}.u120 .sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.u120{max-width:340px}.u120 .shape-stage{height:245px;position:relative;display:grid;place-items:center;background:var(--ux-surface-2)}.u120 .shape{width:190px;height:145px;background:linear-gradient(150deg,#80a79b,#477768);border-radius:var(--r,20px);transition:border-radius .2s;position:relative}.u120 .handle{position:absolute;left:calc(50% - 109px);top:calc(50% - 85px);width:44px;height:44px;border:0;padding:0;background:transparent;touch-action:none;cursor:nwse-resize}.u120 .handle:before{content:"";position:absolute;left:15px;top:15px;width:12px;height:12px;background:var(--ux-surface);border:2px solid var(--ux-accent);border-radius:50%}.u120 output{position:absolute;bottom:19px;left:0;right:0;text-align:center;font-size:13px;color:var(--ux-ink-2)}',
  html: '<div class="ux u120"><div class="shape-stage"><div class="shape" aria-label="Corner radius sample"></div><button class="handle" aria-label="Radius of all four corners" role="slider" aria-valuemin="0" aria-valuemax="50" aria-valuenow="20"></button><output aria-live="polite">20 px</output></div></div>',
  script:
    "(()=>{const root=document.currentScript.previousElementSibling,q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)];let v=20,start;function set(n){v=Math.max(0,Math.min(50,Math.round(n)));root.style.setProperty('--r',v+'px');q('.handle').setAttribute('aria-valuenow',v);q('output').textContent=v+' px'}q('.handle').onkeydown=e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End','Escape'].includes(e.key)){e.preventDefault();set(e.key==='Escape'?20:e.key==='Home'?0:e.key==='End'?50:v+(['ArrowRight','ArrowDown'].includes(e.key)?5:-5))}};q('.handle').onpointerdown=e=>{start={x:e.clientX,v};e.currentTarget.setPointerCapture(e.pointerId)};q('.handle').onpointermove=e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))set(start.v+(e.clientX-start.x)/2)};})();",
};
export const CornerRadii = (props: CornerRadiiProps) => (
  <UxElement spec={CORNER_RADII_SPEC} {...props} />
);

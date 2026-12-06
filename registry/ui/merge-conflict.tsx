// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * MergeConflict：文本冲突行合并视图，逐行选择保留己方或团队版本后即可在原地实时拼接生成最终文档。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type MergeConflictProps = Omit<UxElementProps, "spec">;
const MERGE_CONFLICT_SPEC: UxElementSpec = {
  id: "149",
  slug: "merge-conflict",
  fluid: true,
  css: '.u149{width:min(100%,370px);font-size:14px;line-height:1.6;color:var(--ux-ink)}.u149 button,.u149 input,.u149 textarea,.u149 select{font:inherit;color:inherit;max-width:100%;min-width:0}.u149 button{cursor:pointer;min-height:44px;border:1px solid var(--ux-line-2);border-radius:8px;background:var(--ux-surface);padding:8px 12px}.u149 input,.u149 textarea,.u149 select{border:1px solid var(--ux-line-2);border-radius:6px;background:var(--ux-surface);padding:8px 10px}.u149 .quiet{color:var(--ux-ink-2)}.u149 .primary{background:var(--ux-accent);color:var(--ux-accent-ink);border-color:transparent}.u149 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.u149 [hidden]{display:none!important}.u149 :focus-visible:not(input,textarea,select,[contenteditable]){outline:2px solid var(--ux-accent);outline-offset:2px}.u149 :is(input:not([type="checkbox"],[type="radio"],[type="range"]),textarea,select):focus-visible{outline:none;border-color:var(--ux-accent)}@media(prefers-reduced-motion:reduce){.u149 *{animation:none!important;transition:none!important}}\n.u149{background:var(--ux-surface);padding:23px;border-radius:3px;box-shadow:0 8px 18px var(--ux-shadow)}.u149 .conflict{display:flex;flex-direction:column;gap:6px;padding:0 0 18px;margin:0 0 18px;border-bottom:1px solid var(--ux-line)}.u149 .conflict:last-child{padding:0;margin:0;border:0}.u149 .choice{text-align:left;border-radius:3px;border:0;border-left:2px solid var(--ux-line-2);background:var(--ux-surface-2);font:15px/1.8 Georgia,\'Apple SD Gothic Neo\',serif;min-height:49px;padding:8px 12px}.u149 .choice[aria-pressed="true"]{background:transparent;border-left-color:var(--ux-accent);padding-left:12px}.u149 .choice[aria-pressed="true"]:after{content:\' ✓\';color:var(--ux-accent);font:12px sans-serif}',
  html: '<div class="ux u149"><div class="conflict"><button class="choice" data-part="0" data-branch="0" aria-pressed="false" aria-label="Mine: The garden opens on Monday">The garden opens on Monday.</button><button class="choice" data-part="0" data-branch="1" aria-pressed="false" aria-label="Team: The garden opens on Tuesday">The garden opens on Tuesday.</button></div><div class="conflict"><button class="choice" data-part="1" data-branch="0" aria-pressed="false" aria-label="Mine: Visits are by reservation">Visits are by reservation.</button><button class="choice" data-part="1" data-branch="1" aria-pressed="false" aria-label="Team: Visitors may drop in freely">Visitors may drop in freely.</button></div></div>',
  script:
    "(()=>{const root=document.currentScript.previousElementSibling,$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],esc=v=>String(v).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));const motion=(node,frames,opts={})=>{if(node?.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)node.animate(frames,{duration:220,easing:'cubic-bezier(.2,.8,.2,1)',...opts})};const branches=[['The garden opens on Monday.','The garden opens on Tuesday.'],['Visits are by reservation.','Visitors may drop in freely.']];let chosen={};function render(){$$('[data-part]').forEach(b=>{const p=b.dataset.part,c=chosen[p],yes=c===+b.dataset.branch;b.hidden=c!==undefined&&!yes;b.setAttribute('aria-pressed',String(yes))});root.dataset.merged=branches.map((p,i)=>chosen[i]===undefined?'':p[chosen[i]]).filter(Boolean).join(' ');root.dataset.resolved=Object.keys(chosen).length}$$('[data-part]').forEach(b=>b.onclick=()=>{const p=b.dataset.part,v=+b.dataset.branch;if(chosen[p]===v)delete chosen[p];else chosen[p]=v;render();motion(b,[{transform:'translateY(3px)'},{transform:'none'}])});render();})();",
};
export const MergeConflict = (props: MergeConflictProps) => (
  <UxElement spec={MERGE_CONFLICT_SPEC} {...props} />
);

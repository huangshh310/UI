// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * SpreadsheetCells：支持实时计算汇总的轻量表格单元格，修改任意数值后每列小计与总计同步刷新。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type SpreadsheetCellsProps = Omit<UxElementProps, "spec">;
const SPREADSHEET_CELLS_SPEC: UxElementSpec = {
  id: "143",
  slug: "spreadsheet-cells",
  fluid: true,
  css: '.u143{width:min(100%,370px);font-size:14px;line-height:1.6;color:var(--ux-ink)}.u143 button,.u143 input,.u143 textarea,.u143 select{font:inherit;color:inherit;max-width:100%;min-width:0}.u143 button{cursor:pointer;min-height:44px;border:1px solid var(--ux-line-2);border-radius:8px;background:var(--ux-surface);padding:8px 12px}.u143 input,.u143 textarea,.u143 select{border:1px solid var(--ux-line-2);border-radius:6px;background:var(--ux-surface);padding:8px 10px}.u143 .quiet{color:var(--ux-ink-2)}.u143 .primary{background:var(--ux-accent);color:var(--ux-accent-ink);border-color:transparent}.u143 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.u143 [hidden]{display:none!important}.u143 :focus-visible:not(input,textarea,select,[contenteditable]){outline:2px solid var(--ux-accent);outline-offset:2px}.u143 :is(input:not([type="checkbox"],[type="radio"],[type="range"]),textarea,select):focus-visible{outline:none;border-color:var(--ux-accent)}@media(prefers-reduced-motion:reduce){.u143 *{animation:none!important;transition:none!important}}\n.u143{background:var(--ux-surface);border-radius:4px;overflow:hidden;border:1px solid var(--ux-line-2)}.u143 table{border-collapse:collapse;width:100%;table-layout:fixed}.u143 th,.u143 td{border:1px solid var(--ux-line);height:47px;padding:0;text-align:center}.u143 th{background:var(--ux-surface-2);font-weight:500;color:var(--ux-ink-2);font-size:12px}.u143 th:first-child{width:32px}.u143 td input{width:100%;height:47px;border:0;border-radius:0;background:transparent;text-align:right;padding:8px 13px;font:15px ui-monospace,monospace;appearance:textfield}.u143 input::-webkit-inner-spin-button{appearance:none}.u143 input:focus-visible{outline-offset:-3px;background:var(--ux-accent-soft)}.u143 .sum{font:700 16px ui-monospace,monospace;color:var(--ux-accent);background:var(--ux-accent-soft)}.u143 tfoot td{padding-right:14px;text-align:right;font:14px ui-monospace,monospace}.u143 tfoot strong{padding-left:12px}',
  html: '<div class="ux u143"><table aria-label="Small budget sheet"><thead><tr><th></th><th>A · Prep</th><th>B · Run</th></tr></thead><tbody><tr><th>1</th><td><input data-cell="0" type="number" value="120" aria-label="A1 value"></td><td><input data-cell="1" type="number" value="80" aria-label="B1 value"></td></tr><tr><th>2</th><td><input data-cell="2" type="number" value="60" aria-label="A2 value"></td><td><input data-cell="3" type="number" value="40" aria-label="B2 value"></td></tr><tr><th>Σ</th><td class="sum" data-colsum="0"></td><td class="sum" data-colsum="1"></td></tr></tbody><tfoot><tr><td colspan="3"><span class="quiet">SUM</span><strong data-total></strong></td></tr></tfoot></table></div>',
  script:
    "(()=>{const root=document.currentScript.previousElementSibling,$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],esc=v=>String(v).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));const motion=(node,frames,opts={})=>{if(node?.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)node.animate(frames,{duration:220,easing:'cubic-bezier(.2,.8,.2,1)',...opts})};function render(){const v=$$('[data-cell]').map(x=>+x.value||0);$('[data-total]').textContent=v.reduce((a,b)=>a+b,0);$$('[data-colsum]').forEach(x=>x.textContent=v[+x.dataset.colsum]+v[+x.dataset.colsum+2])}$$('input').forEach(i=>{i.oninput=()=>{render();$$('.sum').forEach(o=>motion(o,[{transform:'scale(.96)'},{transform:'scale(1)'}]))};i.onkeydown=e=>{const ix=+i.dataset.cell,delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:2,ArrowUp:-2}[e.key];if(delta!==undefined){e.preventDefault();$('[data-cell=\"'+Math.max(0,Math.min(3,ix+delta))+'\"]').focus()}}});render();})();",
};
export const SpreadsheetCells = (props: SpreadsheetCellsProps) => (
  <UxElement spec={SPREADSHEET_CELLS_SPEC} {...props} />
);

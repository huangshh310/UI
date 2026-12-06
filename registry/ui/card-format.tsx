// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * CardFormat：银行卡号实时四位分组格式化输入框，输入数字时自动识别发卡组织并同步渲染卡面预览。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type CardFormatProps = Omit<UxElementProps, "spec">;
const CARD_FORMAT_SPEC: UxElementSpec = {
  id: "137",
  slug: "card-format",
  fluid: true,
  css: '.u137{width:min(100%,370px);font-size:14px;line-height:1.6;color:var(--ux-ink)}.u137 button,.u137 input,.u137 textarea,.u137 select{font:inherit;color:inherit;max-width:100%;min-width:0}.u137 button{cursor:pointer;min-height:44px;border:1px solid var(--ux-line-2);border-radius:8px;background:var(--ux-surface);padding:8px 12px}.u137 input,.u137 textarea,.u137 select{border:1px solid var(--ux-line-2);border-radius:6px;background:var(--ux-surface);padding:8px 10px}.u137 .quiet{color:var(--ux-ink-2)}.u137 .primary{background:var(--ux-accent);color:var(--ux-accent-ink);border-color:transparent}.u137 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.u137 [hidden]{display:none!important}.u137 :focus-visible:not(input,textarea,select,[contenteditable]){outline:2px solid var(--ux-accent);outline-offset:2px}.u137 :is(input:not([type="checkbox"],[type="radio"],[type="range"]),textarea,select):focus-visible{outline:none;border-color:var(--ux-accent)}@media(prefers-reduced-motion:reduce){.u137 *{animation:none!important;transition:none!important}}\n.u137{position:relative;width:min(100%,350px);height:211px;border-radius:17px;padding:24px;background:linear-gradient(130deg,#303751,#171d30);color:#f4f0e8;box-shadow:0 15px 22px var(--ux-shadow);overflow:hidden}.u137:after{content:\'\';position:absolute;width:155px;height:155px;border:28px solid rgba(255,255,255,.035);border-radius:50%;right:-65px;top:-80px;pointer-events:none}.u137 .brand{display:flex;justify-content:space-between;align-items:center;font:600 11px/1.5 ui-monospace,monospace;letter-spacing:2px}.u137 .chip{margin:23px 0 13px;width:35px;height:27px;border-radius:6px;border:1px solid #b7a35e;background:repeating-linear-gradient(90deg,#bba662 0 1px,#d3bd7d 1px 12px)}.u137 [data-card]{width:100%;border:0;border-radius:0;background:transparent;color:inherit;padding:5px 0;letter-spacing:1px;font:16px/1.8 ui-monospace,monospace;min-height:44px}.u137 small{display:block;margin-top:9px;font-size:10px;letter-spacing:1px;color:#cecdd3}.u137 [data-card]:focus-visible{outline:none;border-color:#d3bd7d;box-shadow:0 0 0 2px rgba(211,189,125,.3)}@media(max-width:400px){.u137{padding:21px}.u137 [data-card]{font-size:15px;letter-spacing:.3px}}',
  html: '<div class="ux u137"><div class="brand"><b>LUMEN</b><span data-brand>VISA</span></div><div class="chip" aria-hidden="true"></div><input data-card inputmode="numeric" maxlength="19" value="4111 1111 1111 1111" aria-label="Practice card number" autocomplete="off"><small>DEMO ONLY</small></div>',
  script:
    "(()=>{const root=document.currentScript.previousElementSibling,$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],esc=v=>String(v).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));const motion=(node,frames,opts={})=>{if(node?.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)node.animate(frames,{duration:220,easing:'cubic-bezier(.2,.8,.2,1)',...opts})};function render(){const input=$('[data-card]'),digits=input.value.replace(/\\D/g,'').slice(0,16),pos=input.selectionStart,numericBefore=input.value.slice(0,pos).replace(/\\D/g,'').length;input.value=digits.match(/.{1,4}/g)?.join(' ')||'';$('[data-brand]').textContent=digits.startsWith('4')?'VISA':/^5[1-5]/.test(digits)?'MC':'CARD';if(document.activeElement===input){const caret=Math.min(input.value.length,numericBefore+Math.floor(Math.max(0,numericBefore-1)/4));input.setSelectionRange(caret,caret)}root.dataset.digits=digits} $('[data-card]').oninput=()=>{render();motion($('[data-card]'),[{opacity:.8},{opacity:1}],{duration:150})};render();})();",
};
export const CardFormat = (props: CardFormatProps) => (
  <UxElement spec={CARD_FORMAT_SPEC} {...props} />
);

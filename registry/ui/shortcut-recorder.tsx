// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * ShortcutRecorder：通过直接按键录制快捷键的输入框，点击键帽并按下修饰组合键即可完成绑定。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type ShortcutRecorderProps = Omit<UxElementProps, "spec">;
const SHORTCUT_RECORDER_SPEC: UxElementSpec = {
  id: "141",
  slug: "shortcut-recorder",
  fluid: true,
  css: '.u141{width:min(100%,370px);font-size:14px;line-height:1.6;color:var(--ux-ink)}.u141 button,.u141 input,.u141 textarea,.u141 select{font:inherit;color:inherit;max-width:100%;min-width:0}.u141 button{cursor:pointer;min-height:44px;border:1px solid var(--ux-line-2);border-radius:8px;background:var(--ux-surface);padding:8px 12px}.u141 input,.u141 textarea,.u141 select{border:1px solid var(--ux-line-2);border-radius:6px;background:var(--ux-surface);padding:8px 10px}.u141 .quiet{color:var(--ux-ink-2)}.u141 .primary{background:var(--ux-accent);color:var(--ux-accent-ink);border-color:transparent}.u141 .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.u141 [hidden]{display:none!important}.u141 :focus-visible:not(input,textarea,select,[contenteditable]){outline:2px solid var(--ux-accent);outline-offset:2px}.u141 :is(input:not([type="checkbox"],[type="radio"],[type="range"]),textarea,select):focus-visible{outline:none;border-color:var(--ux-accent)}@media(prefers-reduced-motion:reduce){.u141 *{animation:none!important;transition:none!important}}\n.u141{text-align:center;width:min(100%,340px)}.u141 .label{margin:0 0 24px;color:var(--ux-ink-2);font-size:14px}.u141 [data-record]{width:100%;padding:22px;border:0;background:transparent;min-height:118px}.u141 .keys{display:flex;justify-content:center;gap:12px;flex-wrap:wrap}.u141 kbd{min-width:65px;height:66px;display:grid;place-items:center;background:var(--ux-surface);border:1px solid var(--ux-line-2);border-bottom:5px solid var(--ux-line-2);border-radius:10px;box-shadow:0 6px 12px var(--ux-shadow);font:600 24px ui-monospace,monospace;transition:transform .15s}.u141 [data-record]:hover kbd{transform:translateY(-2px)}.u141[data-recording="true"] kbd{color:var(--ux-accent);border-color:var(--ux-accent)}.u141 [data-state]{height:24px;margin-top:14px;font-size:12px;color:var(--ux-ink-2)}',
  html: '<div class="ux u141"><p class="label">Open quick note</p><button data-record aria-label="Record shortcut" aria-pressed="false"><span class="keys"><kbd>⌘</kbd><kbd>⇧</kbd><kbd>K</kbd></span></button><div data-state aria-live="polite"></div></div>',
  script:
    "(()=>{const root=document.currentScript.previousElementSibling,$=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)],esc=v=>String(v).replace(/[&<>\"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',\"'\":'&#39;'}[c]));const motion=(node,frames,opts={})=>{if(node?.animate&&!matchMedia('(prefers-reduced-motion:reduce)').matches)node.animate(frames,{duration:220,easing:'cubic-bezier(.2,.8,.2,1)',...opts})};let recording=false,chord=['⌘','⇧','K'];function render(){$('.keys').innerHTML=chord.map(k=>'<kbd>'+esc(k)+'</kbd>').join('');root.dataset.recording=String(recording);$('[data-record]').setAttribute('aria-pressed',String(recording));$('[data-state]').textContent=recording?'Press a key combination':''}$('[data-record]').onclick=()=>{recording=!recording;render()};root.addEventListener('keydown',e=>{if(!recording)return;if(e.key==='Escape'||e.key==='Tab'){recording=false;render();if(e.key==='Escape')e.preventDefault();return}if(['Control','Shift','Alt','Meta'].includes(e.key))return;e.preventDefault();if(!(e.ctrlKey||e.altKey||e.metaKey)){$('[data-state]').textContent='Include a modifier key';return}chord=[e.ctrlKey?'Ctrl':null,e.metaKey?'⌘':null,e.altKey?'Alt':null,e.shiftKey?'⇧':null,e.key.toUpperCase()].filter(Boolean);recording=false;render();motion($('.keys'),[{transform:'translateY(4px)'},{transform:'none'}])});render();})();",
};
export const ShortcutRecorder = (props: ShortcutRecorderProps) => (
  <UxElement spec={SHORTCUT_RECORDER_SPEC} {...props} />
);

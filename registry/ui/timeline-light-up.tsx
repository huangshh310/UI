// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * TimelineLightUp：随页面向下滚动自顶向下点亮居中发光时间轴，触达节点时点亮圆点并从两侧交替滑入年份卡片。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type TimelineLightUpProps = Omit<UxElementProps, "spec">;
const TIMELINE_LIGHT_UP_SPEC: UxElementSpec = {
  id: "370",
  slug: "timeline-light-up",
  css: '.u370{position:relative;width:300px;height:500px;border-radius:30px;background:var(--ux-surface);box-shadow:0 0 0 1px var(--ux-line),0 30px 60px -36px var(--ux-shadow-strong);overflow:hidden}\n.u370-sc{position:absolute;inset:0;overflow-y:auto;scrollbar-width:none;outline:none}\n.u370-sc::-webkit-scrollbar{display:none}\n.u370-k{margin:0;padding:22px 20px 0;font-size:22px;font-weight:880;letter-spacing:-.04em}\n.u370-tl{position:relative;margin:30px 0 0;padding:20px 0 220px}\n.u370-ln{position:absolute;left:50%;top:0;bottom:180px;width:3px;margin-left:-1.5px;border-radius:3px;background:var(--ux-line)}\n.u370-ln i{position:absolute;left:0;top:0;width:100%;height:100%;border-radius:3px;background:linear-gradient(var(--ux-accent),var(--ux-accent-2));transform-origin:50% 0;transform:scaleY(var(--p,0))}\n.u370-ln i::after{content:"";position:absolute;left:50%;bottom:-6px;width:12px;height:12px;margin-left:-6px;border-radius:50%;background:var(--ux-accent-2);box-shadow:0 0 14px var(--ux-accent-2);transform:scaleY(calc(1 / max(var(--p,0), .02)))}\n.u370-ev{position:relative;height:150px}\n.u370-dot{position:absolute;left:50%;top:10px;width:18px;height:18px;margin-left:-9px;border-radius:50%;background:var(--ux-surface);box-shadow:0 0 0 3px var(--ux-line-2);transition:box-shadow .3s,transform .45s var(--ux-spring),background-color .3s}\n.u370-ev.on .u370-dot{background:var(--ux-accent);box-shadow:0 0 0 4px color-mix(in srgb,var(--ux-accent) 25%,transparent);transform:scale(1.15)}\n.u370-cd{position:absolute;top:0;width:118px;padding:10px 12px;border-radius:14px;background:var(--ux-surface-2);opacity:0;transition:opacity .4s,transform .6s var(--ux-spring)}\n.u370-ev:nth-child(odd) .u370-cd{right:calc(50% + 20px);transform:translateX(-24px)}\n.u370-ev:nth-child(even) .u370-cd{left:calc(50% + 20px);transform:translateX(24px)}\n.u370-ev.on .u370-cd{opacity:1;transform:none}\n.u370-cd b{display:block;font:850 18px/1.1 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--ux-accent)}\n.u370-cd span{display:block;margin-top:4px;font-size:13px;font-weight:700}',
  html: '<div class="ux u370">\n  <div class="u370-sc" tabindex="0" aria-label="History, scroll to view">\n    <p class="u370-k">How we got here</p>\n    <div class="u370-tl"><span class="u370-ln" aria-hidden="true"><i></i></span></div>\n  </div>\n</div>',
  script:
    "(function () {\n  var root = document.currentScript.previousElementSibling;\n  var sc = root.querySelector('.u370-sc'), tl = root.querySelector('.u370-tl'), ln = root.querySelector('.u370-ln');\n  var EV = [['2019', 'A two-person studio'], ['2020', 'First app launched'], ['2022', '100,000 users'], ['2024', 'Our third office'], ['2026', 'Here and now']];\n  var evs = EV.map(function (e) {\n    var el = document.createElement('div');\n    el.className = 'u370-ev';\n    el.innerHTML = '<span class=\"u370-dot\" aria-hidden=\"true\"></span><div class=\"u370-cd\"><b></b><span></span></div>';\n    el.querySelector('b').textContent = e[0];\n    el.querySelector('span:not(.u370-dot)').textContent = e[1];\n    tl.appendChild(el);\n    return el;\n  });\n  var raf = 0;\n  function draw() {\n    raf = 0;\n    var tip = sc.scrollTop + sc.clientHeight * 0.6 - tl.offsetTop - ln.offsetTop, h = ln.offsetHeight;\n    var p = Math.max(0, Math.min(1, tip / h));\n    ln.style.setProperty('--p', p.toFixed(4));\n    evs.forEach(function (el) { el.classList.toggle('on', el.offsetTop + 18 <= tip); });\n  }\n  sc.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(draw); }, { passive: true });\n  requestAnimationFrame(draw);\n})();",
};
export const TimelineLightUp = (props: TimelineLightUpProps) => (
  <UxElement spec={TIMELINE_LIGHT_UP_SPEC} {...props} />
);

// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * ScrollMarqueeRows：滚动驱动三行大字跑马灯默认反方向缓行，快速滚动时字行随之加速倾斜，向上滚动则反转当前漂移方向。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type ScrollMarqueeRowsProps = Omit<UxElementProps, "spec">;
const SCROLL_MARQUEE_ROWS_SPEC: UxElementSpec = {
  id: "394",
  slug: "scroll-marquee-rows",
  css: ".u394{--fg:var(--ux-page);--fg:light-dark(var(--ux-page),var(--ux-ink));position:relative;width:340px;height:330px;border-radius:28px;background:var(--ux-ink);background:light-dark(var(--ux-ink),var(--ux-surface-2));box-shadow:0 30px 60px -36px var(--ux-shadow-strong);box-shadow:0 0 0 1px light-dark(transparent,var(--ux-line)),0 30px 60px -36px var(--ux-shadow-strong);overflow:hidden;color:var(--ux-page);color:var(--fg)}\n.u394-sc{position:absolute;inset:0;overflow-y:auto;scrollbar-width:none;outline:none}\n.u394-sc::-webkit-scrollbar{display:none}\n.u394-run{height:2400px}\n.u394-st{position:sticky;top:0;height:330px;display:flex;flex-direction:column;justify-content:center;gap:8px;overflow:hidden}\n.u394-row{display:flex;white-space:nowrap;will-change:transform}\n.u394-row span{flex:none;padding-right:.3em;font-size:52px;line-height:1.05;font-weight:900;letter-spacing:-.04em}\n.u394-row:nth-child(2) span{font-size:30px;font-weight:800;color:var(--ux-accent);letter-spacing:-.03em}\n.u394-row:nth-child(3) span{color:transparent;-webkit-text-stroke:1.5px color-mix(in srgb,var(--fg) 70%,transparent)}\n.u394-hint{position:absolute;left:0;right:0;bottom:16px;text-align:center;font-size:11.5px;font-weight:750;color:color-mix(in srgb,var(--fg) 50%,transparent)}",
  html: '<div class="ux u394">\n  <div class="u394-sc" tabindex="0" aria-label="Moving text rows, scroll to change their speed"><div class="u394-run"><div class="u394-st" aria-hidden="true"></div></div></div>\n  <span class="u394-hint" aria-hidden="true">Scroll to change the speed</span>\n</div>',
  script:
    "(function () {\n  var root = document.currentScript.previousElementSibling;\n  var sc = root.querySelector('.u394-sc'), st = root.querySelector('.u394-st');\n  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;\n  var ROWS = ['DESIGN · MOTION · CODE · ', 'Interfaces that speak in motion · ', 'MATT LABS · 2026 · '];\n  var rows = ROWS.map(function (t, i) {\n    var r = document.createElement('div');\n    r.className = 'u394-row';\n    for (var k = 0; k < 4; k++) { var s = document.createElement('span'); s.textContent = t; r.appendChild(s); }\n    st.appendChild(r);\n    return { el: r, x: -Math.random() * 200, dir: i % 2 ? 1 : -1, w: 0 };\n  });\n  st.setAttribute('aria-label', ROWS.join(' '));\n  var lastY = 0, boost = 0, sign = 1, last = 0, vis = true, skew = 0;\n  sc.addEventListener('scroll', function () {\n    var dy = sc.scrollTop - lastY;\n    lastY = sc.scrollTop;\n    boost = Math.min(40, boost + Math.abs(dy) * 0.25);\n    if (dy) sign = dy > 0 ? 1 : -1;\n  }, { passive: true });\n  function frame(now) {\n    if (!root.isConnected) return;\n    var dt = Math.max(0, Math.min(50, now - (last || now))) / 16.7;\n    last = now;\n    boost *= Math.pow(0.92, dt);\n    skew += ((boost > 1 ? sign * Math.min(8, boost * 0.35) : 0) - skew) * 0.15 * dt;\n    rows.forEach(function (r) {\n      if (!r.w) r.w = r.el.firstChild.offsetWidth;\n      r.x += r.dir * sign * (0.5 + boost) * dt;\n      if (r.x < -r.w) r.x += r.w;\n      if (r.x > 0) r.x -= r.w;\n      r.el.style.transform = 'translateX(' + r.x.toFixed(1) + 'px) skewX(' + (-skew * r.dir).toFixed(2) + 'deg)';\n    });\n    if (vis && !rm) requestAnimationFrame(frame);\n  }\n  new IntersectionObserver(function (en) { var was = vis; vis = en[0].isIntersecting; if (vis && !was) requestAnimationFrame(frame); }).observe(root);\n  requestAnimationFrame(frame);\n})();",
};
export const ScrollMarqueeRows = (props: ScrollMarqueeRowsProps) => (
  <UxElement spec={SCROLL_MARQUEE_ROWS_SPEC} {...props} />
);

// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * StackToFan：悬停轻度扇形展开的拍立得叠片，点击铺开为整齐网格，再点任意照片重新收拢置顶。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type StackToFanProps = Omit<UxElementProps, "spec">;
const STACK_TO_FAN_SPEC: UxElementSpec = {
  id: "369",
  slug: "stack-to-fan",
  css: ".u369{position:relative;width:340px;height:330px;border-radius:28px;background:var(--ux-surface-2);box-shadow:0 0 0 1px var(--ux-line),0 30px 60px -36px var(--ux-shadow-strong);overflow:hidden}\n.u369-p{position:absolute;left:50%;top:50%;width:96px;height:112px;margin:-56px 0 0 -48px;border:0;padding:7px 7px 24px;border-radius:6px;background:#fff;box-shadow:0 10px 20px -10px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.05);transition:transform .7s cubic-bezier(.3,1.2,.4,1);transition-delay:var(--dl,0ms)}\n.u369-p i{display:block;width:100%;height:100%;border-radius:2px;background:var(--bg)}\n.u369-p span{position:absolute;left:0;right:0;bottom:5px;text-align:center;font:600 10.5px/1 ui-rounded,-apple-system,sans-serif;color:#555}\n.u369-p:focus-visible{outline:2px solid var(--ux-accent);outline-offset:3px}",
  html: '<div class="ux u369"></div>',
  script:
    "(function () {\n  var root = document.currentScript.previousElementSibling;\n  var CAP = ['Sea', 'Alley', 'Sunset', 'Forest path', 'Snow', 'Flowers'];\n  var BG = ['linear-gradient(#74C0FC,#1C7ED6)', 'linear-gradient(135deg,#FFD8A8,#E8590C)', 'linear-gradient(#FFD43B,#F76707 55%,#5F3DC4)', 'linear-gradient(#B2F2BB,#2F9E44)', 'linear-gradient(#F1F3F5,#ADB5BD)', 'radial-gradient(circle at 40% 40%,#FFDEEB,#E64980)'];\n  var order = [0, 1, 2, 3, 4, 5], spread = false, hover = false;\n  var tilt = CAP.map(function () { return (Math.random() - 0.5) * 16; });\n  var ps = CAP.map(function (c, i) {\n    var b = document.createElement('button');\n    b.type = 'button'; b.className = 'u369-p';\n    b.innerHTML = '<i style=\"--bg:' + BG[i] + '\"></i><span></span>';\n    b.querySelector('span').textContent = c;\n    b.addEventListener('click', function () { tap(i); });\n    b.addEventListener('pointerenter', function () { hover = true; if (!spread) place(); });\n    b.addEventListener('pointerleave', function () { hover = false; if (!spread) place(); });\n    root.appendChild(b);\n    return b;\n  });\n  function place() {\n    order.forEach(function (i, z) {\n      var b = ps[i], t;\n      b.style.zIndex = spread ? 1 : z + 1;\n      if (spread) {\n        var col = z % 3, row = Math.floor(z / 3);\n        t = 'translate(' + ((col - 1) * 104) + 'px,' + ((row - 0.5) * 124) + 'px) rotate(0deg)';\n        b.style.setProperty('--dl', (z * 40) + 'ms');\n        b.setAttribute('aria-label', CAP[i] + ', tap to gather with this on top');\n      } else {\n        var k = z - (order.length - 1);\n        t = hover ? 'translate(' + (k * 16) + 'px,' + (k * -3) + 'px) rotate(' + (k * 7 + 2) + 'deg)' : 'translate(' + (k * 1.5) + 'px,' + (k * -1.5) + 'px) rotate(' + tilt[i] + 'deg)';\n        b.style.setProperty('--dl', ((order.length - 1 - z) * 30) + 'ms');\n        b.setAttribute('aria-label', 'Photo stack, tap to spread');\n        b.tabIndex = z === order.length - 1 ? 0 : -1;\n      }\n      if (spread) b.tabIndex = 0;\n      b.style.transform = t;\n    });\n  }\n  function tap(i) {\n    if (!spread) { spread = true; hover = false; place(); return; }\n    order = order.filter(function (x) { return x !== i; }).concat(i);\n    tilt = tilt.map(function () { return (Math.random() - 0.5) * 16; });\n    tilt[i] = (Math.random() - 0.5) * 6;\n    spread = false; place();\n    ps[i].focus({ preventScroll: true });\n  }\n  place();\n})();",
};
export const StackToFan = (props: StackToFanProps) => (
  <UxElement spec={STACK_TO_FAN_SPEC} {...props} />
);

// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * ClipRevealPhotos：随滚动从中心窄缝向两侧拉开呈现的照片视效，图片微缩逼近并在展开完成时浮现标题说明。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type ClipRevealPhotosProps = Omit<UxElementProps, "spec">;
const CLIP_REVEAL_PHOTOS_SPEC: UxElementSpec = {
  id: "282",
  slug: "clip-reveal-photos",
  css: ".u282{position:relative;width:300px;height:500px;border-radius:30px;background:var(--ux-surface);box-shadow:0 0 0 1px var(--ux-line),0 30px 60px -36px var(--ux-shadow-strong);overflow:hidden}\n.u282-sc{position:absolute;inset:0;overflow-y:auto;padding:22px 16px 80px;scrollbar-width:none;outline:none}\n.u282-sc::-webkit-scrollbar{display:none}\n.u282-k{margin:0;font-size:24px;font-weight:880;letter-spacing:-.04em}\n.u282-s{margin:2px 0 220px;font-size:12.5px;font-weight:700;color:var(--ux-ink-3)}\n.u282-ph{margin:0 0 44px}\n.u282-fr{position:relative;height:300px;border-radius:20px;overflow:hidden;clip-path:inset(0 calc(var(--c,1) * 46%) 0 calc(var(--c,1) * 46%) round 20px)}\n.u282-img{position:absolute;inset:-6%;transform:scale(calc(1 + var(--c,1) * .3))}\n.u282-cap{margin-top:10px;opacity:calc(1 - var(--c,1) * 3);transform:translateY(calc(var(--c,1) * 30px))}\n.u282-cap b{display:block;font-size:16px;font-weight:850}\n.u282-cap span{font-size:12px;font-weight:700;color:var(--ux-ink-3)}",
  html: '<div class="ux u282">\n  <div class="u282-sc" tabindex="0" aria-label="Photo set, scroll to view">\n    <p class="u282-k">A year of scenes</p><p class="u282-s">Four photos</p>\n    <div class="u282-list"></div>\n  </div>\n</div>',
  script:
    "(function () {\n  var root = document.currentScript.previousElementSibling;\n  var sc = root.querySelector('.u282-sc'), list = root.querySelector('.u282-list');\n  var PH = [['Dawn sea', 'Gangneung · 5:40 AM'], ['Misty forest', 'Odaesan · 7:10 AM'], ['Sunset bridge', 'Seoul · 6:25 PM'], ['Field of falling stars', 'Pyeongchang · 11:50 PM']];\n  var ART = [\n    'linear-gradient(#FFD8A8 0,#FFC078 30%,#74C0FC 55%,#1C7ED6 100%)',\n    'radial-gradient(60% 40% at 50% 30%,rgba(255,255,255,.8),transparent 70%),linear-gradient(#C3D0C8,#5C7F6B 70%,#2B4B3A)',\n    'radial-gradient(30% 20% at 70% 45%,#FFE066,transparent 70%),linear-gradient(#5F3DC4,#E8590C 55%,#343A40 56%,#212529)',\n    'radial-gradient(1.5px 1.5px at 20% 20%,#fff,transparent),radial-gradient(1.5px 1.5px at 60% 30%,#fff,transparent),radial-gradient(1px 1px at 80% 15%,#fff,transparent),radial-gradient(1px 1px at 40% 40%,#fff,transparent),linear-gradient(#0B1340,#3B2C7A 60%,#1B4332 61%,#081C15)'\n  ];\n  var items = PH.map(function (p, i) {\n    var el = document.createElement('figure');\n    el.className = 'u282-ph';\n    el.innerHTML = '<div class=\"u282-fr\" role=\"img\"><div class=\"u282-img\"></div></div><figcaption class=\"u282-cap\"><b></b><span></span></figcaption>';\n    el.querySelector('.u282-img').style.background = ART[i];\n    el.querySelector('.u282-fr').setAttribute('aria-label', p[0]);\n    el.querySelector('b').textContent = p[0];\n    el.querySelector('span').textContent = p[1];\n    list.appendChild(el);\n    return el;\n  });\n  var raf = 0;\n  function draw() {\n    raf = 0;\n    var vh = sc.clientHeight, top = sc.scrollTop;\n    items.forEach(function (el) {\n      var y = el.offsetTop - top, c = Math.max(0, Math.min(1, (y - vh * 0.42) / (vh * 0.48)));\n      el.style.setProperty('--c', c.toFixed(3));\n    });\n  }\n  sc.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(draw); }, { passive: true });\n  draw();\n})();",
};
export const ClipRevealPhotos = (props: ClipRevealPhotosProps) => (
  <UxElement spec={CLIP_REVEAL_PHOTOS_SPEC} {...props} />
);

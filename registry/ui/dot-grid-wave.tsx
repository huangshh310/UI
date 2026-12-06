// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * DotGridWave：指针掠过点阵时触发局部色彩波纹扩散，点击画布则释放全场叠加扩散的脉冲波。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type DotGridWaveProps = Omit<UxElementProps, "spec">;
const DOT_GRID_WAVE_SPEC: UxElementSpec = {
  id: "363",
  slug: "dot-grid-wave",
  css: ".u363{position:relative;width:340px;height:330px;border-radius:30px;overflow:hidden;background:var(--ux-surface);box-shadow:0 0 0 1px var(--ux-line),0 30px 60px -36px var(--ux-shadow-strong)}\n.u363-cv{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}",
  html: '<div class="ux u363"><canvas class="u363-cv" role="img" aria-label="Dot grid, press to send a wave"></canvas></div>',
  script:
    "(function () {\n  var root = document.currentScript.previousElementSibling;\n  var cv = root.querySelector('.u363-cv'), cx = cv.getContext('2d');\n  var rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;\n  var W = 340, H = 330, dpr = Math.min(2, window.devicePixelRatio || 1), GAP = 17;\n  cv.width = W * dpr; cv.height = H * dpr; cx.scale(dpr, dpr);\n  var dots = [];\n  for (var y = GAP; y < H - 4; y += GAP) for (var x = GAP; x < W - 4; x += GAP) dots.push([x, y]);\n  var waves = [], lastAdd = 0;\n  function add(x, y, a) { waves.push({ x: x, y: y, t: performance.now(), a: a }); if (waves.length > 14) waves.shift(); }\n  function draw(now) {\n    var idle = getComputedStyle(root).getPropertyValue('--ux-ink-3').trim() || '#868E96';\n    cx.clearRect(0, 0, W, H);\n    waves = waves.filter(function (w) { return now - w.t < 2600; });\n    dots.forEach(function (d) {\n      var h = 0;\n      waves.forEach(function (w) {\n        var age = (now - w.t) / 1000, dist = Math.hypot(d[0] - w.x, d[1] - w.y), front = age * 170, k = dist - front;\n        if (k > 0 || k < -90) return;\n        h += Math.sin(k / 14) * Math.exp(k / 60) * w.a * Math.exp(-age * 1.3);\n      });\n      var m = Math.max(-1, Math.min(1.6, h)), r = 1.6 + Math.max(0, m) * 3.4;\n      var hue = 230 - Math.max(0, m) * 110;\n      var calm = Math.abs(m) < 0.04;\n      cx.globalAlpha = calm ? 0.55 : 1;\n      cx.fillStyle = calm ? idle : 'hsl(' + hue.toFixed(0) + ' 85% ' + (58 - Math.min(0, m) * 10).toFixed(0) + '%)';\n      cx.beginPath(); cx.arc(d[0], d[1] - m * 3, r, 0, 6.2832); cx.fill();\n    });\n    cx.globalAlpha = 1;\n  }\n  var vis = true, raf = 0;\n  function frame(now) {\n    raf = 0;\n    if (!root.isConnected || !vis) return;\n    draw(now);\n    raf = requestAnimationFrame(frame);\n  }\n  function run() { if (rm) { draw(performance.now()); return; } if (!raf && vis) raf = requestAnimationFrame(frame); }\n  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; run(); }).observe(root);\n  function loc(e) { var r = cv.getBoundingClientRect(), k = cv.offsetWidth / (r.width || 1); return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; }\n  cv.addEventListener('pointermove', function (e) { var now = performance.now(); if (now - lastAdd < 110) return; lastAdd = now; var q = loc(e); add(q[0], q[1], 0.55); if (rm) draw(now + 300); });\n  cv.addEventListener('pointerdown', function (e) { var q = loc(e); add(q[0], q[1], 1.6); if (rm) draw(performance.now() + 500); });\n  run();\n})();",
};
export const DotGridWave = (props: DotGridWaveProps) => (
  <UxElement spec={DOT_GRID_WAVE_SPEC} {...props} />
);

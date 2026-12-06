// 本文件由 scripts/generate-registry.mjs 从 packages/ui 的源码生成，请勿手工修改。
"use client";

/**
 * WordFillParagraph：初始呈浅灰色的长句随向下滚动从头至尾逐词填充实色，关键词高亮绽放并在读毕后浮现下一步按钮。
 */

import { UxElement, type UxElementProps, type UxElementSpec } from "@/components/ui/ux-element";

export type WordFillParagraphProps = Omit<UxElementProps, "spec">;
const WORD_FILL_PARAGRAPH_SPEC: UxElementSpec = {
  id: "260",
  slug: "word-fill-paragraph",
  css: ".u260{position:relative;width:340px;height:330px;border-radius:28px;background:var(--ux-surface);box-shadow:0 0 0 1px var(--ux-line),0 30px 60px -36px var(--ux-shadow-strong);overflow:hidden}\n.u260-sc{position:absolute;inset:0;overflow-y:auto;scrollbar-width:none;outline:none}\n.u260-sc::-webkit-scrollbar{display:none}\n.u260-run{height:900px}\n.u260-pin{position:sticky;top:0;height:330px;display:flex;flex-direction:column;padding:22px 22px 18px}\n.u260-k{margin:0;font-size:12px;font-weight:750;color:var(--ux-ink-3)}\n.u260-p{margin:10px 0 0;font-size:23px;line-height:1.38;font-weight:820;letter-spacing:-.04em}\n.u260-w{color:color-mix(in oklab,var(--ux-ink) calc(var(--f,0) * 100%),var(--ux-line-2));transition:color .15s}\n.u260-w.em{color:color-mix(in oklab,var(--ux-accent) calc(var(--f,0) * 100%),var(--ux-line-2))}\n.u260-w.em.on{text-shadow:0 0 18px color-mix(in srgb,var(--ux-accent) 45%,transparent)}\n.u260-nx{margin-top:auto;align-self:flex-start;height:38px;padding:0 16px;border:0;border-radius:999px;background:var(--ux-ink);color:var(--ux-page);font-size:13px;font-weight:750;opacity:0;transform:translateY(12px);transition:opacity .35s,transform .5s var(--ux-spring);pointer-events:none}\n.u260.is-done .u260-nx{opacity:1;transform:none;pointer-events:auto}\n.u260-pg{position:absolute;right:14px;top:24px;width:3px;height:90px;border-radius:3px;background:var(--ux-line)}\n.u260-pg i{display:block;width:100%;height:100%;border-radius:3px;background:var(--ux-ink);transform-origin:50% 0;transform:scaleY(0)}",
  html: '<div class="ux u260">\n  <div class="u260-sc" tabindex="0" aria-label="Intro text, scroll to read">\n    <div class="u260-run"><div class="u260-pin"><p class="u260-k">Why we work</p><p class="u260-p"></p><button class="u260-nx" type="button">Next story →</button><span class="u260-pg" aria-hidden="true"><i></i></span></div></div>\n  </div>\n</div>',
  script:
    "(function () {\n  var root = document.currentScript.previousElementSibling;\n  var sc = root.querySelector('.u260-sc'), p = root.querySelector('.u260-p'), pg = root.querySelector('.u260-pg i');\n  var TEXT = 'We spend our days making *complex things* simple. Because we believe one button, one sentence can *save someone’s afternoon*.';\n  var words = [];\n  TEXT.split('*').forEach(function (chunk, ci) {\n    chunk.split(' ').forEach(function (w) {\n      if (!w) return;\n      if (words.length) p.appendChild(document.createTextNode(' '));\n      var s = document.createElement('span');\n      s.className = 'u260-w' + (ci % 2 ? ' em' : '');\n      s.textContent = w;\n      p.appendChild(s);\n      words.push(s);\n    });\n  });\n  var raf = 0;\n  function draw() {\n    raf = 0;\n    var max = sc.scrollHeight - sc.clientHeight, t = max ? sc.scrollTop / max : 0, f = t * 1.15 * words.length;\n    words.forEach(function (w, i) {\n      var v = Math.max(0, Math.min(1, f - i));\n      w.style.setProperty('--f', v.toFixed(2));\n      w.classList.toggle('on', v >= 1);\n    });\n    pg.style.transform = 'scaleY(' + Math.min(1, t * 1.15).toFixed(3) + ')';\n    root.classList.toggle('is-done', t * 1.15 >= 1);\n  }\n  sc.addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(draw); }, { passive: true });\n  draw();\n})();",
};
export const WordFillParagraph = (props: WordFillParagraphProps) => (
  <UxElement spec={WORD_FILL_PARAGRAPH_SPEC} {...props} />
);

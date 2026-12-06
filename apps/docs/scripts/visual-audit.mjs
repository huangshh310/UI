/**
 * 组件详情页视觉审计工具。
 * 真实打开 canonical 与 Web 内核页面，截取首屏并输出几何/可见性结构化报告。
 * 用法：pnpm --filter @matt-ui/docs exec node scripts/visual-audit.mjs
 */
import { chromium } from "@playwright/test";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const outputDirectory = path.join(root, "artifacts/component-visual-audit");
const baseURL = process.env.AUDIT_BASE_URL ?? "http://127.0.0.1:3300";
const scope = process.env.AUDIT_SCOPE ?? "all";
const viewport = { width: 1440, height: 980 };
const concurrency = 6;

/* oxlint-disable max-lines-per-function, complexity, unicorn/consistent-function-scoping --
   page.evaluate 会把此函数序列化进浏览器；浏览器上下文无法引用 Node 模块作用域 helper。 */
/** 页面内提取预览几何、支持状态与运行错误；只读，不改变页面 */
const collectMetrics = () => {
  const isVisible = (element) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.display !== "none" &&
      style.visibility !== "hidden" &&
      style.clipPath !== "inset(50%)" &&
      Number(style.opacity) > 0
    );
  };
  const unionRect = (elements) => {
    const rects = elements.map((element) => element.getBoundingClientRect());
    if (rects.length === 0) return { x: 0, y: 0, width: 0, height: 0, area: 0 };
    const left = Math.min(...rects.map((rect) => rect.left));
    const top = Math.min(...rects.map((rect) => rect.top));
    const right = Math.max(...rects.map((rect) => rect.right));
    const bottom = Math.max(...rects.map((rect) => rect.bottom));
    return {
      x: Math.round(left),
      y: Math.round(top),
      width: Math.round(right - left),
      height: Math.round(bottom - top),
      area: Math.round((right - left) * (bottom - top)),
    };
  };

  const main = document.querySelector('[data-testid="component-main"]');
  const stage = main?.querySelector(".stage-grid");
  const contentRoot = stage?.firstElementChild;
  const descendants = contentRoot ? [...contentRoot.querySelectorAll("*")] : [];
  const visible = descendants.filter(isVisible);
  const leaves = visible.filter(
    (element) => ![...element.children].some((child) => isVisible(child)),
  );
  const directPreviewItems = contentRoot ? [...contentRoot.children].filter(isVisible) : [];
  const previewItems = directPreviewItems.length > 0 ? directPreviewItems : leaves;
  const stageRect = stage?.getBoundingClientRect();
  const customHosts = [...document.querySelectorAll("*")].filter((element) =>
    element.tagName.toLowerCase().startsWith("matt-"),
  );

  return {
    title: document.querySelector("h1")?.textContent?.trim() ?? "",
    headerText: document.querySelector("article > header")?.innerText ?? "",
    supportNote:
      document.querySelector('[data-testid="framework-support-note"]')?.textContent ?? "",
    hasKernelPreview: Boolean(document.querySelector('[data-testid="kernel-preview"]')),
    hasMain: Boolean(main),
    stage: stageRect
      ? {
          width: Math.round(stageRect.width),
          height: Math.round(stageRect.height),
          overflowX: stage instanceof HTMLElement ? stage.scrollWidth - stage.clientWidth : 0,
          overflowY: stage instanceof HTMLElement ? stage.scrollHeight - stage.clientHeight : 0,
        }
      : null,
    preview: unionRect(previewItems),
    visibleLeafCount: leaves.length,
    customElementCount: customHosts.length,
    shadowHostCount: customHosts.filter((element) => element.shadowRoot).length,
    customElements: customHosts.slice(0, 8).map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        tag: element.tagName.toLowerCase(),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        shadow: Boolean(element.shadowRoot),
      };
    }),
    documentOverflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    bodyTextLength: document.body.innerText.length,
  };
};
/* oxlint-enable max-lines-per-function, complexity, unicorn/consistent-function-scoping */

const issueRules = [
  [(result) => result.status >= 400, "http-error"],
  [(result) => !result.metrics.hasMain, "missing-main"],
  [(result) => !result.metrics.stage, "missing-stage"],
  [(result) => result.metrics.visibleLeafCount === 0, "blank-preview"],
  [
    (result) => result.metrics.preview.width > 0 && result.metrics.preview.width < 12,
    "narrow-preview",
  ],
  [
    (result) => result.metrics.preview.height > 0 && result.metrics.preview.height < 8,
    "flat-preview",
  ],
  [
    (result) =>
      result.metrics.stage && result.metrics.preview.width > result.metrics.stage.width + 4,
    "preview-overflow-x",
  ],
  [
    (result) =>
      result.metrics.stage && result.metrics.preview.height > result.metrics.stage.height + 4,
    "preview-overflow-y",
  ],
  [(result) => result.metrics.documentOverflowX > 1, "page-overflow-x"],
  [(result) => result.pageErrors.length > 0, "js-error"],
  [
    (result) => result.mode === "web" && result.metrics.supportNote.includes("共享内核尚未实现"),
    "kernel-missing",
  ],
  [
    (result) =>
      result.mode === "web" &&
      result.metrics.hasKernelPreview &&
      result.metrics.shadowHostCount > 0,
    "legacy-shadow-kernel",
  ],
];

const classify = (result) =>
  issueRules.filter(([matches]) => matches(result)).map(([, issue]) => issue);

const auditOne = async (browser, slug, mode) => {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  const url = `${baseURL}/components/${slug}${mode === "web" ? "?framework=web" : ""}`;
  const response = await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(120);
  const metrics = await page.evaluate(collectMetrics);
  const screenshot = path.join(outputDirectory, "screenshots", mode, `${slug}.jpg`);
  await page.screenshot({ path: screenshot, type: "jpeg", quality: 72 });
  await context.close();

  const result = {
    slug,
    mode,
    url,
    status: response?.status() ?? 0,
    metrics,
    pageErrors,
  };
  return { ...result, issues: classify(result) };
};

const runBatches = async (browser, jobs) => {
  const results = [];
  for (let index = 0; index < jobs.length; index += concurrency) {
    results.push(
      ...(await Promise.all(
        jobs.slice(index, index + concurrency).map((job) => auditOne(browser, job.slug, job.mode)),
      )),
    );
  }
  return results;
};

const contactSheet = (title, results) => `<!doctype html>
<meta charset="utf-8">
<title>${title}</title>
<style>
  body{margin:0;background:#f2f3f7;color:#131418;font-family:system-ui,sans-serif;padding:24px}
  h1{font-size:20px;margin:0 0 16px}.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
  figure{margin:0;background:white;border-radius:12px;overflow:hidden;border:1px solid rgba(19,20,24,.1)}
  img{display:block;width:100%;aspect-ratio:1440/980;object-fit:cover;object-position:top}
  figcaption{padding:8px 10px;font:12px/1.4 ui-monospace,monospace;display:flex;justify-content:space-between;gap:8px}
  .bad{border-color:#b91c1c}.bad figcaption{color:#b91c1c}
</style>
<h1>${title}</h1>
<div class="grid">
${results
  .map(
    (result) => `<figure class="${result.issues.length ? "bad" : ""}">
  <img src="screenshots/${result.mode}/${result.slug}.jpg" alt="${result.slug}">
  <figcaption><span>${result.slug}</span><span>${result.issues.join(",") || "ok"}</span></figcaption>
</figure>`,
  )
  .join("\n")}
</div>`;

const kernelSlugs = async () => {
  const source = await readFile(
    path.join(root, "apps/docs/src/registry/framework-support.ts"),
    "utf8",
  );
  const match = source.match(/WEB_COMPONENT_KERNEL_SLUGS = \[([\s\S]*?)\]/);
  return [...(match?.[1].matchAll(/"([\w-]+)"/g) ?? [])].map((item) => item[1]);
};

const sitemapSlugs = async () => {
  const xml = await (await fetch(`${baseURL}/sitemap.xml`)).text();
  return [...xml.matchAll(/<loc>https?:\/\/[^/]+\/components\/([^<]+)<\/loc>/g)]
    .map((match) => match[1])
    .filter((slug, index, slugs) => slugs.indexOf(slug) === index)
    .toSorted();
};

await mkdir(path.join(outputDirectory, "screenshots/react"), { recursive: true });
await mkdir(path.join(outputDirectory, "screenshots/web"), { recursive: true });

const slugs = await sitemapSlugs();
const kernels = await kernelSlugs();
const webSlugs = slugs.filter((slug) => kernels.includes(slug));
const jobs = [
  ...(scope === "web" ? [] : slugs.map((slug) => ({ slug, mode: "react" }))),
  ...(scope === "react" ? [] : webSlugs.map((slug) => ({ slug, mode: "web" }))),
];

const browser = await chromium.launch({ headless: true });
const results = await runBatches(browser, jobs);
await browser.close();

await writeFile(path.join(outputDirectory, "report.json"), `${JSON.stringify(results, null, 2)}\n`);
await writeFile(
  path.join(outputDirectory, "react.html"),
  contactSheet(
    "canonical React component previews",
    results.filter((result) => result.mode === "react"),
  ),
);
await writeFile(
  path.join(outputDirectory, "web.html"),
  contactSheet(
    "Web kernel component previews",
    results.filter((result) => result.mode === "web"),
  ),
);

const counts = results.reduce(
  (summary, result) => {
    summary[result.mode] += 1;
    if (result.issues.length > 0) summary[`${result.mode}WithIssues`] += 1;
    return summary;
  },
  { react: 0, web: 0, reactWithIssues: 0, webWithIssues: 0 },
);
console.log(JSON.stringify({ outputDirectory, counts }, null, 2));

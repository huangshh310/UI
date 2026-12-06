/**
 * 组件详情页交互审计入口。
 * 用法：先启动 docs production server，再执行 node apps/docs/scripts/interaction-audit/index.mjs
 */
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { auditPage } from "./page-audit.mjs";
import { writeInteractionReport } from "./report.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const outputDirectory = path.join(root, "artifacts/component-visual-audit");
const baseURL = process.env.AUDIT_BASE_URL ?? "http://127.0.0.1:3300";
const concurrency = Number(process.env.AUDIT_CONCURRENCY ?? 4);
const scope = process.env.AUDIT_SCOPE ?? "all";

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

const jobsFor = (slugs, kernels) => {
  const reactJobs = scope === "web" ? [] : slugs.map((slug) => ({ slug, mode: "react", baseURL }));
  const webSlugs = slugs.filter((slug) => kernels.includes(slug));
  const webJobs = scope === "react" ? [] : webSlugs.map((slug) => ({ slug, mode: "web", baseURL }));
  return [...reactJobs, ...webJobs];
};

const runBatches = async (browser, jobs) => {
  const results = [];
  for (let index = 0; index < jobs.length; index += concurrency) {
    const batch = jobs.slice(index, index + concurrency);
    results.push(...(await Promise.all(batch.map((job) => auditPage(browser, job)))));
    console.log(`audited ${Math.min(index + concurrency, jobs.length)}/${jobs.length}`);
  }
  return results;
};

const slugs = await sitemapSlugs();
const jobs = jobsFor(slugs, await kernelSlugs());
const browser = await chromium.launch({ headless: true });
const results = await runBatches(browser, jobs);
await browser.close();
await writeInteractionReport(outputDirectory, results);
const withIssues = results.filter((result) => result.issues.length > 0);
console.log(
  JSON.stringify(
    {
      outputDirectory,
      pages: results.length,
      pagesWithIssues: withIssues.length,
      issueCounts: withIssues.map(({ slug, mode, issues }) => ({ slug, mode, issues })),
    },
    null,
    2,
  ),
);

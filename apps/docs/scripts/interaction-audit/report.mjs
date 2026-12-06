/** 交互审计工件输出：机器可读 JSON 与可浏览 HTML 摘要。 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const escapeHtml = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const issueList = (result) => (result.issues.length ? result.issues.join(", ") : "ok");

const row = (result) => `<tr class="${result.issues.length ? "bad" : ""}">
  <td>${escapeHtml(result.slug)}</td><td>${escapeHtml(result.mode)}</td>
  <td>${result.targetCount}</td><td>${result.clickedCount}</td>
  <td>${escapeHtml(issueList(result))}</td>
  <td><a href="${escapeHtml(result.url)}">open</a></td>
</tr>`;

export const writeInteractionReport = async (outputDirectory, results) => {
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(
    path.join(outputDirectory, "interaction-report.json"),
    `${JSON.stringify(results, null, 2)}\n`,
  );
  const badCount = results.filter((result) => result.issues.length > 0).length;
  const html = `<!doctype html><meta charset="utf-8"><title>组件交互审计</title>
<style>body{font-family:system-ui,sans-serif;margin:24px;background:#f7f7f9;color:#17171c}table{border-collapse:collapse;width:100%;background:white}td,th{border:1px solid #ddd;padding:6px 8px;font:12px/1.4 ui-monospace,monospace;text-align:left}.bad{background:#fff1f1;color:#991b1b}</style>
<h1>组件交互审计：${results.length} 页，${badCount} 页存在问题</h1>
<table><thead><tr><th>slug</th><th>mode</th><th>targets</th><th>clicked</th><th>issues</th><th>url</th></tr></thead><tbody>
${results.map(row).join("\n")}
</tbody></table>`;
  await writeFile(path.join(outputDirectory, "interaction-report.html"), html);
};

/** matt-data-table 的 SSR-first 浏览器规约：注册前表格可见，注册后 adopt 并接管排序/搜索/分页/选择。 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const row = (id: string, name: string, score: string, hidden = false) => `
<tr data-row-id="${id}" aria-selected="false"${hidden ? " hidden" : ""}>
  <td data-select-cell><input type="checkbox" data-select-row="${id}" aria-label="选择 ${name}"></td>
  <td data-key="name">${name}</td><td data-key="score" data-align="right">${score}</td>
</tr>`;

const html = `<!doctype html>
<html><head><link rel="stylesheet" href="/styles.css"><style>
:root {
  --ui-card:#fff;--ui-background:#fff;--ui-foreground:#131418;--ui-card-foreground:#131418;--ui-primary:#171717;
  --ui-accent:#e6e8f0;--ui-muted:#eeeff4;--ui-muted-foreground:#6f7280;--ui-input:rgba(19,20,24,.12);
  --ui-border:rgba(19,20,24,.1);--ui-ring:#7a5ee4;--ui-radius-lg:.5rem;--ui-radius-xl:.7rem;
  --ui-font-sans:Arial,sans-serif;--ui-text-xs:.75rem;--ui-text-sm:.875rem;--ui-font-weight-medium:500;
}
body{width:720px;margin:40px;font-family:Arial,sans-serif}
</style></head><body>
<matt-data-table id="host" searchable selectable page-size="2" label="成员表">
  <div data-toolbar><input data-search type="search" placeholder="搜索…" aria-label="搜索表格"></div>
  <div data-table-container><table data-table aria-label="成员表">
    <thead><tr>
      <th data-select-header><input type="checkbox" data-select-all aria-label="选择当前页全部行"></th>
      <th data-column="name" data-align="left" aria-sort="none"><button type="button" data-sort="name">成员</button></th>
      <th data-column="score" data-align="right" aria-sort="none"><button type="button" data-sort="score">评分</button></th>
    </tr></thead>
    <tbody>${row("1", "Bart", "95")}${row("2", "Alice", "80")}${row("3", "Carol", "70", true)}</tbody>
  </table></div>
  <div data-pagination><button type="button" data-prev disabled>上一页</button><span data-page-status>1 / 2</span><button type="button" data-next>下一页</button></div>
</matt-data-table>
</body></html>`;

test("SSR data-table 注册前表格可见，注册后 adopt 并接管排序/搜索/分页/选择", async ({ page }) => {
  const fixture = await startSsrServer(html);
  try {
    await page.goto(fixture.url);
    await expect(page.locator("table[data-table]")).toBeVisible();
    await expect(page.locator('[data-row-id="1"]')).toBeVisible();
    await expect(page.locator('[data-row-id="3"]')).toBeHidden();
    await expect(page.locator("#host")).toHaveCSS("border-top-left-radius", "11.2px");

    await page.evaluate(() => {
      Object.assign(window, {
        serverTable: document.querySelector("table[data-table]"),
        serverRow: document.querySelector('[data-row-id="1"]'),
        serverSearch: document.querySelector("[data-search]"),
        changeEvents: [],
      });
    });
    await page.evaluate(() => import("/index.js"));
    await page.waitForFunction(() => customElements.get("matt-data-table") !== undefined);

    const adoption = await page.evaluate(() => {
      const nodes = window as unknown as Record<string, unknown>;
      return {
        shadow: Boolean(document.querySelector("matt-data-table")?.shadowRoot),
        sameTable: document.querySelector("table[data-table]") === nodes.serverTable,
        sameRow: document.querySelector('[data-row-id="1"]') === nodes.serverRow,
        sameSearch: document.querySelector("[data-search]") === nodes.serverSearch,
      };
    });
    expect(adoption).toEqual({ shadow: false, sameTable: true, sameRow: true, sameSearch: true });

    await page.evaluate(() => {
      document.querySelector("matt-data-table")?.addEventListener("change", (event) => {
        (window as unknown as { changeEvents: unknown[] }).changeEvents.push(
          (event as CustomEvent).detail,
        );
      });
    });

    await page.getByRole("button", { name: "评分" }).click();
    await expect(page.locator('[data-column="score"]')).toHaveAttribute("aria-sort", "ascending");
    await expect(page.locator("tbody tr").first()).toContainText("Carol");

    await page.locator("[data-search]").fill("a");
    await expect(page.locator("#host")).toHaveAttribute("page", "1");
    await expect(page.locator("[data-search]")).toBeFocused();
    await page.locator("[data-next]").click();
    await expect(page.locator('[data-row-id="1"]')).toBeVisible();
    await expect(page.locator("#host")).toHaveAttribute("page", "2");

    await page.locator('[data-select-row="1"]').check();
    await expect(page.locator("#host")).toHaveAttribute("selected", "1");
    await expect(page.locator('[data-row-id="1"]')).toHaveAttribute("aria-selected", "true");
    const events = await page.evaluate(
      () => (window as unknown as { changeEvents: Array<{ selected?: string[] }> }).changeEvents,
    );
    expect(events.at(-1)?.selected).toEqual(["1"]);
    expect(events.every((detail) => detail && typeof detail === "object")).toBe(true);
  } finally {
    await fixture.close();
  }
});

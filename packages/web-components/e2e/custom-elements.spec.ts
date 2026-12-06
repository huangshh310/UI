/**
 * 跨框架内核的浏览器行为验证。
 * 产物：同一自定义元素在真实 Chromium 中完成加载、激活与状态转换。
 */
import { expect, test } from "@playwright/test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");

test("五个框架适配入口都能在独立浏览器上下文完成注册", async ({ browser }) => {
  const server = createServer((request, response) => {
    if (request.url === "/") {
      response.setHeader("content-type", "text/html; charset=utf-8");
      response.end(`<matt-button id="save"><button type="button">保存</button></matt-button>`);
      return;
    }
    const file = path.join(dist, (request.url ?? "").replace(/^\/+/, ""));
    readFile(file)
      .then((content) => {
        response.setHeader("content-type", "text/javascript");
        response.end(content);
      })
      .catch(() => {
        response.statusCode = 404;
        response.end();
      });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;

  try {
    for (const entry of ["react", "vue", "svelte", "solid", "angular"]) {
      const context = await browser.newContext();
      const page = await context.newPage();
      await page.goto(`http://127.0.0.1:${port}/`);
      await page.evaluate((name) => import(`/${name}.js`), entry);
      await page.waitForFunction(() => customElements.get("matt-data-table") !== undefined);
      await expect(page.locator("#save")).toBeVisible();
      await context.close();
    }
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

test("框架适配入口在真实浏览器中注册元素并完成交互", async ({ page }) => {
  const server = createServer((request, response) => {
    if (request.url === "/") {
      response.setHeader("content-type", "text/html; charset=utf-8");
      response.end(`
        <matt-accordion id="accordion">
          <matt-accordion-item value="one"><span slot="trigger">第一项</span><p>第一内容</p></matt-accordion-item>
          <matt-accordion-item value="two"><span slot="trigger">第二项</span><p>第二内容</p></matt-accordion-item>
        </matt-accordion>
        <matt-avatar id="avatar" name="Matt Chen"></matt-avatar>
        <matt-meter id="meter" value="65" max="100" label="存储用量"></matt-meter>
        <matt-button id="save"><button type="button">保存</button></matt-button>
        <matt-textarea id="textarea" value="初始"></matt-textarea>
        <matt-slider id="slider" value="30" min="0" max="100" label="音量"></matt-slider>
        <matt-radio-group id="plan" value="pro" label="套餐">
          <matt-radio value="free">免费版</matt-radio>
          <matt-radio value="pro">专业版</matt-radio>
          <matt-radio value="team">团队版</matt-radio>
        </matt-radio-group>
        <matt-tabs id="tabs" value="general">
          <matt-tab-list>
            <matt-tab value="general">常规</matt-tab>
            <matt-tab value="security">安全</matt-tab>
          </matt-tab-list>
          <matt-tab-panel value="general">常规内容</matt-tab-panel>
          <matt-tab-panel value="security">安全内容</matt-tab-panel>
        </matt-tabs>
        <matt-dialog id="dialog" label="项目设置">
          <button slot="trigger">打开设置</button>
          <span slot="title">项目设置</span>
          <p>设置内容</p>
        </matt-dialog>
        <matt-popover id="popover" label="更多操作">
          <button slot="trigger">更多</button>
          <button>复制链接</button>
        </matt-popover>
        <matt-select id="select" label="套餐" value="free" placeholder="选择套餐">
          <matt-option value="free">免费版</matt-option>
          <matt-option value="pro">专业版</matt-option>
          <matt-option value="team" disabled>团队版</matt-option>
        </matt-select>
        <matt-menu id="menu" label="项目操作">
          <button slot="trigger">操作</button>
          <matt-menu-item value="rename">重命名</matt-menu-item>
          <matt-menu-item value="copy">复制链接</matt-menu-item>
        </matt-menu>
        <matt-combobox id="combobox" label="技术栈" placeholder="搜索技术">
          <matt-option value="next">Next.js</matt-option>
          <matt-option value="vite">Vite</matt-option>
          <matt-option value="vitest">Vitest</matt-option>
        </matt-combobox>
        <matt-data-table id="table" searchable selectable page-size="2" label="成员表">
          <matt-data-column key="name" header="成员" sortable></matt-data-column>
          <matt-data-column key="score" header="评分" sortable></matt-data-column>
          <matt-data-row id="1">
            <matt-data-cell key="name">Bart</matt-data-cell>
            <matt-data-cell key="score">95</matt-data-cell>
          </matt-data-row>
          <matt-data-row id="2">
            <matt-data-cell key="name">Alice</matt-data-cell>
            <matt-data-cell key="score">80</matt-data-cell>
          </matt-data-row>
          <matt-data-row id="3">
            <matt-data-cell key="name">Carol</matt-data-cell>
            <matt-data-cell key="score">70</matt-data-cell>
          </matt-data-row>
        </matt-data-table>
        <matt-switch id="switch"></matt-switch>
        <matt-toggle id="toggle">加粗</matt-toggle>
        <matt-collapsible id="collapsible"><span slot="trigger">高级选项</span><p>高级内容</p></matt-collapsible>
        <script type="module" src="/react.js"></script>
      `);
      return;
    }
    const file = path.join(dist, (request.url ?? "").replace(/^\/+/, ""));
    readFile(file)
      .then((content) => {
        response.setHeader("content-type", "text/javascript");
        response.end(content);
      })
      .catch(() => {
        response.statusCode = 404;
        response.end();
      });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;

  await page.goto(`http://127.0.0.1:${port}/`);
  await page.waitForFunction(() => customElements.get("matt-data-table") !== undefined);

  await page.getByRole("button", { name: "第一项" }).click();
  await expect(page.locator("#accordion matt-accordion-item").first()).toHaveAttribute("open", "");
  await page.getByRole("button", { name: "第二项" }).click();
  await expect(page.locator("#accordion matt-accordion-item").nth(1)).toHaveAttribute("open", "");
  await expect(page.locator("#accordion matt-accordion-item").first()).not.toHaveAttribute(
    "open",
    "",
  );

  const avatarFallback = page.locator("#avatar").locator("[data-fallback]");
  await expect(avatarFallback).toHaveText("MC");
  const meter = page.locator("#meter").locator("[role='meter']");
  await expect(meter).toHaveAttribute("aria-valuenow", "65");

  const save = page.locator("#save");
  await expect(save).toBeVisible();
  await save.click();
  await expect(save).toHaveJSProperty("localName", "matt-button");

  const textarea = page.locator("#textarea").locator("textarea");
  await textarea.fill("第一行\n第二行");
  await expect(page.locator("#textarea")).toHaveAttribute("value", "第一行\n第二行");

  const slider = page.locator("#slider").locator("input");
  await slider.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#slider")).toHaveAttribute("value", "31");

  const free = page.getByRole("radio", { name: "免费版" });
  await free.click();
  await expect(page.locator("#plan")).toHaveAttribute("value", "free");
  await free.press("ArrowDown");
  await expect(page.locator("#plan")).toHaveAttribute("value", "pro");

  const security = page.getByRole("tab", { name: "安全" });
  await security.click();
  await expect(page.locator("#tabs")).toHaveAttribute("value", "security");
  await expect(page.getByText("安全内容")).toBeVisible();
  await expect(page.getByText("常规内容")).toBeHidden();

  await page.getByRole("button", { name: "打开设置" }).click();
  await expect(page.locator("#dialog")).toHaveAttribute("open", "");
  await expect(page.getByRole("dialog", { name: "项目设置" })).toBeVisible();
  await page.getByRole("button", { name: "关闭对话框" }).click();
  await expect(page.locator("#dialog")).not.toHaveAttribute("open", "");

  await page.getByRole("button", { name: "更多" }).click();
  await expect(page.locator("#popover")).toHaveAttribute("open", "");
  const popup = page.getByRole("dialog", { name: "更多操作" });
  await expect(popup).toBeVisible();
  const popupBox = await popup.boundingBox();
  expect(popupBox?.y).toBeGreaterThan(0);
  await page.keyboard.press("Escape");
  await expect(page.locator("#popover")).not.toHaveAttribute("open", "");
  await page.getByRole("button", { name: "更多" }).click();
  await page.mouse.click(2, 2);
  await expect(page.locator("#popover")).not.toHaveAttribute("open", "");

  await page.getByRole("button", { name: "套餐" }).click();
  await expect(page.locator("#select")).toHaveAttribute("open", "");
  await page.getByRole("option", { name: "专业版" }).click();
  await expect(page.locator("#select")).toHaveAttribute("value", "pro");
  await expect(page.locator("#select")).not.toHaveAttribute("open", "");
  await expect(page.getByRole("button", { name: "套餐" })).toContainText("专业版");

  await page.getByRole("button", { name: "操作" }).click();
  await expect(page.locator("#menu")).toHaveAttribute("open", "");
  await page.getByRole("menuitem", { name: "复制链接" }).click();
  await expect(page.locator("#menu")).not.toHaveAttribute("open", "");
  await expect(page.getByRole("button", { name: "操作" })).toBeFocused();

  const comboboxInput = page.getByRole("combobox", { name: "技术栈" });
  await comboboxInput.click();
  await comboboxInput.fill("vite");
  await expect(page.getByRole("option", { name: "Next.js" })).toHaveCount(0);
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(page.locator("#combobox")).toHaveAttribute("value", "vite");
  await expect(comboboxInput).toHaveValue("Vite");
  await expect(comboboxInput).toBeFocused();

  const table = page.locator("#table");

  await page.getByRole("checkbox", { name: "选择该行" }).first().click();
  await expect(table).toHaveAttribute("selected", "1");

  await page.getByRole("button", { name: "评分" }).click();
  await expect(table.locator("css=tbody tr").first()).toContainText("Carol");
  await expect(table.locator('css=[data-column="score"]')).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
  await page.getByRole("searchbox", { name: "搜索表格" }).fill("a");
  await page.getByRole("button", { name: "下一页" }).click();
  await expect(table.locator("css=tbody tr:visible")).toHaveCount(1);
  await expect(table.locator("css=tbody tr:visible").first()).toContainText("Bart");

  const switchElement = page.locator("#switch");
  await switchElement.locator("button").click();
  await expect(switchElement).toHaveAttribute("checked", "");

  const toggle = page.locator("#toggle");
  await toggle.locator("button").click();
  await expect(toggle).toHaveAttribute("pressed", "");

  const collapsible = page.locator("#collapsible");
  await collapsible.click();
  await expect(collapsible).toHaveAttribute("open", "");
  await new Promise<void>((resolve) => server.close(() => resolve()));
});

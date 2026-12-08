/** matt-cascader 的 SSR-first 浏览器规约：注册前结构整洁，注册后 adopt 并接管下钻/提交/面包屑。 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const html = `<!doctype html>
<html><head><link rel="stylesheet" href="/styles.css"><style>
:root {
  --ui-background:#fff;--ui-popover:#fff;--ui-popover-foreground:#131418;--ui-foreground:#131418;
  --ui-accent:#e6e8f0;--ui-accent-foreground:#131418;--ui-muted-foreground:#6f7280;
  --ui-input:rgba(19,20,24,.12);--ui-border:rgba(19,20,24,.1);--ui-ring:#7a5ee4;--ui-radius:.5rem;
}
body{margin:40px;font-family:Arial,sans-serif}
</style></head><body>
<matt-cascader id="host" label="属性" name="attr" placeholder="请选择…">
  <button data-trigger type="button" role="combobox" aria-expanded="false" aria-label="属性">请选择…</button>
  <div data-popup hidden>
    <input data-input type="text" placeholder="搜索…" aria-label="搜索属性">
    <nav data-breadcrumb hidden aria-label="面包屑"></nav>
    <div data-listbox role="listbox" aria-label="属性">
      <matt-cascader-option value="record-id" label="记录 ID">记录 ID</matt-cascader-option>
      <matt-cascader-option value="person" label="人员">人员</matt-cascader-option>
      <matt-cascader-option value="person.name" label="姓名" parent="person" hidden>姓名</matt-cascader-option>
      <matt-cascader-option value="person.email" label="邮箱" parent="person" hidden>邮箱</matt-cascader-option>
    </div>
  </div>
</matt-cascader>
</body></html>`;

test("SSR cascader 注册前结构整洁，注册后 adopt 并接管下钻/键盘/面包屑", async ({ page }) => {
  const fixture = await startSsrServer(html);
  try {
    await page.goto(fixture.url);
    const trigger = page.locator("[data-trigger]");
    await expect(trigger).toHaveCSS("min-height", "36px");
    await expect(page.locator("[data-popup]")).toBeHidden();
    // SSR 结构契约：行数据在 light DOM 中完整可读（JS 未运行时已具备语义）
    expect(await page.locator('[value="person.name"]').getAttribute("parent")).toBe("person");

    await page.evaluate(() => {
      Object.assign(window, {
        serverTrigger: document.querySelector("[data-trigger]"),
        serverPopup: document.querySelector("[data-popup]"),
        serverRow: document.querySelector('[value="person.name"]'),
      });
    });
    await page.evaluate(() => import("/index.js"));
    await page.waitForFunction(() => customElements.get("matt-cascader") !== undefined);

    const adoption = await page.evaluate(() => {
      const nodes = window as unknown as Record<string, unknown>;
      return {
        shadow: Boolean(document.querySelector("matt-cascader")?.shadowRoot),
        sameTrigger: document.querySelector("[data-trigger]") === nodes.serverTrigger,
        samePopup: document.querySelector("[data-popup]") === nodes.serverPopup,
        sameRow: document.querySelector('[value="person.name"]') === nodes.serverRow,
      };
    });
    expect(adoption).toEqual({ shadow: false, sameTrigger: true, samePopup: true, sameRow: true });

    // 点击触发器打开：仅根层行可见，焦点进入搜索框
    await trigger.click();
    await expect(page.locator("#host")).toHaveAttribute("open", "");
    await expect(page.locator("[data-input]")).toBeFocused();
    await expect(page.locator('[value="record-id"]')).toBeVisible();
    await expect(page.locator('[value="person.name"]')).toBeHidden();

    // 点击分支行下钻：子层行可见，面包屑出现
    await page.locator('[value="person"]').click();
    await expect(page.locator('[value="record-id"]')).toBeHidden();
    await expect(page.locator('[value="person.name"]')).toBeVisible();
    await expect(page.locator("[data-breadcrumb]")).toBeVisible();

    // 点击叶子提交：value 更新、触发器回显完整路径、弹层关闭
    await page.locator('[value="person.name"]').click();
    await expect(page.locator("#host")).toHaveAttribute("value", "person.name");
    await expect(trigger).toHaveText("人员 / 姓名");
    await expect(page.locator("[data-popup]")).toBeHidden();

    // 重开恢复选中值所在层级；键盘方向键高亮、Enter 提交另一叶子
    await trigger.click();
    await expect(page.locator('[value="person.email"]')).toBeVisible();
    const input = page.locator("[data-input]");
    await page.keyboard.press("ArrowDown");
    await expect(input).toHaveAttribute("aria-activedescendant", /.+/);
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page.locator("#host")).toHaveAttribute("value", "person.email");

    // 面包屑跳回根层
    await trigger.click();
    await page.locator("[data-breadcrumb] button").first().click();
    await expect(page.locator('[value="record-id"]')).toBeVisible();
    await expect(page.locator('[value="person.name"]')).toBeHidden();

    // Escape 关闭并还回触发器焦点
    await page.keyboard.press("Escape");
    await expect(page.locator("#host")).not.toHaveAttribute("open", "");
    await expect(trigger).toBeFocused();
  } finally {
    await fixture.close();
  }
});

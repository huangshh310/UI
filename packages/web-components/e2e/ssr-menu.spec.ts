/** matt-menu 的 SSR-first 浏览器规约：注册前关闭态整洁，注册后 adopt 并接管菜单行为。 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const html = `<!doctype html>
<html><head><link rel="stylesheet" href="/styles.css"><style>
:root {
  --ui-card:#fff;--ui-popover:#fff;--ui-popover-foreground:#131418;--ui-foreground:#131418;--ui-accent:#e6e8f0;
  --ui-input:rgba(19,20,24,.12);--ui-border:rgba(19,20,24,.1);--ui-ring:#7a5ee4;
  --ui-duration-fast:140ms;--ui-ease-out:ease-out;--ui-radius-lg:.5rem;--ui-radius-xl:.7rem;
  --ui-font-sans:Arial,sans-serif;--ui-text-sm:.875rem;--ui-font-weight-medium:500;--ui-z-dropdown:1000;
}
body{margin:40px;font-family:Arial,sans-serif}
</style></head><body>
<matt-menu id="host" label="项目操作">
  <button type="button" data-trigger aria-haspopup="menu" aria-expanded="false" aria-controls="project-menu">操作</button>
  <div data-popup role="menu" id="project-menu" aria-label="项目操作" hidden>
    <matt-menu-item value="rename" role="menuitem" tabindex="-1">重命名</matt-menu-item>
    <matt-menu-item value="copy" role="menuitem" tabindex="-1">复制链接</matt-menu-item>
  </div>
</matt-menu>
<div class="audit-scroll-spacer" style="height:1100px"></div>
</body></html>`;

test("SSR menu 注册前结构整洁，注册后 adopt 并接管 select/键盘行为", async ({ page }) => {
  const fixture = await startSsrServer(html);
  try {
    await page.goto(fixture.url);
    const trigger = page.locator("[data-trigger]");
    await expect(trigger).toHaveCSS("height", "38px");
    await expect(page.locator("[data-popup]")).toBeHidden();

    await page.evaluate(() => {
      Object.assign(window, {
        serverTrigger: document.querySelector("[data-trigger]"),
        serverPopup: document.querySelector("[data-popup]"),
        serverItem: document.querySelector('[value="copy"]'),
      });
    });
    await page.evaluate(() => import("/index.js"));
    await page.waitForFunction(() => customElements.get("matt-menu") !== undefined);

    const adoption = await page.evaluate(() => {
      const nodes = window as unknown as Record<string, unknown>;
      return {
        shadow: Boolean(document.querySelector("matt-menu")?.shadowRoot),
        sameTrigger: document.querySelector("[data-trigger]") === nodes.serverTrigger,
        samePopup: document.querySelector("[data-popup]") === nodes.serverPopup,
        sameItem: document.querySelector('[value="copy"]') === nodes.serverItem,
      };
    });
    expect(adoption).toEqual({ shadow: false, sameTrigger: true, samePopup: true, sameItem: true });

    await page.evaluate(() => {
      window.addEventListener("select", (event) => {
        (window as unknown as { selectedValue?: string }).selectedValue = (
          event as CustomEvent<{ value: string }>
        ).detail.value;
      });
    });
    await trigger.click();
    await expect(page.locator("[data-popup]")).toBeVisible();
    await expect(page.locator('[value="copy"]')).toHaveCSS("border-top-left-radius", "7px");

    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page.locator("#host")).not.toHaveAttribute("open", "");
    const selected = await page.evaluate(
      () => (window as unknown as { selectedValue?: string }).selectedValue,
    );
    expect(selected).toBe("copy");

    await page.locator("[data-trigger]").click();
    await expect(page.locator("[data-popup]")).toBeVisible();
    const before = await page.locator("[data-popup]").boundingBox();
    await page.evaluate(() => window.scrollTo(0, 180));
    await page.waitForTimeout(60);
    const triggerBox = await page.locator("[data-trigger]").boundingBox();
    const popupBox = await page.locator("[data-popup]").boundingBox();
    expect(popupBox).not.toBeNull();
    expect(triggerBox).not.toBeNull();
    expect(
      Math.abs((popupBox?.y ?? 0) - ((triggerBox?.y ?? 0) + (triggerBox?.height ?? 0) + 6)),
    ).toBeLessThan(2);
    expect(before?.y).not.toBe(popupBox?.y);
  } finally {
    await fixture.close();
  }
});

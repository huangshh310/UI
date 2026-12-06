/** matt-combobox 的 SSR-first 浏览器规约：注册前结构整洁，注册后 adopt 并接管过滤/选择。 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const html = `<!doctype html>
<html><head><link rel="stylesheet" href="/styles.css"><style>
:root {
  --ui-card:#fff;--ui-popover:#fff;--ui-popover-foreground:#131418;--ui-foreground:#131418;--ui-accent:#e6e8f0;
  --ui-muted-foreground:#6f7280;--ui-input:rgba(19,20,24,.12);--ui-border:rgba(19,20,24,.1);--ui-ring:#7a5ee4;
  --ui-duration-fast:140ms;--ui-ease-out:ease-out;--ui-radius-lg:.5rem;--ui-radius-xl:.7rem;
  --ui-font-sans:Arial,sans-serif;--ui-text-sm:.875rem;--ui-font-weight-medium:500;--ui-z-dropdown:1000;
}
body{margin:40px;font-family:Arial,sans-serif}
</style></head><body>
<matt-combobox id="host" label="技术栈" placeholder="搜索技术">
  <input data-input role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="tech-listbox" aria-label="技术栈" placeholder="搜索技术">
  <div data-popup role="listbox" id="tech-listbox" aria-label="技术栈" hidden>
    <matt-option id="tech-next" value="next" role="option" aria-selected="false">Next.js</matt-option>
    <matt-option id="tech-vite" value="vite" role="option" aria-selected="false">Vite</matt-option>
    <matt-option id="tech-vitest" value="vitest" role="option" aria-selected="false">Vitest</matt-option>
    <div data-empty hidden>没有匹配项</div>
  </div>
</matt-combobox>
<div class="audit-scroll-spacer" style="height:1100px"></div>
</body></html>`;

test("SSR combobox 注册前结构整洁，注册后 adopt 并接管过滤/键盘选择", async ({ page }) => {
  const fixture = await startSsrServer(html);
  try {
    await page.goto(fixture.url);
    const input = page.locator("[data-input]");
    await expect(input).toHaveCSS("min-height", "38px");
    await expect(input).toHaveCSS("border-top-left-radius", "8px");
    await expect(page.locator("[data-popup]")).toBeHidden();

    await page.evaluate(() => {
      Object.assign(window, {
        serverInput: document.querySelector("[data-input]"),
        serverPopup: document.querySelector("[data-popup]"),
        serverOption: document.querySelector('[value="vite"]'),
      });
    });
    await page.evaluate(() => import("/index.js"));
    await page.waitForFunction(() => customElements.get("matt-combobox") !== undefined);

    const adoption = await page.evaluate(() => {
      const nodes = window as unknown as Record<string, unknown>;
      return {
        shadow: Boolean(document.querySelector("matt-combobox")?.shadowRoot),
        sameInput: document.querySelector("[data-input]") === nodes.serverInput,
        samePopup: document.querySelector("[data-popup]") === nodes.serverPopup,
        sameOption: document.querySelector('[value="vite"]') === nodes.serverOption,
      };
    });
    expect(adoption).toEqual({ shadow: false, sameInput: true, samePopup: true, sameOption: true });

    await input.click();
    await input.fill("vit");
    await expect(page.locator("[data-popup]")).toBeVisible();
    await expect(page.locator('[value="next"]')).toBeHidden();
    await expect(page.locator('[value="vite"]')).toBeVisible();
    await expect(page.locator('[value="vite"]')).toHaveCSS("border-top-left-radius", "7px");

    await page.keyboard.press("ArrowDown");
    const activeId = await input.getAttribute("aria-activedescendant");
    expect(activeId).toBeTruthy();
    await page.keyboard.press("Enter");
    await expect(page.locator("#host")).toHaveAttribute("value", "vite");
    await expect(input).toHaveValue("Vite");
    await expect(input).toBeFocused();
    await expect(page.locator("[data-popup]")).toBeHidden();

    await input.click();
    await input.fill("不存在");
    await expect(page.locator("[data-empty]")).toBeVisible();

    await page.locator("[data-input]").click();
    await expect(page.locator("[data-popup]")).toBeVisible();
    const before = await page.locator("[data-popup]").boundingBox();
    await page.evaluate(() => window.scrollTo(0, 180));
    await page.waitForTimeout(60);
    const triggerBox = await page.locator("[data-input]").boundingBox();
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

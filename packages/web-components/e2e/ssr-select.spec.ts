/** matt-select 的 SSR-first 浏览器规约：注册前结构整洁，注册后 adopt 并接管 listbox 行为。 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const html = `<!doctype html>
<html><head><link rel="stylesheet" href="/styles.css"><style>
:root {
  --ui-card:#fff;--ui-popover:#fff;--ui-popover-foreground:#131418;--ui-foreground:#131418;--ui-accent:#e6e8f0;
  --ui-muted-foreground:#6f7280;--ui-input:rgba(19,20,24,.12);--ui-border:rgba(19,20,24,.1);--ui-ring:#7a5ee4;
  --ui-duration-fast:140ms;--ui-ease-out:ease-out;--ui-radius-lg:.5rem;--ui-radius-xl:.7rem;
  --ui-font-sans:Arial,sans-serif;--ui-text-sm:.875rem;--ui-font-weight-normal:400;--ui-font-weight-medium:500;--ui-z-dropdown:1000;
}
body{margin:40px;font-family:Arial,sans-serif}
</style></head><body>
<matt-select id="host" label="套餐" value="free" placeholder="选择套餐">
  <button type="button" data-trigger aria-haspopup="listbox" aria-expanded="false" aria-controls="plan-listbox" aria-label="套餐">
    <span data-value>免费版</span><span data-icon aria-hidden="true">⌄</span>
  </button>
  <div data-popup role="listbox" id="plan-listbox" aria-label="套餐" hidden>
    <matt-option value="free" role="option" aria-selected="true" tabindex="-1">免费版</matt-option>
    <matt-option value="pro" role="option" aria-selected="false" tabindex="-1">专业版</matt-option>
    <matt-option value="team" role="option" aria-selected="false" aria-disabled="true" tabindex="-1" disabled>团队版</matt-option>
  </div>
</matt-select>
<div class="audit-scroll-spacer" style="height:1100px"></div>
</body></html>`;

test("SSR select 注册前结构整洁，注册后 adopt 并接管选择行为", async ({ page }) => {
  const fixture = await startSsrServer(html);
  try {
    await page.goto(fixture.url);
    const trigger = page.locator("[data-trigger]");
    await expect(trigger).toHaveCSS("min-height", "38px");
    await expect(trigger).toHaveCSS("border-top-left-radius", "8px");
    await expect(page.locator("[data-popup]")).toBeHidden();

    await page.evaluate(() => {
      Object.assign(window, {
        serverTrigger: document.querySelector("[data-trigger]"),
        serverPopup: document.querySelector("[data-popup]"),
        serverOption: document.querySelector('[value="pro"]'),
        changeCount: 0,
      });
    });
    await page.evaluate(() => import("/index.js"));
    await page.waitForFunction(() => customElements.get("matt-select") !== undefined);

    const adoption = await page.evaluate(() => {
      const nodes = window as unknown as Record<string, unknown>;
      return {
        shadow: Boolean(document.querySelector("matt-select")?.shadowRoot),
        sameTrigger: document.querySelector("[data-trigger]") === nodes.serverTrigger,
        samePopup: document.querySelector("[data-popup]") === nodes.serverPopup,
        sameOption: document.querySelector('[value="pro"]') === nodes.serverOption,
      };
    });
    expect(adoption).toEqual({
      shadow: false,
      sameTrigger: true,
      samePopup: true,
      sameOption: true,
    });

    await page.evaluate(() => {
      document.querySelector("matt-select")?.addEventListener("change", () => {
        (window as unknown as { changeCount: number }).changeCount += 1;
      });
    });
    await trigger.click();
    await expect(page.locator("[data-popup]")).toBeVisible();
    await expect(page.locator('[value="pro"]')).toHaveCSS("border-top-left-radius", "7px");
    await page.locator('[value="pro"]').click();

    await expect(page.locator("#host")).toHaveAttribute("value", "pro");
    await expect(trigger).toContainText("专业版");
    await expect(page.locator("[data-popup]")).toBeHidden();
    const count = await page.evaluate(
      () => (window as unknown as { changeCount: number }).changeCount,
    );
    expect(count).toBe(1);

    await trigger.click();
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-popup]")).toBeHidden();
    await expect(trigger).toBeFocused();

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

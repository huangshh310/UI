/** matt-popover 的 SSR-first 浏览器规约：关闭态 SSR 整洁，打开后 popup 有完整视觉并定位。 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const html = `<!doctype html>
<html><head><link rel="stylesheet" href="/styles.css"><style>
:root {
  --ui-card:#fff;--ui-popover:#fff;--ui-popover-foreground:#131418;--ui-foreground:#131418;--ui-accent:#e6e8f0;
  --ui-muted-foreground:#6f7280;--ui-input:rgba(19,20,24,.12);--ui-border:rgba(19,20,24,.1);--ui-ring:#7a5ee4;
  --ui-duration-fast:140ms;--ui-ease-out:ease-out;--ui-radius-lg:.5rem;--ui-radius-xl:.7rem;--ui-font-sans:Arial,sans-serif;
  --ui-text-xs:.75rem;--ui-text-sm:.875rem;--ui-font-weight-medium:500;--ui-font-weight-semibold:600;--ui-z-dropdown:1000;
}
body{margin:40px;font-family:Arial,sans-serif}
</style></head><body>
<matt-popover id="popover" label="更多操作">
  <button type="button" data-trigger aria-haspopup="dialog" aria-expanded="false" aria-controls="more-popup">更多</button>
  <div data-popup role="dialog" id="more-popup" aria-label="更多操作" hidden>
    <p data-popup-title>更多操作</p><p data-popup-description>复制链接或查看项目活动。</p><button type="button">复制链接</button>
  </div>
</matt-popover>
</body></html>`;

test("SSR popover 注册前结构整洁，注册后 adopt 并定位 popup", async ({ page }) => {
  const fixture = await startSsrServer(html);
  try {
    await page.goto(fixture.url);
    const trigger = page.locator("[data-trigger]");
    await expect(trigger).toHaveCSS("height", "38px");
    await expect(trigger).toHaveCSS("border-top-left-radius", "8px");
    await expect(page.locator("[data-popup]")).toBeHidden();

    await page.evaluate(() => {
      Object.assign(window, {
        serverTrigger: document.querySelector("[data-trigger]"),
        serverPopup: document.querySelector("[data-popup]"),
      });
    });
    await page.evaluate(() => import("/index.js"));
    await page.waitForFunction(() => customElements.get("matt-popover") !== undefined);

    const adoption = await page.evaluate(() => {
      const nodes = window as unknown as { serverTrigger: unknown; serverPopup: unknown };
      return {
        shadow: Boolean(document.querySelector("matt-popover")?.shadowRoot),
        sameTrigger: document.querySelector("[data-trigger]") === nodes.serverTrigger,
        samePopup: document.querySelector("[data-popup]") === nodes.serverPopup,
      };
    });
    expect(adoption).toEqual({ shadow: false, sameTrigger: true, samePopup: true });

    await trigger.click();
    const popup = page.locator("[data-popup]");
    await expect(popup).toBeVisible();
    await expect(popup).toHaveCSS("border-top-left-radius", "11.2px");
    await expect(popup).toHaveCSS("position", "fixed");
    await expect(trigger).toHaveAttribute("aria-expanded", "true");

    await page.mouse.click(500, 300);
    await expect(popup).toBeHidden();
    await expect(page.locator("#popover")).not.toHaveAttribute("open", "");
  } finally {
    await fixture.close();
  }
});

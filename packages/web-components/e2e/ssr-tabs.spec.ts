/** matt-tabs 的 SSR-first 浏览器规约：注册前可见，注册后 adopt 并接管选择。 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const html = `<!doctype html>
<html><head><link rel="stylesheet" href="/styles.css"><style>
:root {
  --ui-background:#fff;--ui-card:#fff;--ui-foreground:#131418;--ui-primary:#171717;--ui-primary-foreground:#fff;
  --ui-secondary:#eeeff4;--ui-accent:#e6e8f0;--ui-muted-foreground:#6f7280;--ui-border:rgba(19,20,24,.1);
  --ui-ring:#7a5ee4;--ui-duration-fast:140ms;--ui-ease-out:ease-out;--ui-radius-lg:.5rem;--ui-radius-xl:.7rem;--ui-radius-full:9999px;
  --ui-font-sans:Arial,sans-serif;--ui-text-xs:.75rem;--ui-text-sm:.875rem;--ui-font-weight-medium:500;
}
body{width:520px;margin:40px;font-family:Arial,sans-serif}
</style></head><body>
<matt-tabs id="tabs" value="general">
  <matt-tab-list>
    <matt-tab value="general" selected><button type="button" role="tab" id="general-tab" aria-selected="true" aria-controls="general-panel" tabindex="0">常规</button></matt-tab>
    <matt-tab value="security"><button type="button" role="tab" id="security-tab" aria-selected="false" aria-controls="security-panel" tabindex="-1">安全</button></matt-tab>
  </matt-tab-list>
  <matt-tab-panel value="general" id="general-panel" role="tabpanel" aria-labelledby="general-tab">常规内容</matt-tab-panel>
  <matt-tab-panel value="security" id="security-panel" role="tabpanel" aria-labelledby="security-tab" hidden>安全内容</matt-tab-panel>
</matt-tabs>
</body></html>`;

test("SSR tabs 在注册前已有视觉，注册后 adopt 同一节点并接管行为", async ({ page }) => {
  const fixture = await startSsrServer(html);
  try {
    await page.goto(fixture.url);
    const general = page.locator("#general-tab");
    await expect(general).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(general).toHaveCSS("border-top-left-radius", "9999px");
    await expect(page.locator("#general-panel")).toBeVisible();
    await expect(page.locator("#security-panel")).toBeHidden();

    await page.evaluate(() => {
      Object.assign(window, {
        serverTab: document.querySelector("#security-tab"),
        serverPanel: document.querySelector("#security-panel"),
      });
    });
    await page.evaluate(() => import("/index.js"));
    await page.waitForFunction(() => customElements.get("matt-tabs") !== undefined);

    const adoption = await page.evaluate(() => {
      const nodes = window as unknown as { serverTab: unknown; serverPanel: unknown };
      return {
        shadowCount: [...document.querySelectorAll("matt-tab,matt-tab-panel")].filter(
          (element) => element.shadowRoot,
        ).length,
        sameTab: document.querySelector("#security-tab") === nodes.serverTab,
        samePanel: document.querySelector("#security-panel") === nodes.serverPanel,
      };
    });
    expect(adoption).toEqual({ shadowCount: 0, sameTab: true, samePanel: true });

    await page.locator("#security-tab").click();
    await expect(page.locator("#tabs")).toHaveAttribute("value", "security");
    await expect(page.locator("#security-panel")).toBeVisible();
    await expect(page.locator("#general-panel")).toBeHidden();

    await page.locator("#security-tab").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("#tabs")).toHaveAttribute("value", "general");
    await expect(general).toBeFocused();
  } finally {
    await fixture.close();
  }
});

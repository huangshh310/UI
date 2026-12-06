/** matt-dialog 的 SSR-first 浏览器规约：注册前关闭态整洁，注册后 adopt 并使用原生 dialog。 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const html = `<!doctype html>
<html><head><link rel="stylesheet" href="/styles.css"><style>
:root {
  --ui-card:#fff;--ui-foreground:#131418;--ui-accent:#e6e8f0;--ui-muted-foreground:#6f7280;
  --ui-input:rgba(19,20,24,.12);--ui-border:rgba(19,20,24,.1);--ui-ring:#7a5ee4;
  --ui-duration-fast:140ms;--ui-ease-out:ease-out;--ui-radius-lg:.5rem;--ui-radius-xl:.7rem;
  --ui-font-sans:Arial,sans-serif;--ui-text-sm:.875rem;--ui-font-weight-medium:500;
}
body{margin:40px;font-family:Arial,sans-serif}
</style></head><body>
<matt-dialog id="host" label="项目设置">
  <button type="button" data-trigger aria-haspopup="dialog" aria-expanded="false" aria-controls="settings-dialog">打开设置</button>
  <dialog data-dialog id="settings-dialog" aria-label="项目设置">
    <div data-dialog-header><h2 data-dialog-title>项目设置</h2><button type="button" data-close aria-label="关闭对话框">×</button></div>
    <div data-dialog-body><p>设置内容</p></div>
  </dialog>
</matt-dialog>
</body></html>`;

const expectDialogCentered = async (page: import("@playwright/test").Page): Promise<void> => {
  const center = await page.locator("[data-dialog]").evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  });
  const viewport = page.viewportSize();
  if (!viewport) throw new Error("Playwright viewport unavailable");
  expect(Math.abs(center.x - viewport.width / 2)).toBeLessThan(2);
  expect(Math.abs(center.y - viewport.height / 2)).toBeLessThan(2);
};

test("SSR dialog 注册前结构整洁，注册后 adopt 并使用原生 showModal/close", async ({ page }) => {
  const fixture = await startSsrServer(html);
  try {
    await page.goto(fixture.url);
    const trigger = page.locator("[data-trigger]");
    await expect(trigger).toHaveCSS("height", "38px");
    await expect(page.locator("[data-dialog]")).toBeHidden();

    await page.evaluate(() => {
      Object.assign(window, {
        serverTrigger: document.querySelector("[data-trigger]"),
        serverDialog: document.querySelector("[data-dialog]"),
      });
    });
    await page.evaluate(() => import("/index.js"));
    await page.waitForFunction(() => customElements.get("matt-dialog") !== undefined);

    const adoption = await page.evaluate(() => {
      const nodes = window as unknown as { serverTrigger: unknown; serverDialog: unknown };
      return {
        shadow: Boolean(document.querySelector("matt-dialog")?.shadowRoot),
        sameTrigger: document.querySelector("[data-trigger]") === nodes.serverTrigger,
        sameDialog: document.querySelector("[data-dialog]") === nodes.serverDialog,
      };
    });
    expect(adoption).toEqual({ shadow: false, sameTrigger: true, sameDialog: true });

    await trigger.click();
    await expect(page.locator("[data-dialog]")).toBeVisible();
    await expect(page.locator("#host")).toHaveAttribute("open", "");
    const topLayerOpen = await page.evaluate(
      () => (document.querySelector("[data-dialog]") as HTMLDialogElement).open,
    );
    expect(topLayerOpen).toBe(true);
    await expectDialogCentered(page);

    await page.keyboard.press("Escape");
    await expect(page.locator("#host")).not.toHaveAttribute("open", "");
    await expect(page.locator("[data-dialog]")).toBeHidden();

    await trigger.click();
    await page.locator("[data-close]").click();
    await expect(page.locator("#host")).not.toHaveAttribute("open", "");
  } finally {
    await fixture.close();
  }
});

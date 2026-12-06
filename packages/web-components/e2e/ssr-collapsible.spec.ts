/**
 * matt-collapsible 的 SSR-first 浏览器规约。
 * 产物：trigger/panel 在无客户端注册时已经可见；注册后 adopt 同一节点并接管展开行为。
 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const html = `<!doctype html>
<html>
  <head>
    <link rel="stylesheet" href="/styles.css">
    <style>
      :root {
        --ui-card: #ffffff; --ui-foreground: #131418; --ui-accent: #e6e8f0;
        --ui-muted-foreground: #6f7280; --ui-ring: #7a5ee4;
        --ui-duration-fast: 140ms; --ui-ease-out: ease-out; --ui-radius-lg: .5rem;
        --ui-font-sans: Arial, sans-serif; --ui-text-sm: .875rem; --ui-font-weight-medium: 500;
      }
      body { width: 520px; margin: 40px; font-family: Arial, sans-serif; }
    </style>
  </head>
  <body>
    <matt-collapsible id="collapsible">
      <button type="button" data-trigger id="advanced-trigger" aria-expanded="false" aria-controls="advanced-panel">高级选项</button>
      <div data-panel id="advanced-panel" role="region" aria-labelledby="advanced-trigger" hidden><div data-panel-body>高级内容</div></div>
    </matt-collapsible>
  </body>
</html>`;

test("SSR collapsible 在注册前已有视觉，注册后 adopt 同一节点并接管行为", async ({ page }) => {
  const fixture = await startSsrServer(html);
  try {
    await page.goto(fixture.url);
    const trigger = page.locator("#advanced-trigger");

    await expect(trigger).toHaveCSS("border-top-left-radius", "8px");
    await expect(trigger).toHaveCSS("font-size", "14px");
    await expect(trigger).toHaveCSS("font-weight", "500");
    await expect(page.locator("#advanced-panel")).toBeHidden();
    const indicator = await trigger.evaluate(
      (element) => getComputedStyle(element, "::after").content,
    );
    expect(indicator).not.toBe("none");

    await page.evaluate(() => {
      Object.assign(window, {
        serverTrigger: document.querySelector("#advanced-trigger"),
        serverPanel: document.querySelector("#advanced-panel"),
      });
    });
    await page.evaluate(() => import("/index.js"));
    await page.waitForFunction(() => customElements.get("matt-collapsible") !== undefined);

    const adoption = await page.evaluate(() => {
      const nodes = window as unknown as { serverTrigger: unknown; serverPanel: unknown };
      return {
        shadow: Boolean(document.querySelector("#collapsible")?.shadowRoot),
        sameTrigger: document.querySelector("#advanced-trigger") === nodes.serverTrigger,
        samePanel: document.querySelector("#advanced-panel") === nodes.serverPanel,
      };
    });
    expect(adoption).toEqual({ shadow: false, sameTrigger: true, samePanel: true });

    await trigger.click();
    await expect(page.locator("#collapsible")).toHaveAttribute("open", "");
    await expect(page.locator("#advanced-panel")).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  } finally {
    await fixture.close();
  }
});

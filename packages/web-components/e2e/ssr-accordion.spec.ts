/**
 * matt-accordion 的 SSR-first 浏览器规约。
 * 产物：复合 trigger/panel 结构在无客户端注册时已经可见；注册后 adopt 同一节点并保留键盘漫游。
 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const html = `<!doctype html>
<html>
  <head>
    <link rel="stylesheet" href="/styles.css">
    <style>
      :root {
        --ui-background: #ffffff; --ui-card: #ffffff; --ui-foreground: #131418;
        --ui-secondary: #eeeff4; --ui-accent: #e6e8f0; --ui-muted-foreground: #6f7280;
        --ui-input: rgba(19, 20, 24, 0.12); --ui-ring: #7a5ee4; --ui-border: rgba(19,20,24,.1);
        --ui-duration-fast: 140ms; --ui-duration-normal: 240ms; --ui-ease-out: ease-out;
        --ui-radius-lg: .5rem; --ui-radius-xl: .7rem; --ui-radius-2xl: 1rem;
        --ui-font-sans: Arial, sans-serif; --ui-text-xs: .75rem; --ui-text-sm: .875rem;
        --ui-font-weight-medium: 500; --ui-shadow-xs: 0 1px 2px rgba(0,0,0,.05);
      }
      body { width: 520px; margin: 40px; font-family: Arial, sans-serif; }
    </style>
  </head>
  <body>
    <matt-accordion id="accordion" variant="card">
      <matt-accordion-item value="one" open>
        <button type="button" data-trigger id="one-trigger" aria-expanded="true" aria-controls="one-panel">
          <span data-label><span data-title>第一项</span><span data-subtitle>副标题</span></span>
        </button>
        <div data-panel id="one-panel" role="region" aria-labelledby="one-trigger"><div data-panel-body>第一项内容</div></div>
      </matt-accordion-item>
      <matt-accordion-item value="two">
        <button type="button" data-trigger id="two-trigger" aria-expanded="false" aria-controls="two-panel">
          <span data-label><span data-title>第二项</span></span>
        </button>
        <div data-panel id="two-panel" role="region" aria-labelledby="two-trigger" hidden><div data-panel-body>第二项内容</div></div>
      </matt-accordion-item>
    </matt-accordion>
  </body>
</html>`;

test("SSR accordion 在注册前已有复合视觉，注册后 adopt 同一节点并接管行为", async ({ page }) => {
  const fixture = await startSsrServer(html);
  try {
    await page.goto(fixture.url);

    const firstTrigger = page.locator("#one-trigger");
    await expect(page.locator("#accordion")).toHaveCSS("border-top-left-radius", "16px");
    await expect(page.locator("#accordion")).toHaveCSS("background-color", "rgb(255, 255, 255)");
    await expect(firstTrigger).toHaveCSS("font-size", "14px");
    await expect(firstTrigger).toHaveCSS("padding-left", "20px");
    await expect(firstTrigger).toHaveCSS("font-weight", "500");
    await expect(page.locator("#one-panel")).toBeVisible();
    await expect(page.locator("#two-panel")).toBeHidden();
    const indicator = await firstTrigger.evaluate(
      (element) => getComputedStyle(element, "::after").content,
    );
    expect(indicator).not.toBe("none");

    await page.evaluate(() => {
      Object.assign(window, {
        serverTrigger: document.querySelector("#one-trigger"),
        serverPanel: document.querySelector("#one-panel"),
      });
    });
    await page.evaluate(() => import("/index.js"));
    await page.waitForFunction(() => customElements.get("matt-accordion") !== undefined);

    const adoption = await page.evaluate(() => {
      const nodes = window as unknown as {
        serverTrigger: unknown;
        serverPanel: unknown;
      };
      return {
        shadowCount: [...document.querySelectorAll("matt-accordion-item")].filter(
          (element) => element.shadowRoot,
        ).length,
        sameTrigger: document.querySelector("#one-trigger") === nodes.serverTrigger,
        samePanel: document.querySelector("#one-panel") === nodes.serverPanel,
      };
    });
    expect(adoption).toEqual({ shadowCount: 0, sameTrigger: true, samePanel: true });

    await page.locator("#two-trigger").click();
    await expect(page.locator("#two-panel")).toBeVisible();
    await expect(page.locator("#one-panel")).toBeHidden();

    await page.locator("#two-trigger").focus();
    await page.keyboard.press("ArrowUp");
    await expect(page.locator("#one-trigger")).toBeFocused();
  } finally {
    await fixture.close();
  }
});

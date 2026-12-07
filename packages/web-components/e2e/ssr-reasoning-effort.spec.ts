/**
 * matt-reasoning-effort 的 SSR-first 浏览器端到端规约：
 * 验证服务端 HTML 无 JS 前已具备最终视觉，升级后原位接管 light DOM，并验证特色变体真实交互。
 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const html = `<!doctype html>
<html>
  <head>
    <link rel="stylesheet" href="/styles.css">
    <style>
      :root {
        --ui-primary: #7a5ee4; --ui-primary-foreground: #ffffff;
        --ui-secondary: #eeeff4; --ui-secondary-foreground: #131418;
        --ui-muted: #eeeff4; --ui-muted-foreground: #525560;
        --ui-background: #f2f3f7; --ui-card: #ffffff; --ui-popover: #ffffff;
        --ui-popover-foreground: #131418; --ui-foreground: #131418;
        --ui-ring: #7a5ee4; --ui-border: rgba(19, 20, 24, 0.08); --ui-signal: #6547d4;
        --ui-duration-fast: 140ms; --ui-duration-normal: 240ms; --ui-ease-out: ease-out;
        --ui-radius-lg: .5rem; --ui-radius-xl: .75rem; --ui-radius-2xl: 1rem; --ui-radius-full: 9999px;
        --ui-font-sans: Arial, sans-serif; --ui-font-mono: monospace;
        --ui-shadow-xs: 0 1px 2px rgba(0,0,0,.05); --ui-shadow-sm: 0 1px 3px rgba(0,0,0,.1);
      }
      body { font-family: Arial, sans-serif; padding: 24px; display: flex; flex-direction: column; gap: 20px; }
    </style>
  </head>
  <body>
    <matt-reasoning-effort id="ssr-segmented" variant="segmented" value="medium">
      <fieldset data-slot="reasoning-effort" aria-label="推理深度">
        <div data-part="segmented-track">
          <button type="button" data-option="low" aria-pressed="false">快速</button>
          <button type="button" data-option="medium" aria-pressed="true">均衡</button>
          <button type="button" data-option="high" aria-pressed="false">深度</button>
          <button type="button" data-option="max" aria-pressed="false">极致</button>
        </div>
      </fieldset>
    </matt-reasoning-effort>
    <matt-reasoning-effort id="client-dial" variant="dial" value="low"></matt-reasoning-effort>
    <matt-reasoning-effort id="client-spectrum" variant="spectrum" value="medium"></matt-reasoning-effort>
    <matt-reasoning-effort id="client-orbit" variant="orbit" value="low"></matt-reasoning-effort>
    <matt-reasoning-effort id="client-rack" variant="rack" value="medium"></matt-reasoning-effort>
    <matt-reasoning-effort id="client-matrix" variant="matrix" value="high"></matt-reasoning-effort>
    <matt-reasoning-effort id="client-popover" variant="popover" value="medium" show-meta></matt-reasoning-effort>
  </body>
</html>`;

test("matt-reasoning-effort 满足 SSR 视觉、无 Shadow DOM 接管与多形态交互", async ({ page }) => {
  const fixture = await startSsrServer(html);
  try {
    await page.goto(fixture.url);

    // JS 注册前，服务端 light DOM 已有最终卡片/胶囊高度与选中背景色
    await expect(page.locator('#ssr-segmented [data-option="medium"]')).toHaveCSS("height", "28px");
    await expect(page.locator('#ssr-segmented [data-option="medium"]')).toHaveCSS(
      "background-color",
      "rgb(255, 255, 255)",
    );

    await page.evaluate(() => {
      Object.assign(window, {
        ssrBtn: document.querySelector('#ssr-segmented [data-option="high"]'),
      });
    });

    await page.evaluate(() => import("/index.js"));
    await page.waitForFunction(() => customElements.get("matt-reasoning-effort") !== undefined);

    const adoption = await page.evaluate(() => ({
      shadowCount: [...document.querySelectorAll("matt-reasoning-effort")].filter(
        (el) => el.shadowRoot,
      ).length,
      sameNode:
        document.querySelector('#ssr-segmented [data-option="high"]') ===
        (window as unknown as { ssrBtn: unknown }).ssrBtn,
    }));
    expect(adoption).toEqual({ shadowCount: 0, sameNode: true });

    await page.locator('#ssr-segmented [data-option="high"]').click();
    await expect(page.locator("#ssr-segmented")).toHaveAttribute("value", "high");

    await page.locator('#client-dial [data-option="max"]').click();
    await expect(page.locator("#client-dial")).toHaveAttribute("value", "max");
    await expect(page.locator("#client-dial [data-readout-label]")).toHaveText("极致");

    await page.locator('#client-spectrum [data-option="high"]').click();
    await expect(page.locator("#client-spectrum")).toHaveAttribute("value", "high");

    await page.locator('#client-orbit [data-option="max"]').click();
    await expect(page.locator("#client-orbit [data-readout-stage]")).toContainText("ORBIT 04");

    await page.locator('#client-rack [data-option="low"]').click();
    await expect(page.locator('#client-rack [data-option="medium"]')).toHaveAttribute(
      "data-engaged",
      "false",
    );

    await page.locator('#client-matrix [data-option="max"]').click();
    await expect(page.locator("#client-matrix [data-readout-stage]")).toContainText("04 极致");

    await page.locator("#client-popover [data-trigger]").click();
    await expect(page.locator("#client-popover [data-popup]")).toBeVisible();
    await page.locator('#client-popover [data-option="high"]').click();
    await expect(page.locator("#client-popover")).toHaveAttribute("value", "high");
    await expect(page.locator("#client-popover [data-popup]")).toBeHidden();
  } finally {
    await fixture.close();
  }
});

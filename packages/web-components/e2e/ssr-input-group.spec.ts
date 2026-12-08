/**
 * matt-input-group 的 SSR-first 浏览器规约。
 * 产物：外壳边框、附加区布局与剥边的控制件在注册前已经完整；
 * 焦点环与错误态由 :has() 纯 CSS 驱动；注册补充焦点转交行为。
 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const TOKENS = `
  :root {
    --ui-input: rgba(19, 20, 24, 0.14);
    --ui-border: rgba(19, 20, 24, 0.12);
    --ui-card: #ffffff;
    --ui-ring: rgba(19, 20, 24, 0.35);
    --ui-destructive: #d64545;
    --ui-muted-foreground: #525560;
    --ui-radius-lg: 0.625rem;
    --ui-duration-fast: 100ms;
  }
`;

test("SSR input-group 注册前视觉完整，聚焦时外壳出环，注册后空白点击转交焦点", async ({ page }) => {
  const html = `<!doctype html><html><head>
    <link rel="stylesheet" href="/styles.css"><style>${TOKENS}</style></head>
    <body>
      <matt-input-group id="group" style="width: 20rem;">
        <div data-slot="input-group-addon" data-align="inline-start" id="addon">
          <span data-slot="input-group-text">https://</span>
        </div>
        <input data-slot="input-group-control" id="control" type="text" placeholder="your-project" aria-label="域名">
      </matt-input-group>
      <matt-input-group id="invalid-group" style="width: 20rem;">
        <input type="email" value="bad" aria-invalid="true" aria-label="邮箱">
      </matt-input-group>
    </body></html>`;
  const { url, close } = await startSsrServer(html);
  try {
    await page.goto(url);

    // 注册前：外壳边框与圆角、控制件无边框透明底
    const group = page.locator("#group");
    await expect(group).toHaveCSS("border-top-width", "1px");
    await expect(group).toHaveCSS("border-top-left-radius", "10px");
    const control = page.locator("#control");
    await expect(control).toHaveCSS("border-top-width", "0px");
    await expect(control).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");

    // 错误态纯 CSS：注册前外壳已经是 destructive 色
    const invalidGroup = page.locator("#invalid-group");
    await expect(invalidGroup).toHaveCSS("border-color", "rgb(214, 69, 69)");

    // 聚焦控制件：外壳描边转为 ring 色（:has 契约，无 JS 也成立）
    await control.focus();
    await expect(group).toHaveCSS("border-color", "rgba(19, 20, 24, 0.35)");

    await page.evaluate(() => import(`/${"index"}.js`));
    await page.waitForFunction(() => customElements.get("matt-input-group") !== undefined);

    await expect(group).toHaveAttribute("role", "group");
    // 注册后：点击附加区空白焦点交还输入控件
    await page.locator("body").click(); // 先移开焦点
    await page.locator("#addon").click();
    const focused = await page.evaluate(() => document.activeElement?.id);
    expect(focused).toBe("control");
  } finally {
    await close();
  }
});

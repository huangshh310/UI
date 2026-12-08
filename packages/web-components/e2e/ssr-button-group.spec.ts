/**
 * matt-button-group 的 SSR-first 浏览器规约。
 * 产物：相邻按钮的接缝合并（圆角剥离、单边框）在注册前已经完整；
 * 注册只补齐 role 与 data-orientation 镜像。
 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const TOKENS = `
  :root {
    --ui-border: rgba(19, 20, 24, 0.12);
    --ui-muted: #eeeff4;
    --ui-background: #ffffff;
    --ui-card: #ffffff;
    --ui-input: rgba(19, 20, 24, 0.12);
    --ui-foreground: #131418;
    --ui-ring: rgba(19, 20, 24, 0.35);
    --ui-radius-md: 0.5rem;
    --ui-radius-lg: 0.625rem;
    --ui-font-sans: ui-sans-serif, system-ui, sans-serif;
    --ui-font-weight-medium: 500;
    --ui-duration-fast: 100ms;
    --ui-ease-out: ease-out;
  }
`;

test("SSR button-group 注册前完成接缝合并，注册后补齐 role 与镜像", async ({ page }) => {
  const html = `<!doctype html><html><head>
    <link rel="stylesheet" href="/styles.css"><style>${TOKENS}</style></head>
    <body>
      <matt-button-group id="group">
        <matt-button variant="outline"><button type="button">左</button></matt-button>
        <matt-button variant="outline"><button type="button">中</button></matt-button>
        <matt-button variant="outline"><button type="button">右</button></matt-button>
      </matt-button-group>
    </body></html>`;
  const { url, close } = await startSsrServer(html);
  try {
    await page.goto(url);

    // 注册前：中间按钮左右圆角均为 0、左边框为 0（边框合并）
    const middle = page.locator("matt-button").nth(1).locator("button");
    await expect(middle).toHaveCSS("border-top-left-radius", "0px");
    await expect(middle).toHaveCSS("border-top-right-radius", "0px");
    await expect(middle).toHaveCSS("border-left-width", "0px");
    // 首个按钮保留左圆角，末个按钮保留右圆角
    const first = page.locator("matt-button").first().locator("button");
    await expect(first).not.toHaveCSS("border-top-left-radius", "0px");
    const last = page.locator("matt-button").last().locator("button");
    await expect(last).not.toHaveCSS("border-top-right-radius", "0px");

    await page.evaluate(() => import(`/${"index"}.js`));
    await page.waitForFunction(() => customElements.get("matt-button-group") !== undefined);

    await expect(page.locator("#group")).toHaveAttribute("role", "group");
    await expect(page.locator("#group")).toHaveAttribute("data-orientation", "horizontal");
  } finally {
    await close();
  }
});

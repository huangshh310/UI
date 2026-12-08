/**
 * matt-frame 的 SSR-first 浏览器规约。
 * 产物：外壳边框、面板同心嵌套与 stacked 接缝合并在注册前已经完整；
 * 注册只补齐 data-* 镜像。
 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const TOKENS = `
  :root {
    --ui-card: #ffffff;
    --ui-border: rgba(19, 20, 24, 0.1);
    --ui-muted: #eeeff4;
    --ui-muted-foreground: #525560;
    --ui-foreground: #131418;
  }
`;

test("SSR frame 注册前视觉完整，stacked 相邻面板共享接缝边框", async ({ page }) => {
  const html = `<!doctype html><html><head>
    <link rel="stylesheet" href="/styles.css"><style>${TOKENS}</style></head>
    <body>
      <matt-frame id="frame" stacked style="width: 320px">
        <div data-slot="frame-panel" id="panelA">Panel A</div>
        <div data-slot="frame-panel" id="panelB">Panel B</div>
      </matt-frame>
    </body></html>`;
  const { url, close } = await startSsrServer(html);
  try {
    await page.goto(url);

    // 注册前：外壳 flex 布局 + 面板背景/圆角已成立
    const frame = page.locator("#frame");
    await expect(frame).toHaveCSS("display", "flex");
    await expect(frame).toHaveCSS("flex-direction", "column");
    const panelA = page.locator("#panelA");
    await expect(panelA).toHaveCSS("background-color", "rgb(255, 255, 255)");
    // stacked：第一块底角为 0，第二块无上边框
    await expect(panelA).toHaveCSS("border-bottom-left-radius", "0px");
    const panelB = page.locator("#panelB");
    await expect(panelB).toHaveCSS("border-top-width", "0px");
    await expect(panelB).toHaveCSS("border-top-left-radius", "0px");

    await page.evaluate(() => import(`/${"index"}.js`));
    await page.waitForFunction(() => customElements.get("matt-frame") !== undefined);

    // 注册后：data-* 镜像补齐
    await expect(frame).toHaveAttribute("data-variant", "default");
    await expect(frame).toHaveAttribute("data-stacked", "");
  } finally {
    await close();
  }
});

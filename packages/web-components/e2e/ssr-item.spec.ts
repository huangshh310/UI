/**
 * matt-item 的 SSR-first 浏览器规约。
 * 产物：行布局、分区宽度与变体描边在注册前已经完整；
 * 注册只做 data-* 镜像与 role 补齐，不改变布局。
 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const TOKENS = `
  :root {
    --ui-border: rgba(19, 20, 24, 0.12);
    --ui-muted: #eeeff4;
    --ui-muted-foreground: #525560;
    --ui-ring: rgba(19, 20, 24, 0.35);
    --ui-radius-md: 0.5rem;
    --ui-radius-sm: 0.25rem;
    --ui-duration-fast: 100ms;
    --ui-primary: #7a5ee4;
  }
`;

test("SSR item 注册前具备行布局与分区契约，注册后镜像 data-*", async ({ page }) => {
  const html = `<!doctype html><html><head>
    <link rel="stylesheet" href="/styles.css"><style>${TOKENS}</style></head>
    <body>
      <matt-item-group id="group" style="width: 24rem;">
        <matt-item id="row" variant="outline">
          <div data-slot="item-media" data-variant="icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 4h16v16H4z"/></svg>
          </div>
          <div data-slot="item-content">
            <div data-slot="item-title">设计规范 v3.fig</div>
            <p data-slot="item-description">昨天 14:32 更新 · 2.4 MB</p>
          </div>
          <div data-slot="item-actions"><button type="button">下载</button></div>
        </matt-item>
      </matt-item-group>
    </body></html>`;
  const { url, close } = await startSsrServer(html);
  try {
    await page.goto(url);

    // 注册前：行容器 flex、outline 描边、icon 媒体盒 2rem、内容区 flex:1
    const row = page.locator("#row");
    await expect(row).toHaveCSS("display", "flex");
    await expect(row).toHaveCSS("border-color", "rgba(19, 20, 24, 0.12)");
    const media = row.locator('[data-slot="item-media"]');
    const mediaBox = await media.boundingBox();
    expect(mediaBox?.width).toBeCloseTo(32, 0);
    expect(mediaBox?.height).toBeCloseTo(32, 0);
    // 有描述时媒体区顶部对齐（self-start）
    // Chrome 将 flex-start 计算为逻辑等价值 flow-start
    await expect(media).toHaveCSS("align-self", "flow-start");
    const content = row.locator('[data-slot="item-content"]');
    await expect(content).toHaveCSS("flex-grow", "1");
    // 描述截断两行且哑色
    const description = row.locator('[data-slot="item-description"]');
    await expect(description).toHaveCSS("color", "rgb(82, 85, 96)");

    await page.evaluate(() => import(`/${"index"}.js`));
    await page.waitForFunction(() => customElements.get("matt-item") !== undefined);

    await expect(row).toHaveAttribute("data-variant", "outline");
    await expect(row).toHaveAttribute("data-size", "default");
    await expect(page.locator("#group")).toHaveAttribute("role", "list");
    // 布局不变
    const rowBox = await row.boundingBox();
    expect(rowBox?.height).toBeGreaterThan(32);
  } finally {
    await close();
  }
});

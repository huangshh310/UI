/**
 * matt-icon-tile 的 SSR-first 浏览器规约。
 * 产物：纯 host attribute 驱动的视觉在注册前已经完整；
 * 注册只做 data-* 镜像与 aria 补齐，不改变布局。
 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const TOKENS = `
  :root {
    --ui-primary: #7a5ee4;
    --ui-primary-foreground: #ffffff;
    --ui-muted: #eeeff4;
    --ui-accent-foreground: #131418;
    --ui-border: rgba(19, 20, 24, 0.12);
    --ui-background: #ffffff;
    --ui-card: #ffffff;
    --ui-input: rgba(19, 20, 24, 0.12);
    --ui-radius-md: 0.5rem;
  }
`;

test("SSR icon-tile 注册前具备盒体尺寸、描边与图标约束，注册后镜像 data-*", async ({ page }) => {
  const html = `<!doctype html><html><head>
    <link rel="stylesheet" href="/styles.css"><style>${TOKENS}</style></head>
    <body>
      <matt-icon-tile id="plain">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 4h16v16H4z"/></svg>
      </matt-icon-tile>
      <matt-icon-tile id="chip" variant="solid" size="lg" radius="full">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 4h16v16H4z"/></svg>
      </matt-icon-tile>
    </body></html>`;
  const { url, close } = await startSsrServer(html);
  try {
    await page.goto(url);

    // 注册前：default 盒体 2.5rem、描边、圆角与 1.125rem 图标；
    // 渲染盒须用 boundingBox 断言——width 在 content-box 盒模型下无法捕获边框溢出回归
    const plain = page.locator("#plain");
    await expect(plain).toHaveCSS("width", "40px");
    await expect(plain).toHaveCSS("height", "40px");
    const plainBox = await plain.boundingBox();
    expect(plainBox?.width).toBe(40);
    expect(plainBox?.height).toBe(40);
    await expect(plain).toHaveCSS("border-top-width", "1px");
    await expect(plain).toHaveCSS("border-top-left-radius", "8px");
    await expect(plain.locator("svg").first()).toHaveCSS("width", "18px");

    // solid lg full：3rem 盒体、全圆角、主色填充反白图标
    const chip = page.locator("#chip");
    await expect(chip).toHaveCSS("width", "48px");
    await expect(chip).toHaveCSS("border-top-left-radius", "9999px");
    await expect(chip).toHaveCSS("background-color", "rgb(122, 94, 228)");
    await expect(chip).toHaveCSS("color", "rgb(255, 255, 255)");

    await page.evaluate(() => import(`/${"index"}.js`));
    await page.waitForFunction(() => customElements.get("matt-icon-tile") !== undefined);

    await expect(plain).toHaveAttribute("data-variant", "outline");
    await expect(chip).toHaveAttribute("data-variant", "solid");
    await expect(chip).toHaveAttribute("data-radius", "full");
    // aria-hidden 补齐全 svg
    await expect(plain.locator("svg").first()).toHaveAttribute("aria-hidden", "true");
  } finally {
    await close();
  }
});

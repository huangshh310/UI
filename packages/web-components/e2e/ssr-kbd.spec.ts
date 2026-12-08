/**
 * matt-kbd 的 SSR-first 浏览器规约。
 * 产物：键帽质感在注册前已经完整（边框、底色、底部厚度边线）；
 * 注册只补齐 svg 的 aria-hidden，不改变布局。
 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const TOKENS = `
  :root {
    --ui-border: rgba(19, 20, 24, 0.12);
    --ui-muted: #eeeff4;
    --ui-muted-foreground: #525560;
    --ui-radius-sm: 0.25rem;
    --ui-font-sans: ui-sans-serif, system-ui, sans-serif;
  }
`;

test("SSR kbd 注册前具备键帽盒体与分组布局，注册后补齐图标 aria-hidden", async ({ page }) => {
  const html = `<!doctype html><html><head>
    <link rel="stylesheet" href="/styles.css"><style>${TOKENS}</style></head>
    <body>
      <matt-kbd id="single">&#8984;K</matt-kbd>
      <matt-kbd-group id="group">
        <matt-kbd>&#8984;</matt-kbd>
        <matt-kbd><svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/></svg></matt-kbd>
      </matt-kbd-group>
    </body></html>`;
  const { url, close } = await startSsrServer(html);
  try {
    await page.goto(url);

    // 注册前：1.25rem 高、描边、哑色底与键帽厚度边线；渲染盒断言用 boundingBox
    const single = page.locator("#single");
    await expect(single).toHaveCSS("height", "20px");
    await expect(single).toHaveCSS("border-top-width", "1px");
    await expect(single).toHaveCSS("background-color", "rgb(238, 239, 244)");
    await expect(single).toHaveCSS("color", "rgb(82, 85, 96)");
    const singleBox = await single.boundingBox();
    expect(singleBox?.height).toBe(20);

    // 分组为 inline-flex，两行等高对齐
    const group = page.locator("#group");
    await expect(group).toHaveCSS("display", "inline-flex");
    expect(group.locator("matt-kbd")).toHaveCount(2);

    await page.evaluate(() => import(`/${"index"}.js`));
    await page.waitForFunction(() => customElements.get("matt-kbd") !== undefined);

    // 注册后 svg 补齐 aria-hidden；布局不变
    await expect(group.locator("svg").first()).toHaveAttribute("aria-hidden", "true");
    await expect(single).toHaveCSS("height", "20px");
  } finally {
    await close();
  }
});

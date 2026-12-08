/**
 * matt-file-type 的 SSR-first 浏览器规约。
 * 产物：服务端写出的完整结构（svg data-part + 标签徽章）在注册前已经
 * 按类型色完整可见；注册后 adopt 同一节点、补齐可访问名称而不产生重复结构。
 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const TOKENS = `
  :root {
    --ui-primary: #7a5ee4;
    --ui-primary-foreground: #ffffff;
    --ui-muted: #eeeff4;
    --ui-muted-foreground: #6b7280;
    --ui-border: rgba(19, 20, 24, 0.12);
    --ui-background: #ffffff;
    --ui-card: #ffffff;
    --ui-input: rgba(19, 20, 24, 0.12);
    --ui-radius-md: 0.5rem;
    --ui-font-weight-medium: 500;
    --ui-font-weight-semibold: 600;
  }
`;

const PAGE_PATH =
  "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7.586a2 2 0 0 1 1.414.586l4.414 4.414A2 2 0 0 1 20 8.414V20a2 2 0 0 1-2 2Z";
const FOLD_PATH = "M14 2v5a1 1 0 0 0 1 1h5";

/** 服务端（或框架 SSR）应写出的完整结构 */
const ssrFileType = (id: string, attrs: string, label: string) => `
  <matt-file-type id="${id}" ${attrs} data-variant="solid" data-type="pdf" data-category="document">
    <svg data-file-type-icon viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
      <path data-part="page" vector-effect="non-scaling-stroke" d="${PAGE_PATH}"/>
      <path data-part="fold" vector-effect="non-scaling-stroke" d="${FOLD_PATH}"/>
    </svg>
    <span data-part="label" style="--file-type-chars: ${label.length}"><span>${label}</span></span>
  </matt-file-type>`;

test("SSR file-type 在注册前已按类型色完整渲染，注册后 adopt 节点不重复结构", async ({ page }) => {
  const html = `<!doctype html><html><head>
    <link rel="stylesheet" href="/styles.css"><style>${TOKENS}</style></head>
    <body>${ssrFileType("invoice", 'type="pdf" variant="solid"', "PDF")}</body></html>`;
  const { url, close } = await startSsrServer(html);
  try {
    await page.goto(url);

    const host = page.locator("#invoice");
    await expect(host).toBeVisible();
    await expect(host).toHaveCSS("color", "rgb(234, 88, 12)");
    await expect(host).toHaveCSS("width", "40px");

    // solid 页面用 currentColor 填充：注册前已可见
    const pagePath = page.locator('#invoice [data-part="page"]');
    await expect(pagePath).toHaveCSS("fill", "rgb(234, 88, 12)");

    // 标签徽章注册前已排版
    const label = page.locator('#invoice [data-part="label"] span');
    await expect(label).toBeVisible();
    await expect(label).toHaveText("PDF");

    await page.evaluate(() => import(`/${"index"}.js`));
    await page.waitForFunction(() => customElements.get("matt-file-type") !== undefined);

    // adopt：页面路径不重复，可访问名称被补齐
    await expect(page.locator('#invoice [data-part="page"]')).toHaveCount(1);
    await expect(host).toHaveAttribute("role", "img");
    await expect(host).toHaveAttribute("aria-label", "PDF file");
  } finally {
    await close();
  }
});

test("客户端生成的家族类型绘制字形且无标签，label attribute 覆盖标签", async ({ page }) => {
  const html = `<!doctype html><html><head>
    <link rel="stylesheet" href="/styles.css"><style>${TOKENS}</style></head>
    <body>
      <matt-file-type id="photo" type="image" variant="light"></matt-file-type>
      <matt-file-type id="versioned" type="docx" label="V3"></matt-file-type>
    </body></html>`;
  const { url, close } = await startSsrServer(html);
  try {
    await page.goto(url);
    await page.evaluate(() => import(`/${"index"}.js`));
    await page.waitForFunction(() => customElements.get("matt-file-type") !== undefined);

    const photo = page.locator("#photo");
    await expect(photo).toHaveAttribute("aria-label", "Image");
    await expect(photo.locator('[data-part="label"]')).toHaveCount(0);
    await expect(photo.locator('g[data-part="glyph"]')).toHaveCount(1);
    // 家族色紫：image 家族 hex #7c3aed
    await expect(photo).toHaveCSS("color", "rgb(124, 58, 237)");

    const versioned = page.locator("#versioned");
    await expect(versioned).toHaveAttribute("aria-label", "V3, DOCX file");
    await expect(versioned.locator('[data-part="label"] span')).toHaveText("V3");
  } finally {
    await close();
  }
});

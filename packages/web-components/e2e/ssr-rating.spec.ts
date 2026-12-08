/**
 * matt-rating 的 SSR-first 浏览器规约。
 * 产物：分数填充、slider 角色与禁用在注册前已经完整；
 * 注册承担键盘步进、change 派发与表单隐藏 input 同步。
 */
import { expect, test } from "@playwright/test";
import { startSsrServer } from "./ssr-static-server.js";

const TOKENS = `
  :root {
    --ui-warning: #b45309;
    --ui-muted-foreground: #525560;
    --ui-ring: rgba(19, 20, 24, 0.35);
    --ui-radius-sm: 0.25rem;
  }
`;

const STAR =
  '<svg data-part="base" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg>';
const FILL_STAR =
  '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"/></svg>';

const star = (width: string) =>
  `<span data-part="star">${STAR}<span data-part="fill" style="width: ${width}">${FILL_STAR}</span></span>`;

test("SSR rating 注册前呈现分数填充，注册后键盘步进并同步表单值", async ({ page }) => {
  const stars = [star("100%"), star("100%"), star("100%"), star("50%"), star("0%")].join("");
  const html = `<!doctype html><html><head>
    <link rel="stylesheet" href="/styles.css"><style>${TOKENS}</style></head>
    <body>
      <form>
        <matt-rating id="rating" value="3.5" step="0.5" name="score">
          <div data-part="track" role="slider" tabindex="0" aria-label="评分" aria-valuemin="0" aria-valuemax="5" aria-valuenow="3.5" aria-valuetext="3.5 / 5">${stars}</div>
        </matt-rating>
      </form>
    </body></html>`;
  const { url, close } = await startSsrServer(html);
  try {
    await page.goto(url);

    // 注册前：第四颗星半填充（fill 覆盖层宽度 50%）、实心星为 warning 色
    const fills = page.locator('[data-part="fill"]');
    await expect(fills.nth(3)).toHaveCSS("width", "10px");
    await expect(fills.first()).toHaveCSS("color", "rgb(180, 83, 9)");
    // slider 语义在 SSR HTML 中已经存在
    const track = page.locator('[data-part="track"]');
    await expect(track).toHaveAttribute("aria-valuenow", "3.5");

    await page.evaluate(() => import(`/${"index"}.js`));
    await page.waitForFunction(() => customElements.get("matt-rating") !== undefined);

    // 键盘步进：ArrowRight 加半星，隐藏 input 同步
    await track.focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#rating")).toHaveAttribute("value", "4");
    await expect(track).toHaveAttribute("aria-valuenow", "4");
    const formValue = await page.evaluate(() => {
      const input = document.querySelector("input[data-form-value]") as HTMLInputElement | null;
      return input?.value ?? null;
    });
    expect(formValue).toBe("4");
  } finally {
    await close();
  }
});

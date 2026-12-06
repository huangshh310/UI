/**
 * matt-button 的 SSR-first 浏览器规约。
 * 产物：无客户端注册时已经完整可见的按钮；注册后同一 DOM 节点获得交互行为。
 */
import { expect, test } from "@playwright/test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");

const startServer = async () => {
  const server = createServer((request, response) => {
    if (request.url === "/") {
      response.setHeader("content-type", "text/html; charset=utf-8");
      response.end(`<!doctype html>
        <html>
          <head>
            <link rel="stylesheet" href="/styles.css">
            <style>
              :root {
                --ui-primary: #7a5ee4;
                --ui-primary-foreground: #ffffff;
                --ui-secondary: #eeeff4;
                --ui-secondary-foreground: #131418;
                --ui-accent: #e6e8f0;
                --ui-card: #ffffff;
                --ui-foreground: #131418;
                --ui-input: rgba(19, 20, 24, 0.12);
                --ui-ring: #7a5ee4;
                --ui-destructive: #b91c1c;
                --ui-destructive-foreground: #ffffff;
                --ui-signal: #6547d4;
                --ui-signal-foreground: #ffffff;
                --ui-duration-fast: 140ms;
                --ui-radius-lg: 0.5rem;
                --ui-radius-xl: 0.7rem;
                --ui-radius-full: 9999px;
                --ui-font-sans: Arial, sans-serif;
              }
            </style>
          </head>
          <body>
            <matt-button id="save"><button type="button">保存</button></matt-button>
            <matt-button id="loading" loading><button type="button">保存</button></matt-button>
          </body>
        </html>`);
      return;
    }
    const file = path.join(dist, (request.url ?? "").replace(/^\/+/, ""));
    readFile(file)
      .then((content) => {
        response.setHeader(
          "content-type",
          file.endsWith(".css") ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8",
        );
        response.end(content);
      })
      .catch(() => {
        response.statusCode = 404;
        response.end();
      });
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  const port = typeof address === "object" && address ? address.port : 0;
  return { server, url: `http://127.0.0.1:${port}/` };
};

test("SSR button 在注册前已有语义与视觉，注册后 adopt 同一节点再接管行为", async ({ page }) => {
  const { server, url } = await startServer();
  try {
    await page.goto(url);

    const button = page.locator("#save > button");
    await expect(button).toBeVisible();
    await expect(button).toHaveCSS("background-color", "rgb(122, 94, 228)");
    await expect(button).toHaveCSS("color", "rgb(255, 255, 255)");
    await expect(button).toHaveCSS("height", "38px");
    await expect(button).toHaveCSS("border-top-left-radius", "8px");

    const loadingIndicator = await page.locator("#loading > button").evaluate((element) => {
      const style = getComputedStyle(element, "::before");
      return { content: style.content, animationName: style.animationName };
    });
    expect(loadingIndicator.content).not.toBe("none");
    expect(loadingIndicator.animationName).toBe("matt-button-spin");

    await page.emulateMedia({ reducedMotion: "reduce" });
    const reducedAnimation = await page
      .locator("#loading > button")
      .evaluate((element) => getComputedStyle(element, "::before").animationName);
    expect(reducedAnimation).toBe("none");

    await page.evaluate(() => {
      const host = document.querySelector("#save");
      const serverRenderedButton = host?.querySelector("button");
      Object.assign(window, { serverHost: host, serverButton: serverRenderedButton });
    });
    await page.evaluate(() => import("/index.js"));
    await page.waitForFunction(() => customElements.get("matt-button") !== undefined);

    const adopted = await page.evaluate(() => {
      const host = document.querySelector("#save");
      return {
        sameHost: host === (window as unknown as { serverHost: unknown }).serverHost,
        sameButton:
          host?.querySelector("button") ===
          (window as unknown as { serverButton: unknown }).serverButton,
      };
    });
    expect(adopted).toEqual({ sameHost: true, sameButton: true });

    await page.evaluate(() => {
      Object.assign(window, { keyboardActivations: 0 });
      document.querySelector("#save")?.addEventListener("click", () => {
        Object.assign(window, {
          keyboardActivations:
            ((window as unknown as { keyboardActivations: number }).keyboardActivations ?? 0) + 1,
        });
      });
    });
    const activationCount = () =>
      page.evaluate(
        () => (window as unknown as { keyboardActivations: number }).keyboardActivations,
      );

    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    const focusRing = await button.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        color: style.outlineColor,
        offset: style.outlineOffset,
        style: style.outlineStyle,
        width: style.outlineWidth,
      };
    });
    expect(focusRing).toEqual({
      color: "rgb(122, 94, 228)",
      offset: "2px",
      style: "solid",
      width: "2px",
    });

    await page.keyboard.press("Enter");
    expect(await activationCount()).toBe(1);

    await page.evaluate(() => document.querySelector("#save")?.setAttribute("loading", ""));
    await page.keyboard.press("Space");
    await page.keyboard.press("Enter");
    expect(await activationCount()).toBe(1);
    await expect(button).toHaveAttribute("aria-busy", "true");
    await expect(button).toHaveAttribute("aria-disabled", "true");

    await page.evaluate(() => document.querySelector("#save")?.removeAttribute("loading"));
    await page.keyboard.press("Enter");
    expect(await activationCount()).toBe(2);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

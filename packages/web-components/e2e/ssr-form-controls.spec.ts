/**
 * 第一批表单/展示控制件的 SSR-first 浏览器规约。
 * 产物：无客户端注册时已经可见的 light DOM 控件；注册后同一 DOM 节点获得行为。
 */
import { expect, test } from "@playwright/test";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../dist");

const html = `<!doctype html>
<html>
  <head>
    <link rel="stylesheet" href="/styles.css">
    <style>
      :root {
        --ui-primary: #171717; --ui-primary-foreground: #ffffff;
        --ui-secondary: #eeeff4; --ui-secondary-foreground: #131418;
        --ui-accent: #e6e8f0; --ui-accent-foreground: #131418;
        --ui-background: #ffffff; --ui-card: #ffffff; --ui-foreground: #131418;
        --ui-input: rgba(19, 20, 24, 0.12); --ui-ring: #7a5ee4; --ui-border: rgba(19,20,24,.1);
        --ui-muted-foreground: #6f7280; --ui-signal: #6547d4; --ui-signal-foreground: #ffffff;
        --ui-success: #16803c; --ui-warning: #b45309; --ui-destructive: #b91c1c;
        --ui-duration-fast: 140ms; --ui-duration-normal: 240ms; --ui-ease-out: ease-out;
        --ui-radius-lg: .5rem; --ui-radius-xl: .7rem; --ui-radius-2xl: 1rem; --ui-radius-full: 9999px;
        --ui-font-sans: Arial, sans-serif; --ui-text-xs: .75rem; --ui-text-sm: .875rem; --ui-text-base: 1rem;
        --ui-font-weight-medium: 500; --ui-font-weight-semibold: 600; --ui-leading-snug: 1.375;
        --ui-shadow-xs: 0 1px 2px rgba(0,0,0,.05); --ui-shadow-sm: 0 1px 3px rgba(0,0,0,.1);
      }
      body { font-family: Arial, sans-serif; }
    </style>
  </head>
  <body>
    <matt-switch id="switch" label="自动保存" checked><button type="button" role="switch" aria-checked="true" aria-label="自动保存"></button></matt-switch>
    <matt-checkbox id="checkbox" label="接收产品更新" checked><input type="checkbox" checked aria-label="接收产品更新"></matt-checkbox>
    <matt-toggle id="toggle" pressed><button type="button" aria-pressed="true">固定</button></matt-toggle>
    <matt-input id="input"><input type="email" placeholder="you@example.com" aria-label="邮箱"></matt-input>
    <matt-textarea id="textarea" rows="4"><textarea rows="4" aria-label="说明"></textarea></matt-textarea>
    <matt-slider id="slider" value="60" min="0" max="100" label="音量" style="--matt-slider-percent: 60%"><input type="range" min="0" max="100" value="60" aria-label="音量"></matt-slider>
    <matt-number-input id="number-input" value="8" min="1" max="32" step="1" label="工作线程"><button type="button" data-decrement aria-label="减少">−</button><input type="text" inputmode="decimal" value="8" aria-label="工作线程"><button type="button" data-increment aria-label="增加">+</button></matt-number-input>
    <matt-meter id="meter" value="65" max="100" label="存储用量" style="--matt-meter-percent: 65%"><div role="meter"><div data-fill></div></div></matt-meter>
    <matt-avatar id="avatar" name="Ada Lovelace"><span data-fallback>AL</span></matt-avatar>
  </body>
</html>`;

const startServer = async () => {
  const server = createServer((request, response) => {
    if (request.url === "/") {
      response.setHeader("content-type", "text/html; charset=utf-8");
      response.end(html);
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
  return {
    server,
    url: `http://127.0.0.1:${typeof address === "object" && address ? address.port : 0}/`,
  };
};

test("第一批控制件在注册前已有 SSR 视觉，注册后 adopt 同一节点并接管行为", async ({ page }) => {
  const { server, url } = await startServer();
  try {
    await page.goto(url);

    await expect(page.locator("#switch > button")).toHaveCSS("width", "40px");
    await expect(page.locator("#switch > button")).toHaveCSS("height", "22px");
    await expect(page.locator("#switch > button")).toHaveCSS(
      "background-color",
      "rgb(101, 71, 212)",
    );
    await expect(page.locator("#checkbox > input")).toHaveCSS("width", "18px");
    await expect(page.locator("#checkbox > input")).toHaveCSS(
      "background-color",
      "rgb(23, 23, 23)",
    );
    await expect(page.locator("#toggle > button")).toHaveCSS("height", "36px");
    await expect(page.locator("#input > input")).toHaveCSS("height", "38px");
    await expect(page.locator("#number-input")).toHaveCSS("height", "38px");
    await expect(page.locator("#textarea > textarea")).toHaveCSS("min-height", "72px");
    await expect(page.locator("#meter [data-fill]")).toHaveCSS(
      "background-color",
      "rgb(23, 23, 23)",
    );
    await expect(page.locator("#avatar")).toHaveCSS("width", "40px");
    await expect(page.locator("#avatar [data-fallback]")).toHaveText("AL");

    await page.evaluate(() => {
      Object.assign(window, {
        serverNodes: {
          switchButton: document.querySelector("#switch > button"),
          checkboxInput: document.querySelector("#checkbox > input"),
          input: document.querySelector("#input > input"),
          numberInput: document.querySelector("#number-input > input"),
          meter: document.querySelector("#meter [role='meter']"),
        },
      });
    });
    await page.evaluate(() => import("/index.js"));
    await page.waitForFunction(() => customElements.get("matt-switch") !== undefined);

    const adoption = await page.evaluate(() => {
      const nodes = (window as unknown as { serverNodes: Record<string, unknown> }).serverNodes;
      return {
        shadowCount: [
          ...document.querySelectorAll("matt-switch,matt-checkbox,matt-input,matt-meter"),
        ].filter((element) => element.shadowRoot).length,
        sameSwitch: document.querySelector("#switch > button") === nodes.switchButton,
        sameCheckbox: document.querySelector("#checkbox > input") === nodes.checkboxInput,
        sameInput: document.querySelector("#input > input") === nodes.input,
        sameNumberInput: document.querySelector("#number-input > input") === nodes.numberInput,
        sameMeter: document.querySelector("#meter [role='meter']") === nodes.meter,
      };
    });
    expect(adoption).toEqual({
      shadowCount: 0,
      sameSwitch: true,
      sameCheckbox: true,
      sameInput: true,
      sameNumberInput: true,
      sameMeter: true,
    });

    await page.locator("#switch > button").click();
    await expect(page.locator("#switch")).not.toHaveAttribute("checked", "");
    await expect(page.locator("#switch > button")).toHaveAttribute("aria-checked", "false");

    await page.locator("#checkbox > input").click();
    await expect(page.locator("#checkbox")).not.toHaveAttribute("checked", "");

    await page.locator("#input > input").fill("devin@example.com");
    await expect(page.locator("#input")).toHaveAttribute("value", "devin@example.com");

    await page.locator("#textarea > textarea").fill("第一行\n第二行");
    await expect(page.locator("#textarea")).toHaveAttribute("value", "第一行\n第二行");

    await page.locator("#number-input > button[data-increment]").click();
    await expect(page.locator("#number-input")).toHaveAttribute("value", "9");
    await expect(page.locator("#number-input > input")).toHaveValue("9");
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
});

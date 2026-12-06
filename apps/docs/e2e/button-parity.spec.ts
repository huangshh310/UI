/**
 * Button 的跨框架视觉 parity 规约。
 * 同一浏览器与主题下，逐项比较 canonical React 与 SSR-first light DOM 内核的计算样式。
 */
import type { Page } from "@playwright/test";
import { expect, test } from "./support/test";

const PROPERTIES = [
  "backgroundColor",
  "color",
  "height",
  "paddingInlineStart",
  "paddingInlineEnd",
  "borderTopLeftRadius",
  "borderBottomRightRadius",
  "fontSize",
  "fontWeight",
  "fontFamily",
  "borderTopColor",
  "textDecorationLine",
  "transitionDuration",
  "transitionTimingFunction",
] as const;

const REST_CASES = {
  variants: ["Primary", "Secondary", "Outline", "Ghost", "Destructive", "Link"],
  sizes: ["Small", "Medium", "Large"],
  radius: ["开始使用", "立即发布", "查看定价", "了解更多"],
};

const HOVER_CASES = [
  { scope: "variants", name: "Primary" },
  { scope: "variants", name: "Secondary" },
  { scope: "variants", name: "Outline" },
  { scope: "variants", name: "Ghost" },
  { scope: "variants", name: "Destructive" },
  { scope: "variants", name: "Link" },
  { scope: "radius", name: "立即发布" },
];

/** 在浏览器内读取计算样式；只规范实现细节，不掩盖真实视觉差异 */
const readStyles = (page: Page, scope: string, names: string[]) =>
  page.evaluate(
    ({ scope: scopeId, buttonNames, properties }) => {
      return Object.fromEntries(
        buttonNames.map((name) => {
          const scopeElement = document.getElementById(scopeId) ?? document;
          const element = [...scopeElement.querySelectorAll("button")].find(
            (button) => button.textContent?.trim() === name,
          );
          if (!element) return [name, null];
          const style = getComputedStyle(element);
          const shadow = style.boxShadow.replace(/^(rgba\(0, 0, 0, 0\) 0px 0px 0px 0px, ){4}/, "");
          const values = Object.fromEntries(
            properties.map((property) => {
              const value = style[property];
              const radius = Number.parseFloat(value);
              return [property, property.includes("Radius") && radius > 999 ? "pill" : value];
            }),
          );
          return [name, { ...values, shadow }];
        }),
      );
    },
    { scope, buttonNames: names, properties: PROPERTIES },
  );

const readRestStyles = async (page: Page) => ({
  variants: await readStyles(page, "variants", REST_CASES.variants),
  sizes: await readStyles(page, "sizes", REST_CASES.sizes),
  radius: await readStyles(page, "radius", REST_CASES.radius),
});

const readHoverStyle = async (page: Page, scope: string, name: string) => {
  const button = page.locator(`#${scope}`).getByRole("button", { name, exact: true });
  await button.hover();
  await page.waitForTimeout(180);
  return button.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      backgroundColor: style.backgroundColor,
      color: style.color,
      textDecorationColor: style.textDecorationColor,
    };
  });
};

const readHoverStyles = async (page: Page) => {
  const result: Record<string, unknown> = {};
  for (const { scope, name } of HOVER_CASES) {
    result[`${scope}/${name}`] = await readHoverStyle(page, scope, name);
  }
  return result;
};

test("Button 内核与 canonical React 的浅色静置计算样式一致", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/components/button");
  const canonical = await readRestStyles(page);

  await page.goto("/components/button?framework=web");
  await expect(page.getByRole("button", { name: "Primary" })).toBeVisible();
  expect(await readRestStyles(page)).toEqual(canonical);
});

test("Button 内核与 canonical React 的深色静置计算样式一致", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/components/button");
  const canonical = await readRestStyles(page);

  await page.goto("/components/button?framework=web");
  await expect(page.getByRole("button", { name: "Primary" })).toBeVisible();
  expect(await readRestStyles(page)).toEqual(canonical);
});

test("Button 内核与 canonical React 的 hover 计算样式一致", async ({ page }) => {
  await page.goto("/components/button");
  const canonical = await readHoverStyles(page);

  await page.goto("/components/button?framework=web");
  await expect(page.getByRole("button", { name: "Primary" })).toBeVisible();
  expect(await readHoverStyles(page)).toEqual(canonical);
});

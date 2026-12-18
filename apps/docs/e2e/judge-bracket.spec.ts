import { expect, test } from "./support/test";

test("窄屏保留四种模型图标，详情与所选方案一致", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto("/components/judge-bracket#basic");
  const block = page.locator("#basic [data-slot=judge-bracket]");
  const matches = block.locator("[data-slot=judge-round]").first().getByRole("button");
  const icons = matches.locator("[data-slot=judge-icon] svg");
  await expect(icons).toHaveCount(8);
  for (const icon of await icons.all()) await expect(icon).toBeVisible();
  const detail = block.getByRole("region", { name: "对决详情" });
  await matches.nth(1).click();
  await expect(detail).toContainText("Gemini");
  await expect(detail).toContainText("Grok");
  await matches.first().click();
  await expect(detail).toContainText("Claude");
  await expect(detail).toContainText("GPT-5");
  const models = ["Claude", "OpenAI", "Gemini", "Grok"];
  await expect(icons.locator("title")).toHaveText([...models, ...models]);
  await expect(detail.locator("svg title")).toHaveText(["Claude", "OpenAI"]);
});

test("评审对阵：流式晋级、单边待定和键盘复盘", async ({ page }) => {
  await page.goto("/components/judge-bracket#live");
  const demo = page.locator("#live");
  const grid = demo.locator("[data-slot=judge-grid]");
  const next = demo.getByRole("button", { name: "接收下一条裁决" });
  const final = grid.getByRole("button", { name: /^决赛/ });
  const panel = demo.getByRole("region", { name: "对决详情" });
  await expect(final).toBeDisabled();
  await next.click();
  await expect(final).toBeEnabled();
  await final.click();
  await expect(panel).toContainText("等待上一轮评审结果");
  await next.click();
  await next.click();
  await expect(panel).toContainText("可立即执行的建议");
  await final.press("ArrowLeft");
  const first = grid.getByRole("button", { name: /^半决赛 1/ });
  await expect(first).toBeFocused();
  await first.press("Enter");
  await expect(panel).toContainText("结束时间与影响范围");
  await first.press("Escape");
  await expect(panel).toContainText("可立即执行的建议");
});

test("评审对阵：桌面冠军路径逐轮连接，只读场次不显示采用按钮", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.goto("/components/judge-bracket#read-only");
  const block = page.locator("#read-only [data-slot=judge-bracket]");
  await expect(block.getByRole("button")).toHaveCount(15);
  await expect(block.getByRole("button", { name: /采用/ })).toHaveCount(0);
  const path = block.locator('[data-slot=judge-line][data-champion="true"]');
  await expect(path).toHaveCount(3);
  await expect(path.first()).toBeVisible();
  await expect(block.locator("[data-slot=judge-cup]")).toBeVisible();
  const ends = await block.evaluate((el) => {
    const winners = [...el.querySelectorAll('[data-slot=judge-line][data-champion="true"]')];
    const entries = [...el.querySelectorAll("[data-slot=judge-seat]")].filter((seat) =>
      seat.textContent?.includes("文案 15"),
    );
    return winners.map((line, index) => {
      const rect = line.getBoundingClientRect();
      const target = entries[index + 1]!.getBoundingClientRect();
      const middle = target.y + target.height / 2;
      return Math.max(
        Math.abs(rect.right - target.x),
        Math.min(Math.abs(rect.top - middle), Math.abs(rect.bottom - middle)),
      );
    });
  });
  for (const distance of ends) expect(distance).toBeLessThan(2);
});

test("评审对阵：窄屏隐藏连线，双方输出纵排，减少动态效果时不播放闪动", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/judge-bracket#live");
  const block = page.locator("#live [data-slot=judge-bracket]");
  await expect(block).toBeVisible();
  await expect(block.locator("[data-slot=judge-links]").first()).toBeHidden();
  await expect(block.locator("[data-slot=judge-name]").first()).toHaveCSS("animation-name", "none");
  const cards = block.locator("[data-slot=judge-answers] > div");
  await expect(cards).toHaveCount(2);
  expect(
    await cards.evaluateAll(
      ([first, second]) =>
        first!.getBoundingClientRect().bottom <= second!.getBoundingClientRect().top,
    ),
  ).toBe(true);
  expect(
    await block.evaluate((element) => element.scrollWidth - element.clientWidth),
  ).toBeLessThanOrEqual(1);
});

import { expect, test } from "@playwright/test";

test("Repo Map：Agent 筛选、冲突警示、权重切换、目录下钻与文件检视", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/components/repo-map");

  const card = page.locator('[data-slot="repo-map"]').first();
  await expect(card).toBeVisible();
  const authBtn = card.getByRole("button", { name: /^Auth Agent，涉及/ });
  await authBtn.click();
  await expect(authBtn).toHaveAttribute("aria-pressed", "true");
  await authBtn.click();
  await expect(authBtn).toHaveAttribute("aria-pressed", "false");

  const ext = page
    .locator('[data-slot="repo-map"]')
    .filter({ hasText: "feat/multi-agent-refactor" })
    .first();
  await expect(ext).toBeVisible();
  await expect(ext.getByTestId("repo-map-conflict")).toContainText("1 处冲突");

  await ext.getByRole("button", { name: "Tokens" }).click();
  await ext.getByRole("button", { name: "冲突", exact: true }).click();
  await expect(ext.locator('[data-path="src/lib/session.ts"]')).not.toHaveAttribute(
    "data-dim",
    "true",
  );
  await ext.getByRole("button", { name: "全部" }).click();

  await ext.getByRole("button", { name: "src/lib", exact: true }).click();
  await expect(ext.getByRole("button", { name: /返回全仓/ })).toBeVisible();
  await ext.locator('[data-path="src/lib/auth.ts"]').click();
  await expect(ext.getByTestId("repo-map-inspector")).toContainText("src/lib/auth.ts");
});

test("Repo Map：360px 窄屏无横向溢出", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 840 });
  await page.goto("/components/repo-map");

  const cards = page.locator('[data-slot="repo-map"]');
  const count = await cards.count();
  expect(count).toBeGreaterThanOrEqual(3);
  for (let i = 0; i < count; i += 1) {
    expect(
      await cards.nth(i).evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(1);
  }
});

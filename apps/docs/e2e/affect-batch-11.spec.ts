import { AxeBuilder } from "@axe-core/playwright";
import { waitForEntranceAnimations } from "./support/animations";
import { expect, test } from "./support/test";

const BATCH_COMPONENTS = [
  { slug: "model-fit", slot: "model-fit" },
  { slug: "model-pull", slot: "model-pull" },
  { slug: "model-usage", slot: "model-usage" },
  { slug: "project-card", slot: "project-card" },
  { slug: "prompt-library", slot: "prompt-library" },
  { slug: "setup-guide", slot: "setup-guide" },
  { slug: "stat-card", slot: "stat-card" },
  { slug: "stepper-form", slot: "stepper-form" },
  { slug: "token-forecast", slot: "token-forecast" },
  { slug: "tree", slot: "tree" },
  { slug: "plan-usage-meter", slot: "plan-usage-meter" },
] as const;

test.describe("批量复刻 11 组件 · 双主题无障碍与 320px 响应式", () => {
  for (const item of BATCH_COMPONENTS) {
    test(`${item.slug} 在 light/dark 主题下无 axe 违规且桌面/320px 窄屏无横向溢出`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(`/components/${item.slug}`);
      const card = page.locator(`[data-slot="${item.slot}"]`).first();
      await expect(card).toBeVisible();

      for (const theme of ["light", "dark"] as const) {
        await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
        await waitForEntranceAnimations(page);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${item.slug} (${theme}) desktop overflow`).toBeLessThanOrEqual(1);

        const builder =
          item.slug === "tree"
            ? new AxeBuilder({ page }).disableRules(["label-content-name-mismatch"])
            : new AxeBuilder({ page });
        const { violations } = await builder.analyze();
        expect(
          violations.map(({ id, help, nodes }) => `${id}: ${help}; ${nodes.length}`),
          `${item.slug} (${theme}) axe violations`,
        ).toEqual([]);
      }

      await page.setViewportSize({ width: 320, height: 840 });
      const cardOverflow = await card.evaluate((el) => el.scrollWidth - el.clientWidth);
      expect(cardOverflow, `${item.slug} 320px card overflow`).toBeLessThanOrEqual(2);
    });
  }
});

test.describe("批量复刻 11 组件 · 核心交互验证", () => {
  test("ModelFit / ModelPull / ModelUsage 交互状态切换", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/model-fit");
    const fitCard = page.locator('[data-slot="model-fit"]').first();
    await fitCard.getByRole("button", { name: "F16" }).click();
    await expect(fitCard.getByRole("button", { name: "F16" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.goto("/components/model-pull");
    await page.getByRole("button", { name: "已就绪" }).first().click();
    await expect(page.locator('[data-slot="model-pull"]').first()).toContainText("运行模型");

    await page.goto("/components/model-usage");
    const usageCard = page.locator('[data-slot="model-usage"]').first();
    await usageCard.getByRole("button", { name: "费用" }).click();
    await expect(usageCard.getByRole("button", { name: "费用" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("StepperForm / TokenForecast / PlanUsageMeter / Tree 核心交互", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/components/stepper-form");
    const form = page.locator('[data-slot="stepper-form"]').first();
    await form.getByRole("button", { name: "继续" }).click();
    await form.getByRole("button", { name: "继续" }).click();
    await form.getByRole("button", { name: "继续" }).click();
    await form.getByRole("button", { name: "创建工作区" }).click();
    await expect(form).toContainText("已创建");

    await page.goto("/components/token-forecast");
    const forecast = page.locator('[data-slot="token-forecast"]').first();
    await forecast.getByRole("button", { name: "12 个月" }).click();
    await expect(forecast.getByRole("button", { name: "12 个月" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await page.goto("/components/plan-usage-meter");
    const meter = page.locator('[data-slot="plan-usage-meter"]').first();
    await meter.getByRole("button", { name: "上月" }).click();
    await expect(meter).toContainText("已达上限");

    await page.goto("/components/tree");
    const cleanTree = page.locator('[data-slot="tree"][data-surface="clean"]').first();
    await cleanTree.getByRole("treeitem", { name: /memory/ }).click();
    await expect(cleanTree).toContainText("该目录下暂无记忆快照");
  });
});

/**
 * 批次 4（EventCalendar / GanttChart / Kanban 三个全新核心组件）
 * 交互行为与浅/深双主题 Axe 无障碍校验。
 */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

const BATCH4_SLUGS = ["event-calendar", "gantt-chart", "kanban"] as const;

test("EventCalendar：4 组示例、月/周/日/议程切换、日程详情与新建日程交互正常", async ({ page }) => {
  await page.goto("/components/event-calendar");
  await expect(page.getByTestId("specimen-block")).toHaveCount(4);

  const basic = page.locator("#basic");
  await basic.getByRole("button", { name: /天青釉还原窑试烧复盘/ }).click();
  await expect(basic.getByText("南翼三号窑房")).toBeVisible();

  await basic.getByRole("button", { name: "周" }).click();
  await expect(basic.getByRole("button", { name: "周" })).toHaveAttribute("aria-pressed", "true");

  await basic.getByRole("button", { name: "议程" }).click();
  await expect(basic.getByText("藏家预展沙龙")).toBeVisible();

  await basic.getByRole("button", { name: "新建日程" }).click();
  await expect(basic.getByText(/临时工艺加场 #7/)).toBeVisible();
});

test("GanttChart：4 组示例、刻度切换、折叠分组与进度联动正常", async ({ page }) => {
  await page.goto("/components/gantt-chart");
  await expect(page.getByTestId("specimen-block")).toHaveCount(4);

  const basic = page.locator("#basic");
  await basic.getByRole("button", { name: /天青釉还原窑试烧/ }).click();
  await expect(basic.getByText(/1280℃ 保温段气氛曲线/)).toBeVisible();

  await basic.getByRole("button", { name: "按月" }).click();
  await expect(basic.getByRole("button", { name: "按月" })).toHaveAttribute("aria-pressed", "true");

  const progressDemo = page.locator("#interactive-progress");
  await expect(progressDemo.getByText("进度 40%")).toBeVisible();
  await progressDemo.getByRole("button", { name: "进度 +15%" }).click();
  await expect(progressDemo.getByText("进度 55%")).toBeVisible();
});

test("Kanban：6 组示例、键盘跨列流转与路线图投票交互正常", async ({ page }) => {
  await page.goto("/components/kanban");
  await expect(page.getByTestId("specimen-block")).toHaveCount(6);

  const basic = page.locator("#basic");
  const firstCard = basic.getByLabel(/接入身份认证流程/);
  await firstCard.focus();
  await page.keyboard.press("ArrowRight");
  await expect(basic.locator('[data-column-id="in-progress"]')).toContainText("接入身份认证流程");

  const roadmap = page.locator("#roadmap");
  const voteBtn = roadmap.getByRole("button", { name: /为「可视化主题 Token 编辑器」投票/ });
  await expect(voteBtn).toContainText("42");
  await voteBtn.click();
  await expect(voteBtn).toContainText("43");
});

for (const slug of BATCH4_SLUGS) {
  for (const theme of ["light", "dark"] as const) {
    test(`${slug} 的详情页在${theme === "light" ? "浅色" : "深色"}主题下没有 axe 违规`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(`/components/${slug}`);

      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map(
          ({ id, help, nodes }) =>
            `${id}: ${help}; ${nodes.map((node) => `${node.target.join(" ")} (${node.failureSummary ?? ""})`).join(" | ")}`,
        ),
      ).toEqual([]);
    });
  }
}

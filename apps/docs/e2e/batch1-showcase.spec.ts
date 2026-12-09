/**
 * 批次 1（Checkbox / Collapsible / ContextMenu / Field / ColorPicker）
 * 扩充示例的交互行为与浅/深双主题 Axe 无障碍校验。
 */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

const BATCH1_SLUGS = ["checkbox", "collapsible", "context-menu", "field", "color-picker"] as const;

test("Checkbox：5 组示例、不定态全选清单与条款校验交互正常", async ({ page }) => {
  await page.goto("/components/checkbox");
  await expect(page.getByTestId("specimen-block")).toHaveCount(5);

  const ind = page.locator("#indeterminate");
  const parent = ind.getByRole("checkbox", { name: /发布前无障碍巡检/ });
  await expect(parent).toHaveAttribute("aria-checked", "mixed");
  await parent.click();
  await expect(parent).toHaveAttribute("aria-checked", "true");

  const val = page.locator("#validation");
  await val.getByRole("button", { name: "提交申请" }).click();
  await expect(val.getByText("请先勾选同意驻留安全须知后再提交")).toBeVisible();
});

test("Collapsible：5 组示例、筛选区段与外部受控开关交互正常", async ({ page }) => {
  await page.goto("/components/collapsible");
  await expect(page.getByTestId("specimen-block")).toHaveCount(5);

  const controlled = page.locator("#controlled");
  await controlled.getByRole("button", { name: "外部按钮：展开面板" }).click();
  await expect(controlled.getByText("open=true")).toBeVisible();
  await expect(controlled.getByText(/天然稻草灰/)).toBeVisible();
});

test("ContextMenu：4 组示例、右键视图勾选切换与作品卡片菜单交互正常", async ({ page }) => {
  await page.goto("/components/context-menu");
  await expect(page.getByTestId("specimen-block")).toHaveCount(4);

  const canvas = page.locator("#canvas-view");
  await canvas.getByText("右键画布切换视图选项").click({ button: "right" });
  await page.getByRole("menuitem", { name: /显示边距标尺/ }).click();
  await expect(canvas.getByText("标尺：开")).toBeVisible();

  const artwork = page.locator("#artwork-card");
  await artwork.getByText("coast-archive.jpg").click({ button: "right" });
  await page.getByRole("menuitem", { name: /应用青釉滤镜/ }).click();
  await expect(artwork.getByText("已应用青釉胶片预设")).toBeVisible();
});

test("Field：5 组示例、外部错误态与多控件投稿表单校验正常", async ({ page }) => {
  await page.goto("/components/field");
  await expect(page.getByTestId("specimen-block")).toHaveCount(5);

  await expect(page.locator("#states").getByText("该短链已被其他驻留项目占用")).toBeVisible();

  const composed = page.locator("#composed");
  await composed.getByRole("button", { name: "提交作品" }).click();
  await expect(composed.getByText("作品标题至少 2 个字")).toBeVisible();
  await composed.getByRole("textbox", { name: /作品标题/ }).fill("青灰茶则");
  await composed.getByRole("button", { name: "提交作品" }).click();
  await expect(composed.getByText("已收到投稿：《青灰茶则》")).toBeVisible();
});

test("ColorPicker：5 组示例与 Popover 取色弹层交互正常", async ({ page }) => {
  await page.goto("/components/color-picker");
  await expect(page.getByTestId("specimen-block")).toHaveCount(5);

  const pop = page.locator("#popover-trigger");
  await pop.getByRole("button", { name: /#6547d4/i }).click();
  await expect(page.getByRole("dialog", { name: "选择品牌强调色" })).toBeVisible();
});

for (const slug of BATCH1_SLUGS) {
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

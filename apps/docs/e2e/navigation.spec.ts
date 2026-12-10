/**
 * 导航、布局与 P1 复杂原语（批次 N1）真实浏览器行为与双主题 axe 验证。
 */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

const NAV_SLUGS = [
  "tabs",
  "accordion",
  "slider",
  "number-input",
  "tree",
  "sortable",
  "resizable-panels",
  "breadcrumb",
  "pagination",
  "kbd",
  "item",
  "frame",
  "button-group",
] as const;

test("Tree 支持键盘方向键展开折叠与节点选择（ADR-001 UI SDK 保护用例）", async ({ page }) => {
  await page.goto("/components/tree");
  const block = page.getByTestId("specimen-block").first();
  const root = block.getByRole("treeitem", { name: /packages/ });
  await root.focus();
  await page.keyboard.press("ArrowRight");
  const uiBranch = block.getByRole("treeitem", { name: /^ui$/ });
  await expect(uiBranch).toBeVisible();
  await uiBranch.focus();
  await page.keyboard.press("ArrowRight");
  const item = block.getByRole("treeitem", { name: /button\.tsx/ });
  await item.click();
  await expect(block.getByText("已选节点：packages/ui/button.tsx")).toBeVisible();
});

test("Sortable 支持纯键盘 Space + ArrowDown + Space 重排（ADR-001 UI SDK 保护用例）", async ({
  page,
}) => {
  await page.goto("/components/sortable");
  const block = page.getByTestId("specimen-block").first();
  const firstOption = block.getByRole("listitem").first();
  await firstOption.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Space");
  await expect(block.getByText("当前顺序：unit → lint → registry → e2e")).toBeVisible();
});

test("ResizablePanels 分隔手柄支持键盘方向键调整占比", async ({ page }) => {
  await page.goto("/components/resizable-panels");
  const block = page.getByTestId("specimen-block").first();
  const handle = block.getByRole("separator", { name: "调整面板比例" });
  const before = await handle.getAttribute("aria-valuenow");
  await handle.focus();
  await page.keyboard.press("ArrowRight");
  await expect(handle).not.toHaveAttribute("aria-valuenow", before ?? "");
});

test("Accordion 详情页包含 9 组示例，受控全展与分步向导交互正常", async ({ page }) => {
  await page.goto("/components/accordion");
  await expect(page.getByTestId("specimen-block")).toHaveCount(9);

  const controlled = page.locator("#controlled");
  await controlled.getByRole("button", { name: "全部展开" }).click();
  await expect(controlled.getByText("已展开 3 / 3 项")).toBeVisible();
  await controlled.getByRole("button", { name: "全部收起" }).click();
  await expect(controlled.getByText("已展开 0 / 3 项")).toBeVisible();

  const setup = page.locator("#setup-steps");
  await setup.getByRole("button", { name: "保存并继续" }).click();
  await expect(setup.getByRole("button", { name: "确认策略" })).toBeVisible();
});

for (const slug of NAV_SLUGS) {
  for (const theme of ["light", "dark"] as const) {
    test(`${slug} 的详情页在${theme === "light" ? "浅色" : "深色"}主题下没有 axe 违规`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(`/components/${slug}`);

      // tree 豁免 label-content-name-mismatch:axe-core 上游已确认误报
      // (issue #5505,treeitem 嵌套 group 的子树文本被计入可见标签,APG 官方结构同样触发),
      // 修复已合并但尚未发布(4.14.1 不含),待 axe-core 发布含修复版本后移除豁免
      const axe =
        slug === "tree"
          ? new AxeBuilder({ page }).disableRules(["label-content-name-mismatch"])
          : new AxeBuilder({ page });
      const { violations } = await axe.analyze();
      expect(violations.map(({ id, help }) => `${id}: ${help}`)).toEqual([]);
    });
  }
}

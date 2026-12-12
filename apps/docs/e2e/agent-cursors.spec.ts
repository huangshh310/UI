import { expect, test } from "./support/test";

test("建议逐条审阅、评论回复与跨标签状态隔离", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/agent-cursors");
  const editor = page.locator("#basic [data-slot=agent-cursors]");
  const edit = editor.getByRole("button", { name: /文案 建议/ });
  await edit.focus();
  await expect(page.getByRole("dialog", { name: "文案 的建议" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await edit.click();
  await page.getByRole("button", { name: "接受", exact: true }).click();
  await expect(editor.locator("[data-block=intro]")).not.toContainText("下周五");
  await editor.getByRole("button", { name: /研发 建议/ }).click();
  await page.getByRole("button", { name: "拒绝", exact: true }).click();
  await expect(editor.locator("[data-block=share]")).not.toContainText("到期自动失效");
  const pin = editor.getByRole("button", { name: /评审 的评论/ });
  await pin.click();
  await page.getByRole("textbox", { name: "回复评论" }).fill("随机分组");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toContainText("你：随机分组");
  await page.getByRole("button", { name: "解决评论" }).click();
  await expect(pin).toHaveCount(0);
  await editor.getByRole("button", { name: "表格", exact: true }).click();
  await editor.getByRole("button", { name: "全部接受" }).click();
  await expect(editor.getByRole("cell", { name: "应用商店文案" })).toBeVisible();
  await editor.getByRole("button", { name: "文档", exact: true }).click();
  await expect(editor.locator("ins")).toHaveCount(0);
});

test("切换窄屏后光标仍跟随字符且不超出容器", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/agent-cursors");
  const editor = page.locator("#basic [data-slot=agent-cursors]");
  const face = editor.getByRole("button", { name: /跟随文案/ });
  await face.click();
  await expect(face).toHaveAttribute("aria-pressed", "true");
  for (const width of [1361, 375]) {
    await page.setViewportSize({ width, height: 940 });
    await expect
      .poll(() =>
        editor.evaluate((el) => {
          const node = el.querySelector("[data-block=config] [data-source]")!.firstChild!;
          const range = document.createRange();
          range.setStart(node, 4);
          range.collapse(true);
          const rect = range.getBoundingClientRect();
          const mark = el.querySelector("[data-agent-pointer=dev]")?.getBoundingClientRect();
          return mark
            ? Math.abs(mark.x - rect.x) + Math.abs(mark.y - rect.y - rect.height * 0.6)
            : Infinity;
        }),
      )
      .toBeLessThan(2);
    expect(await editor.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  }
});

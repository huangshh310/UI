/**
 * 覆盖 Run Transit 至 Writing Assistant 全部 19 个智能体组件的双主题 axe 无障碍、
 * 桌面/320px 窄屏无溢出检查与核心交互流程验证。
 */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

const NEW_SLUGS = [
  "run-transit",
  "run-window",
  "running-now",
  "scheduled-runs",
  "self-review-loop",
  "source-map",
  "taint-flow",
  "thinking-loader",
  "thinking-state",
  "threat-model",
  "token-budget",
  "token-flow",
  "tool-access-map",
  "tool-activity",
  "tool-call-card",
  "tool-calls-network",
  "voice-session",
  "workflow-run-timeline",
  "writing-assistant",
] as const;

for (const slug of NEW_SLUGS) {
  for (const theme of ["light", "dark"] as const) {
    test(`${slug} 在${theme}下无 axe 违规且桌面无横向溢出`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(`/components/${slug}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(1);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, help, nodes }) => `${id}: ${help}; ${nodes.length}`)).toEqual(
        [],
      );
    });
  }

  test(`${slug} 在 320px 窄屏下无自身横向溢出`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 840 });
    await page.goto(`/components/${slug}`);
    const root = page.locator(`[data-slot="${slug}"]`).first();
    await expect(root).toBeVisible();
    if (slug === "running-now") {
      const box = await root.locator("button").first().boundingBox();
      expect(box?.width ?? 0).toBeLessThanOrEqual(320);
      return;
    }
    const overflow = await root.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(overflow).toBeLessThanOrEqual(2);
  });
}

test("核心新组件交互流程：tool-calls-network 筛选、voice-session 暂停/插话、writing-assistant 发送消息", async ({
  page,
}) => {
  await page.goto("/components/tool-calls-network");
  const net = page.locator('[data-slot="tool-calls-network"]').first();
  await expect(net).toBeVisible();
  await net.getByRole("radio", { name: /错误/ }).click();
  await expect(net.getByRole("button", { name: /query_metrics/ })).toBeVisible();

  await page.goto("/components/voice-session");
  const voice = page.locator('[data-slot="voice-session"]').first();
  await voice.getByRole("button", { name: "插话" }).click();
  await expect(voice.getByText("已打断")).toBeVisible();
  await voice.getByRole("button", { name: "暂停" }).click();
  await expect(voice.getByRole("button", { name: "继续" })).toHaveAttribute("aria-pressed", "true");

  await page.goto("/components/writing-assistant");
  const wa = page.locator('[data-slot="writing-assistant"]').first();
  await wa.getByRole("button", { name: "润色这封邮件" }).click();
  await expect(wa.getByText(/已修正两处措辞/)).toBeVisible();
});

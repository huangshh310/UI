/**
 * AI 与智能体组件详情页的双主题无障碍与横向溢出检查。
 */
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "./support/test";

const SLUGS = [
  "agent-activity-log",
  "agent-board",
  "agent-branches",
  "agent-checkpoints",
  "agent-consensus",
  "agent-crew",
  "agent-cursors",
  "agent-finder",
  "agent-findings",
  "agent-flame-graph",
  "agent-fleet",
  "agent-graph",
  "agent-handoff",
  "agent-inbox",
  "agent-issue-stack",
  "agent-lanes",
  "agent-ledger",
  "agent-loop",
  "agent-mailroom",
  "agent-metro-map",
  "agent-org-chart",
  "agent-overlap-map",
  "agent-plan",
  "agent-queue",
  "agent-recap",
  "agent-roadmap",
  "agent-sequence",
  "agent-state-machine",
  "agent-steering",
  "agent-time-split",
  "agent-timing",
  "agent-tree",
  "agent-workbench",
  "approval-card",
  "approval-gates",
  "autonomy-dial",
  "away-summary",
  "belief-trail",
  "blocked-on-you",
  "case-model",
  "chat-composer",
  "cited-answer",
  "collaboration-stream",
  "change-summary",
  "comment-thread",
  "comments-panel",
  "commit-trail",
  "conflict-radar",
  "context-compaction",
  "context-map",
  "context-window",
  "cost-waterfall",
  "critical-path",
  "decision-card",
  "decision-inbox",
  "decision-loop",
  "decision-pipeline",
  "decision-table",
  "decision-tree",
  "deep-research-progress",
  "delegate-board",
  "diff-timeline",
  "email-draft",
  "extraction-review",
  "fallback-chain",
  "fan-out-grid",
  "feedback-memory",
  "flow-builder",
  "notification-stack",
  "progress-tracker",
  "reaction-bar",
  "rerank-list",
  "response-stream",
  "review-center",
  "rewind-branches",
  "root-cause-tree",
  "run-controls",
  "tips-panel",
  "trace-waterfall",
] as const;

test("agent-handoff 两次交接在代理和明细之间分别显示，窄屏按交接顺序排列", async ({ page }) => {
  await page.setViewportSize({ width: 1361, height: 1100 });
  await page.goto("/components/agent-handoff");
  const panel = page.locator('[data-slot="agent-handoff"]').first();
  const cards = panel.locator('[data-slot="agent-handoff-agent"], [data-slot="agent-handoff-leg"]');
  const rects = () =>
    cards.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
  const [first, firstRecord, second, secondRecord, third] = await rects();
  expect(first.right).toBeLessThan(second.left);
  expect(second.right).toBeLessThan(third.left);
  const tracks = panel.locator('[data-slot="agent-handoff-connectors"]:visible');
  await expect(tracks).toHaveCount(2);
  const [left, right] = await tracks.evaluateAll((els) =>
    els.map((el) => el.getBoundingClientRect().toJSON()),
  );
  expect(left.right).toBeLessThanOrEqual(right.left);
  for (const [line, record] of [
    [left, firstRecord],
    [right, secondRecord],
  ]) {
    expect(line.top).toBeGreaterThanOrEqual(second.bottom - 1);
    expect(line.bottom).toBeLessThanOrEqual(record.top + 1);
  }
  await page.setViewportSize({ width: 375, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  const ordered = await rects();
  for (const [index, card] of ordered.entries()) {
    if (index) expect(card.top).toBeGreaterThan(ordered[index - 1].bottom);
  }
  expect(
    await cards.evaluateAll((els) =>
      els.map((el) => el.getAttribute("data-agent") ?? el.getAttribute("data-leg")),
    ),
  ).toEqual(["researcher", "researcher-writer", "writer", "writer-reviewer", "reviewer"]);
  expect(
    await panel.evaluate(
      (el) =>
        el
          .getAnimations({ subtree: true })
          .filter((a) => a.effect?.getTiming().iterations === Infinity).length,
    ),
  ).toBe(0);
});

test("comment-thread 展开明细时输入框保持原位，重新打开后保留草稿", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/comment-thread");
  const thread = page.locator('[data-slot="comment-thread"]').first();
  const input = thread.getByRole("textbox", { name: "回复内容" });
  await input.fill("再看一下页脚");
  const top = await input.evaluate((el) => el.getBoundingClientRect().top);
  await thread.getByRole("button", { name: "编辑已完成" }).click();
  await expect(thread.getByRole("listitem").last()).toBeInViewport();
  expect(await input.evaluate((el) => el.getBoundingClientRect().top)).toBeCloseTo(top, 0);
  await thread.getByRole("button", { name: "关闭评论" }).click();
  await expect(thread).toBeHidden();
  await page.getByRole("button", { name: "重新打开评论" }).click();
  await expect(input).toHaveValue("再看一下页脚");
  await expect(thread.getByRole("button", { name: "编辑已完成" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});

test("context-window 移除文件后压缩对话，新会话恢复原始内容", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 850 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/context-window");
  const panel = page.locator('[data-slot="context-window"]').first();
  const files = panel.getByRole("button", { name: /Files/ });
  await files.click();
  await panel.getByRole("button", { name: "Remove billing.ts" }).click();
  await expect(files).toContainText("24.8K");
  await panel.getByRole("button", { name: "Compact Conversation" }).click();
  await expect(panel.getByText("30.4K", { exact: true }).first()).toBeVisible();
  await panel.getByRole("button", { name: "New chat" }).click();
  await expect(files).toContainText("46.1K");
  await expect(panel.getByText("108.6K", { exact: true })).toBeVisible();
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});

test("cost-waterfall 切换计量、定位最高费用并用键盘浏览子树", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/cost-waterfall");
  const panel = page.locator('[data-slot="cost-waterfall"]').first();
  const tokens = panel.getByRole("button", { name: "Tokens", exact: true });
  await tokens.click();
  await expect(tokens).toHaveAttribute("aria-pressed", "true");
  await panel.getByRole("button", { name: /Write the report/ }).click();
  const writer = panel.getByRole("treeitem", { name: /Write the report/ });
  await expect(writer).toBeFocused();
  await expect(panel.getByText(/Explain the price difference/)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel.getByText(/Explain the price difference/)).toBeHidden();
  const researcher = panel.getByRole("treeitem", { name: /Researcher/ });
  await researcher.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(researcher).toHaveAttribute("aria-expanded", "false");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(panel.getByRole("treeitem", { name: /web_search/ }).first()).toBeFocused();
  await page.setViewportSize({ width: 375, height: 850 });
  await panel.getByRole("treeitem", { name: /check_links/ }).click();
  await expect(panel.getByText(/One source timed out/)).toBeVisible();
  await panel.getByRole("button", { name: "Cost", exact: true }).click();
  await expect(panel.getByText(/One source timed out/)).toBeVisible();
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});

test("context-compaction 窄屏手动压缩后可回看替换记录并保留工具", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/components/context-compaction");
  const panel = page.locator('[data-slot="context-compaction"]').first();
  const compact = panel.getByRole("button", { name: "Compact now" });
  await compact.click();
  await expect(compact).toBeDisabled();
  const summary = panel.getByRole("option", { name: /Summary/ });
  await summary.click();
  await expect(page.getByRole("tooltip")).toContainText("off by a cent");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toBeHidden();
  await panel.getByRole("option", { name: /14 tools/ }).click();
  await expect(page.getByRole("tooltip")).toContainText("Terminal");
  expect(await panel.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
});

test("conflict-radar 冲突选择、Kept 徽章与 Merge 启用", async ({ page }) => {
  await page.goto("/components/conflict-radar");
  const radar = page.locator('[data-slot="conflict-radar"]').first();
  await expect(radar).toBeVisible();

  await expect(radar.getByRole("button", { name: "2 conflicts to settle" })).toBeVisible({
    timeout: 15000,
  });
  await radar.getByRole("button", { name: /Conflict:\s*src\/checkout\/payment.ts/ }).click();
  const ways = radar.getByRole("radiogroup", { name: "Ways to settle src/checkout/payment.ts" });
  await ways.getByText("Confirms the intent once with an idempotency key").click();
  await expect(radar.locator("label").filter({ hasText: "Kept" })).toBeVisible();

  await radar.getByRole("button", { name: /Conflict:\s*tests\/checkout.spec.ts/ }).click();
  await radar
    .getByRole("radiogroup", { name: "Ways to settle tests/checkout.spec.ts" })
    .getByText("Adds a case where the first two charges fail")
    .click();

  const merge = radar.getByRole("button", { name: "Merge 3 branches" });
  await expect(merge).toBeEnabled({ timeout: 20000 });
  await merge.click();
  await expect(radar.getByRole("button", { name: "Merged" })).toBeDisabled();
});

test("commit-trail 展开提交、复制哈希、合并子提交与切换分支", async ({ page }) => {
  await page.goto("/components/commit-trail");
  const trail = page.locator('[data-slot="commit-trail"]').first();
  await expect(trail).toBeVisible();

  const first = trail.getByRole("button", { name: /Add idempotency keys/ });
  await first.click();
  await expect(first).toHaveAttribute("aria-expanded", "true");
  await expect(trail.getByText("Ines Okoro", { exact: true })).toBeVisible();
  await expect(trail.getByText("0a1b2c3", { exact: true })).toBeVisible();
  await expect(trail.getByText("4 files", { exact: true })).toBeVisible();

  await trail.getByRole("button", { name: "复制提交哈希" }).click();
  await expect(trail.getByRole("button", { name: "已复制哈希" })).toBeVisible();

  const merge = trail.getByRole("button", { name: /Merge invoice-pdf into main/ });
  await expect(merge).toHaveAttribute("aria-expanded", "true");
  await expect(trail.getByText("Embed fonts in invoice exports", { exact: true })).toBeVisible();
  await merge.click();
  await expect(merge).toHaveAttribute("aria-expanded", "false");
  await merge.click();
  await expect(merge).toHaveAttribute("aria-expanded", "true");

  await trail.getByRole("button", { name: "切换分支：main" }).click();
  await page.getByRole("menuitemradio", { name: "invoice-pdf" }).click();
  await expect(trail.getByText("3 commits", { exact: true })).toBeVisible();
  await expect(trail.getByRole("listitem")).toHaveCount(3);

  const embedRow = trail.getByRole("button", { name: /Embed fonts in invoice exports/ });
  await embedRow.click();
  await expect(
    embedRow.locator("xpath=..").getByText("Tomás Reyes", { exact: true }),
  ).toBeVisible();
  await expect(trail.getByText("Subset the variable font", { exact: false })).toBeVisible();
});

test("comments-panel 筛选、排序、运行编辑与解决", async ({ page }) => {
  await page.goto("/components/comments-panel");
  const panel = page.locator('[data-slot="comments-panel"]').first();
  await expect(panel).toBeVisible();

  await panel.getByRole("tab", { name: "提问" }).click();
  await expect(panel.getByRole("listitem")).toHaveCount(2);
  await panel.getByRole("tab", { name: /编辑，2 个/ }).click();
  await expect(panel.getByRole("button", { name: "运行编辑" })).toHaveCount(2);
  await panel.getByRole("tab", { name: "全部" }).click();

  await panel.getByRole("button", { name: "排序评论" }).click();
  await page.getByRole("menuitemradio", { name: "最早优先" }).click();
  await expect(panel.getByRole("listitem").first()).toContainText("苏芮");

  const firstEdit = panel.locator('[data-comment-id="edit-1"]');
  await firstEdit.hover();
  await firstEdit.getByRole("button", { name: "解决评论" }).click();
  await expect(firstEdit).toHaveAttribute("data-resolved", "true");
  await expect(panel.getByRole("tab", { name: /编辑，1 个/ })).toBeVisible();

  await panel.getByRole("button", { name: "运行编辑" }).click();
  await expect(panel.getByRole("button", { name: "运行中…" })).toBeVisible();
  await expect(panel.getByRole("button", { name: "运行编辑" })).toHaveCount(0, {
    timeout: 5000,
  });
  const appliedEdit = panel.locator('[data-comment-id="edit-2"]');
  await expect(appliedEdit.getByText("编辑已应用", { exact: true })).toBeVisible();
  await appliedEdit.getByRole("button", { name: "撤销" }).click();
  await expect(panel.getByRole("button", { name: "运行编辑" })).toHaveCount(1);
  await expect(panel.getByRole("tab", { name: /编辑，1 个/ })).toBeVisible();

  await panel.getByRole("textbox", { name: "添加评论" }).fill("新增一条评论");
  await panel.getByRole("textbox", { name: "添加评论" }).press("Enter");
  await expect(panel.getByText("新增一条评论")).toBeVisible();
});

for (const slug of SLUGS) {
  for (const theme of ["light", "dark"] as const) {
    test(`${slug} 在${theme}下无 axe 违规且无横向溢出`, async ({ page }) => {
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
}

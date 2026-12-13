import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentQueue, type QueueJob, type QueueWorker } from "../../index.js";

afterEach(cleanup);

const t0 = 1_700_000_000_000;

const workers: QueueWorker[] = [
  { id: "w1", name: "Sonnet 5.5" },
  { id: "w2", name: "GPT-6 Sol" },
];

const jobs: QueueJob[] = [
  {
    id: "j1",
    name: "汇总工单 #4821",
    kind: "llm",
    status: "running",
    worker: "w1",
    enqueuedAt: t0 - 6000,
    startedAt: t0 - 2000,
    progress: 0.45,
    attempt: 1,
    maxAttempts: 3,
    detail: "claude-sonnet",
  },
  {
    id: "j2",
    name: "向量化 240 篇文档",
    kind: "tool",
    status: "queued",
    enqueuedAt: t0 - 5000,
    detail: "pgvector",
  },
  {
    id: "j3",
    name: "起草高优客户回复",
    kind: "llm",
    status: "queued",
    priority: "high",
    enqueuedAt: t0 - 2000,
  },
  {
    id: "j4",
    name: "历史归档完成",
    kind: "agent",
    status: "done",
    enqueuedAt: t0 - 20000,
    startedAt: t0 - 18000,
    endedAt: t0 - 12000,
  },
];

describe("AgentQueue", () => {
  it("高优先级任务排在队首，支持暂停、并发调节与固定任务详情（含移至队首与取消）", async () => {
    const user = userEvent.setup();
    const onPausedChange = vi.fn<(p: boolean) => void>();
    const onConcurrencyChange = vi.fn<(n: number) => void>();
    const onPromote = vi.fn<(j: QueueJob) => void>();
    const onCancel = vi.fn<(j: QueueJob) => void>();

    render(
      <AgentQueue
        title="任务队列"
        name="agent-jobs"
        jobs={jobs}
        workers={workers}
        now={t0}
        totals={{ done: 137, failed: 3 }}
        backpressure={2}
        paused={false}
        onPausedChange={onPausedChange}
        onConcurrencyChange={onConcurrencyChange}
        onPromote={onPromote}
        onCancel={onCancel}
      />,
    );

    expect(screen.getByText("137")).toBeTruthy();
    expect(screen.getByText("3")).toBeTruthy();

    // 暂停切换与并发步进器
    const pauseBtn = screen.getByRole("button", { name: /暂停队列/ });
    expect(pauseBtn.getAttribute("aria-pressed")).toBe("false");
    await user.click(pauseBtn);
    expect(onPausedChange).toHaveBeenCalledWith(true);

    await user.click(screen.getByRole("button", { name: "增加一个工作槽" }));
    expect(onConcurrencyChange).toHaveBeenCalledWith(3);

    // 高优任务位于排队区首位，运行中首个任务为唯一 Tab 焦点入口
    const jobButtons = screen
      .getAllByRole("button")
      .filter((b) => b.hasAttribute("data-queue-job"));
    const runningBtn = jobButtons.find((b) => b.getAttribute("data-queue-job") === "j1")!;
    const highBtn = jobButtons[0]!;
    const normalBtn = jobButtons.find((b) => b.getAttribute("data-queue-job") === "j2")!;
    expect(runningBtn.getAttribute("tabindex")).toBe("0");
    expect(highBtn.getAttribute("tabindex")).toBe("-1");
    expect(highBtn.textContent).toContain("起草高优客户回复");

    // 方向键从运行任务漫游到排队第二项并按 Enter 打开详情卡
    runningBtn.focus();
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("向量化 240 篇文档")).toBeTruthy();

    await user.click(within(dialog).getByRole("button", { name: /移至队首/ }));
    expect(onPromote).toHaveBeenCalledWith(expect.objectContaining({ id: "j2" }));
    await user.click(within(dialog).getByRole("button", { name: /取消任务/ }));
    expect(onCancel).toHaveBeenCalledWith(expect.objectContaining({ id: "j2" }));

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(normalBtn);
  });

  it("限流窗口激活时展示限流倒计时、任务暂停状态与深度图表摘要", () => {
    render(
      <AgentQueue
        jobs={jobs}
        workers={workers}
        now={t0}
        rateLimits={[{ from: t0 - 2000, until: t0 + 6000, label: "触发限流" }]}
      />,
    );
    expect(screen.getByText(/触发限流 · 6s/)).toBeTruthy();
    expect(screen.getAllByText("已暂停").length).toBeGreaterThanOrEqual(1);
    expect(screen.getByRole("img", { name: /队列深度/ })).toBeTruthy();
  });
});

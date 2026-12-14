/**
 * FanoutGrid 的行为规约：从公开入口验证渲染、筛选、重试、键盘详情与播报。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { FanoutGrid, type FanoutTask } from "../../index.js";

afterEach(cleanup);

const TASKS: FanoutTask[] = [
  {
    id: "t1",
    label: "northwind.io",
    status: "done",
    worker: "Researcher 1",
    start: 0,
    end: 1000,
    cost: 0.002,
    result: "Series B · 214 people · CTO found",
  },
  {
    id: "t2",
    label: "maplewind.ai",
    status: "done",
    worker: "Researcher 2",
    start: 1000,
    end: 3000,
    cost: 0.02,
  },
  {
    id: "t3",
    label: "cedarstack.io",
    status: "running",
    worker: "Researcher 3",
    start: 3000,
    cost: 0.004,
  },
  {
    id: "t4",
    label: "quartzworks.com",
    status: "retrying",
    worker: "Researcher 4",
    start: 4000,
    cost: 0.001,
    attempts: 2,
    error: "Rate limited by the enrichment API (429)",
  },
  {
    id: "t5",
    label: "atlasworks.co",
    status: "failed",
    worker: "Researcher 5",
    start: 1000,
    end: 2500,
    cost: 0.003,
    attempts: 3,
    error: "Timed out after 30s",
  },
  { id: "t6", label: "summitware.co", status: "queued" },
];

const cellsOf = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>('[data-slot="fan-out-grid-cell"]'));
const cellAt = (container: HTMLElement, index: number) => cellsOf(container)[index]!;
const progressText = (container: HTMLElement) =>
  container
    .querySelector('[data-slot="fan-out-grid-progress"]')
    ?.textContent?.replace(/\s+/g, " ")
    .trim();
const makeTasks = (done: number, failed = 0): FanoutTask[] =>
  Array.from({ length: 20 }, (_, i) => ({
    id: `lead-${i}`,
    label: `lead-${i}.io`,
    status: i < done ? "done" : i < done + failed ? "failed" : "queued",
    start: i < done ? 0 : undefined,
    end: i < done ? 1000 : undefined,
    cost: i < done ? 0.15 : undefined,
  }));

describe("FanoutGrid", () => {
  it("渲染任务网格、汇总统计、状态计数与初始播报", () => {
    const { container } = render(<FanoutGrid tasks={TASKS} job="Enrich 6 leads" now={5000} />);

    expect(screen.getByText("Fan-out")).toBeTruthy();
    expect(screen.getByText("Enrich 6 leads")).toBeTruthy();
    expect(progressText(container)).toBe("2 / 6");
    expect(screen.getByText("$0.03")).toBeTruthy();
    expect(screen.getByText("~4.5s left")).toBeTruthy();
    expect(
      screen.getByRole("group", { name: "6 tasks – arrow keys move, Enter keeps the details" }),
    ).toBeTruthy();
    expect(cellsOf(container).map((el) => el.dataset.status)).toEqual([
      "done",
      "done",
      "running",
      "retrying",
      "failed",
      "queued",
    ]);
    const legend = screen.getByRole("group", { name: "Show only" });
    for (const name of ["2 done", "1 running", "1 retrying", "1 failed"]) {
      expect(within(legend).getByRole("button", { name })).toBeTruthy();
    }
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("2 of 6 done, 1 failed.");
  });

  it("悬停显示不同状态的详情，离开后关闭且不触发选中回调", async () => {
    const user = userEvent.setup();
    const picks: Array<FanoutTask | null> = [];
    const { container } = render(
      <FanoutGrid tasks={TASKS} now={5000} onSelect={(task) => picks.push(task)} />,
    );
    const grid = screen.getByRole("group", { name: /^6 tasks/ });

    await user.hover(cellAt(container, 2));
    const runningTip = screen.getByRole("tooltip");
    expect(grid.getAttribute("aria-describedby")).toBe(runningTip.id);
    expect(runningTip.textContent).toContain("cedarstack.io");
    expect(runningTip.textContent).toContain("Running");
    expect(runningTip.textContent).toContain("Researcher 3 · 2.0s · $0.004");

    await user.hover(cellAt(container, 3));
    expect(screen.getByRole("tooltip").textContent).toContain(
      "Researcher 4 · 1.0s · $0.001 · 2 attempts",
    );
    expect(screen.getByRole("tooltip").textContent).toContain(
      "Rate limited by the enrichment API (429)",
    );

    await user.hover(cellAt(container, 4));
    expect(screen.getByRole("tooltip").textContent).toContain("Failed");
    expect(screen.getByRole("tooltip").textContent).toContain(
      "Researcher 5 · 1.5s · $0.003 · 3 attempts",
    );
    expect(screen.getByRole("tooltip").textContent).toContain("Timed out after 30s");

    await user.hover(cellAt(container, 0));
    expect(screen.getByRole("tooltip").textContent).toContain("Series B · 214 people · CTO found");

    await user.hover(cellAt(container, 5));
    expect(screen.getByRole("tooltip").textContent).toContain("Waiting for a worker");

    await user.unhover(cellAt(container, 5));
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(grid.getAttribute("aria-describedby")).toBeNull();
    expect(picks).toEqual([]);
  });

  it("点击固定或释放详情，Esc 关闭并回传 null", async () => {
    const user = userEvent.setup();
    const picks: Array<FanoutTask | null> = [];
    const { container } = render(
      <FanoutGrid tasks={TASKS} now={5000} onSelect={(task) => picks.push(task)} />,
    );

    await user.click(cellAt(container, 2));
    expect(screen.getByRole("tooltip").textContent).toContain("cedarstack.io");
    expect(cellAt(container, 2).hasAttribute("data-pinned")).toBe(true);
    expect(picks).toEqual([TASKS[2]]);
    await user.unhover(cellAt(container, 2));
    expect(screen.getByRole("tooltip")).toBeTruthy();

    await user.click(cellAt(container, 4));
    expect(screen.getByRole("tooltip").textContent).toContain("atlasworks.co");
    expect(picks).toEqual([TASKS[2], TASKS[4]]);

    await user.click(cellAt(container, 4));
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(picks).toEqual([TASKS[2], TASKS[4], null]);

    await user.click(cellAt(container, 2));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(picks.at(-1)).toBeNull();
  });

  it("键盘单次 Tab 进入网格，方向键、Home/End 移动并用 Enter/空格固定详情", async () => {
    const user = userEvent.setup();
    const many: FanoutTask[] = Array.from({ length: 60 }, (_, i) => ({
      id: `m${i}`,
      label: `task-${i}.io`,
      status: "queued",
    }));
    const picks: Array<FanoutTask | null> = [];
    const { container } = render(<FanoutGrid tasks={many} onSelect={(task) => picks.push(task)} />);

    await user.tab();
    const grid = screen.getByRole("group", { name: /^60 tasks/ });
    expect(document.activeElement).toBe(grid);
    expect(screen.queryByRole("tooltip")).toBeNull();

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tooltip").textContent).toContain("task-0.io");
    expect(picks).toEqual([]);
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("tooltip").textContent).toContain("task-45.io");
    await user.keyboard("{End}");
    expect(screen.getByRole("tooltip").textContent).toContain("task-59.io");
    await user.keyboard("{Home}{ArrowLeft}{ArrowUp}");
    expect(screen.getByRole("tooltip").textContent).toContain("task-0.io");

    await user.keyboard("{Enter}");
    expect(picks).toEqual([many[0]]);
    expect(cellAt(container, 0).hasAttribute("data-pinned")).toBe(true);
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tooltip").textContent).toContain("task-1.io");
    expect(cellAt(container, 0).hasAttribute("data-pinned")).toBe(false);
    expect(cellAt(container, 1).hasAttribute("data-pinned")).toBe(false);
    expect(picks).toEqual([many[0], null]);

    await user.keyboard(" ");
    expect(picks).toEqual([many[0], null, many[1]]);
    expect(cellAt(container, 1).hasAttribute("data-pinned")).toBe(true);
    await user.keyboard("{Enter}");
    expect(picks).toEqual([many[0], null, many[1], null]);
    expect(cellAt(container, 1).hasAttribute("data-pinned")).toBe(false);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();

    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "0 done" }));
  });

  it("状态计数按钮筛选单状态并切换、取消筛选", async () => {
    const user = userEvent.setup();
    const { container } = render(<FanoutGrid tasks={TASKS} now={5000} />);
    const running = screen.getByRole("button", { name: "1 running" });
    const done = screen.getByRole("button", { name: "2 done" });

    await user.click(running);
    expect(running.getAttribute("aria-pressed")).toBe("true");
    expect(cellsOf(container).filter((el) => el.getAttribute("data-dim") === "true")).toHaveLength(
      5,
    );

    await user.click(done);
    expect(done.getAttribute("aria-pressed")).toBe("true");
    expect(running.getAttribute("aria-pressed")).toBe("false");
    expect(cellsOf(container).filter((el) => el.getAttribute("data-dim") === "true")).toHaveLength(
      4,
    );

    await user.click(done);
    expect(done.getAttribute("aria-pressed")).toBe("false");
    expect(cellsOf(container).some((el) => el.getAttribute("data-dim") === "true")).toBe(false);
  });

  it("Retry failed 回传失败任务 id，并在数据更新或未提供回调时隐藏", async () => {
    const user = userEvent.setup();
    const batches: string[][] = [];
    const onRetry = (ids: string[]) => batches.push(ids);
    const { rerender } = render(<FanoutGrid tasks={TASKS} now={5000} onRetry={onRetry} />);

    await user.click(screen.getByRole("button", { name: "Retry failed" }));
    expect(batches).toEqual([["t5"]]);

    rerender(
      <FanoutGrid
        tasks={TASKS.map((task) =>
          task.id === "t5" ? { ...task, status: "retrying", error: undefined } : task,
        )}
        now={5000}
        onRetry={onRetry}
      />,
    );
    expect(screen.queryByRole("button", { name: "Retry failed" })).toBeNull();

    cleanup();
    render(<FanoutGrid tasks={TASKS} now={5000} />);
    expect(screen.queryByRole("button", { name: "Retry failed" })).toBeNull();
  });

  it("受控数据更新汇总、workers、formatCost 与 10% 步进播报", async () => {
    const { container, rerender } = render(
      <FanoutGrid
        tasks={makeTasks(2)}
        workers={4}
        now={2000}
        formatCost={(amount) => `${amount.toFixed(2)} USD`}
      />,
    );
    expect(progressText(container)).toBe("2 / 20");
    expect(screen.getByText("0.30 USD")).toBeTruthy();
    expect(screen.getByText("~4.5s left")).toBeTruthy();
    const status = screen.getByRole("status");
    expect(status.textContent).toBe("2 of 20 done.");

    rerender(<FanoutGrid tasks={makeTasks(3)} workers={4} now={2000} />);
    expect(status.textContent).toBe("2 of 20 done.");
    rerender(<FanoutGrid tasks={makeTasks(4)} workers={4} now={2000} />);
    expect(status.textContent).toBe("4 of 20 done.");
    rerender(<FanoutGrid tasks={makeTasks(19, 1)} workers={4} now={2000} />);
    expect(status.textContent).toBe("19 of 20 done, 1 failed.");
    rerender(<FanoutGrid tasks={makeTasks(20)} workers={4} now={2000} />);
    expect(status.textContent).toBe("20 of 20 done.");
    expect(screen.getByText("all done")).toBeTruthy();
  });

  it("空数据、无完成样本的时间回退、标题图标与属性透传", () => {
    const { container, rerender } = render(
      <FanoutGrid tasks={[]} className="custom-root" data-testid="grid-root" />,
    );
    const root = screen.getByTestId("grid-root");
    expect(root.className).toContain("custom-root");
    expect(screen.getByText("No tasks yet")).toBeTruthy();
    expect(progressText(container)).toBe("0 / 0");
    expect(screen.getByText("$0.00")).toBeTruthy();
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("");
    expect(container.querySelectorAll('[data-slot="fan-out-grid-cell"]')).toHaveLength(0);

    rerender(
      <FanoutGrid
        tasks={TASKS}
        title="Batch"
        icon={<span data-testid="custom-icon">*</span>}
        now={5000}
      />,
    );
    expect(screen.getByText("Batch")).toBeTruthy();
    expect(screen.getByTestId("custom-icon")).toBeTruthy();

    rerender(
      <FanoutGrid
        tasks={[
          { id: "q1", label: "queued.io", status: "queued" },
          { id: "q2", label: "queued2.io", status: "queued" },
        ]}
        now={1200}
      />,
    );
    expect(progressText(container)).toBe("0 / 2");
    expect(screen.getByText("1.2s so far")).toBeTruthy();
  });
});

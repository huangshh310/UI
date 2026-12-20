/**
 * FanoutGrid 的行为规约：数据渲染、adapter 转换、状态视图、筛选、重试、键盘详情与受控模式。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FanoutGrid,
  type FanoutGridData,
  type FanoutTask,
  type FanoutTaskStatus,
} from "../../index.js";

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

describe("FanoutGrid", () => {
  it("渲染任务网格、汇总统计、状态计数与初始播报", () => {
    const { container } = render(<FanoutGrid data={TASKS} job="Enrich 6 leads" now={5000} />);

    expect(screen.getByText("Fan-out")).toBeTruthy();
    expect(screen.getByText("Enrich 6 leads")).toBeTruthy();
    expect(progressText(container)).toBe("2 / 6");
    expect(screen.getByText("$0.03")).toBeTruthy();
    expect(screen.getByText("~4.5s left")).toBeTruthy();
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
    expect(screen.getByRole("status").textContent).toBe("2 of 6 done, 1 failed.");
  });

  it("悬停与点击固定详情，键盘方向键移动、Enter/空格固定、Esc 关闭", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(task: FanoutTask | null) => void>();
    const { container } = render(<FanoutGrid data={TASKS} now={5000} onSelect={onSelect} />);

    await user.hover(cellAt(container, 2));
    expect(screen.getByRole("tooltip").textContent).toContain("cedarstack.io");
    await user.unhover(cellAt(container, 2));
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(onSelect).not.toHaveBeenCalled();

    await user.click(cellAt(container, 4));
    expect(screen.getByRole("tooltip").textContent).toContain("Timed out after 30s");
    expect(onSelect).toHaveBeenCalledWith(TASKS[4]);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(onSelect).toHaveBeenLastCalledWith(null);

    await user.keyboard("{Home}");
    expect(screen.getByRole("tooltip").textContent).toContain("northwind.io");
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenLastCalledWith(TASKS[0]);
  });

  it("支持受控与非受控状态筛选、受控选中与 onRetryFailed 回调", async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn<(status: FanoutTaskStatus | null) => void>();
    const onRetryFailed = vi.fn<(ids: string[]) => void>();
    const { container, rerender } = render(
      <FanoutGrid
        data={TASKS}
        now={5000}
        filter="running"
        selectedTaskId="t3"
        onFilterChange={onFilterChange}
        onRetryFailed={onRetryFailed}
      />,
    );

    expect(screen.getByRole("tooltip").textContent).toContain("cedarstack.io");
    expect(cellsOf(container).filter((el) => el.getAttribute("data-dim") === "true")).toHaveLength(
      5,
    );
    await user.click(screen.getByRole("button", { name: "2 done" }));
    expect(onFilterChange).toHaveBeenCalledWith("done");

    await user.click(screen.getByRole("button", { name: "Retry failed" }));
    expect(onRetryFailed).toHaveBeenCalledWith(["t5"]);

    rerender(<FanoutGrid data={TASKS} now={5000} />);
    expect(screen.queryByRole("button", { name: "Retry failed" })).toBeNull();
  });

  it("支持空态、加载态、错误态、onRetry、adapter 转换与 labels/format 覆盖", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const view = render(<FanoutGrid title="批量抓取" job="200 条记录" />);
    expect(screen.getByText("批量抓取")).toBeTruthy();
    expect(screen.getByText("暂无数据")).toBeTruthy();

    view.rerender(<FanoutGrid title="批量抓取" status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    view.rerender(
      <FanoutGrid title="批量抓取" status="error" error="调度集群连接失败" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("调度集群连接失败")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    interface RawJobItem {
      uid: string;
      domain: string;
      state: FanoutTaskStatus;
      fee: number;
    }
    const raw: RawJobItem[] = [
      { uid: "j1", domain: "alpha.cn", state: "done", fee: 0.12 },
      { uid: "j2", domain: "beta.cn", state: "failed", fee: 0.05 },
    ];
    view.rerender(
      <FanoutGrid
        title="线索补全"
        data={raw}
        adapter={(rows): FanoutGridData =>
          rows.map((r) => ({ id: r.uid, label: r.domain, status: r.state, cost: r.fee }))
        }
        formatValue={(amount) => `¥${amount.toFixed(2)}`}
        onRetryFailed={() => {}}
        labels={{
          retryFailed: "重试失败项",
          finished: "已结束",
          legendStatuses: {
            queued: "排队",
            running: "运行中",
            retrying: "重试中",
            done: "完成",
            failed: "失败",
          },
        }}
      />,
    );
    expect(screen.getByText("¥0.17")).toBeTruthy();
    expect(screen.getByText("已结束")).toBeTruthy();
    expect(screen.getByRole("button", { name: "重试失败项" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "1 完成" })).toBeTruthy();
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentTimeSplit, type TimeSlice } from "../../index.js";

afterEach(cleanup);

const makeSlices = (...times: number[]): TimeSlice[] =>
  times.map((ms, i) => ({ id: String(i), label: `阶段 ${i}`, ms }));

const readTicks = (root: HTMLElement) =>
  Array.from(root.querySelectorAll("[data-slot=time-split-tick]"), (tick) =>
    tick.getAttribute("data-part"),
  );

describe("AgentTimeSplit", () => {
  it("按余数分配刻度，极小分段也能显示，零耗时不分配刻度", () => {
    const view = render(<AgentTimeSplit live data={makeSlices(1468, 372, 641, 219)} />);
    const parts = readTicks(view.container);
    expect([0, 1, 2, 3].map((i) => parts.filter((p) => p === String(i)).length)).toEqual([
      33, 8, 14, 5,
    ]);
    view.rerender(<AgentTimeSplit data={makeSlices(100000, 1, 2, 0)} ticks={2} />);
    expect(readTicks(view.container)).toEqual([...Array<string>(10).fill("0"), "1", "2"]);
    view.rerender(<AgentTimeSplit data={makeSlices(1, 1, 1)} ticks={200} />);
    expect(readTicks(view.container)).toHaveLength(160);
    expect(screen.getByRole("button", { name: /34%.*阶段 0/ })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /33%/ })).toHaveLength(2);
  });

  it("键盘访问每段并在数据更新后保留焦点，提供 onAction 时渲染入口按钮", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn<() => void>();
    const onSliceSelect = vi.fn<(slice: TimeSlice) => void>();
    const baseProps = {
      title: "本周",
      onAction,
      onSliceSelect,
      labels: { action: "查看统计" },
    };
    const view = render(<AgentTimeSplit {...baseProps} data={makeSlices(3600000, 1800000)} />);
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /1h 00m.*67%.*阶段 0/ }),
    );
    view.rerender(<AgentTimeSplit {...baseProps} data={makeSlices(5400000, 1800000)} />);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /1h 30m.*75%.*阶段 0/ }),
    );
    await user.click(screen.getByRole("button", { name: /25%.*阶段 1/ }));
    expect(onSliceSelect).toHaveBeenCalledWith({ id: "1", label: "阶段 1", ms: 1800000 });
    await user.click(screen.getByRole("button", { name: "查看统计" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("未提供 onAction 时不渲染操作按钮，无效耗时按零处理且支持自定义 formatValue", () => {
    const view = render(<AgentTimeSplit data={makeSlices(NaN, -10, Infinity)} live />);
    expect(view.container.querySelector("[data-slot=time-split-action]")).toBeNull();
    expect(screen.getAllByRole("button", { name: /0s 0%/ })).toHaveLength(3);
    expect(readTicks(view.container)).toEqual([]);

    view.rerender(<AgentTimeSplit data={makeSlices(40, 60)} formatValue={(ms) => `${ms} 毫秒`} />);
    expect(screen.getByRole("list", { name: /100 毫秒/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /40 毫秒 40%/ })).toBeTruthy();
  });

  it("支持通过 adapter 转换自有数据结构与自定义色板", () => {
    interface MetricResponse {
      buckets: { key: string; name: string; seconds: number }[];
    }
    const response: MetricResponse = {
      buckets: [
        { key: "llm", name: "推理", seconds: 90 },
        { key: "tool", name: "工具", seconds: 30 },
      ],
    };
    const { container } = render(
      <AgentTimeSplit
        title="任务耗时"
        data={response}
        palette={["rgb(10, 20, 30)", "rgb(40, 50, 60)"]}
        adapter={(src) =>
          src.buckets.map((bucket) => ({
            id: bucket.key,
            label: bucket.name,
            ms: bucket.seconds * 1000,
          }))
        }
      />,
    );
    expect(screen.getByText("2m 00s")).toBeTruthy();
    expect(screen.getByRole("button", { name: /1m 30s.*75%.*推理/ })).toBeTruthy();
    const firstTick = container.querySelector<HTMLElement>("[data-slot=time-split-tick]");
    expect(firstTick?.style.color).toBe("rgb(10, 20, 30)");
  });

  it("覆盖空态、加载态、错误态与重试回调，并在非成功态保持标题可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const view = render(<AgentTimeSplit title="客服耗时" data={[]} />);
    expect(screen.getByText("客服耗时")).toBeTruthy();
    expect(screen.getByText("暂无耗时数据")).toBeTruthy();

    view.rerender(
      <AgentTimeSplit title="客服耗时" status="loading" labels={{ loading: "读取中" }} />,
    );
    expect(
      view.container.querySelector("[data-slot=agent-time-split]")?.getAttribute("aria-busy"),
    ).toBe("true");
    expect(screen.getByText("读取中")).toBeTruthy();

    view.rerender(
      <AgentTimeSplit
        title="客服耗时"
        status="error"
        error="统计服务超时"
        onRetry={onRetry}
        labels={{ retry: "重新加载" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("统计服务超时");
    await user.click(screen.getByRole("button", { name: "重新加载" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持受控 activeId 与 onActiveIdChange", async () => {
    const user = userEvent.setup();
    const onActiveIdChange = vi.fn<(id: string | undefined) => void>();
    render(
      <AgentTimeSplit
        data={makeSlices(6000, 4000)}
        activeId="1"
        onActiveIdChange={onActiveIdChange}
      />,
    );
    expect(screen.getByRole("button", { name: /40%.*阶段 1/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    await user.hover(screen.getByRole("button", { name: /60%.*阶段 0/ }));
    expect(onActiveIdChange).toHaveBeenCalledWith("0");
  });
});

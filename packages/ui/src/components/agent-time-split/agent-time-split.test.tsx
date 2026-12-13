import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentTimeSplit, type TimeSlice } from "../../index.js";

afterEach(cleanup);
const data = (...times: number[]): TimeSlice[] =>
  times.map((ms, i) => ({ id: String(i), label: `阶段 ${i}`, ms }));
const ticks = (root: HTMLElement) =>
  Array.from(root.querySelectorAll("[data-slot=time-split-tick]"), (tick) =>
    tick.getAttribute("data-part"),
  );

describe("AgentTimeSplit", () => {
  it("按余数分配刻度，极小分段也能显示，零耗时不分配刻度", () => {
    const view = render(<AgentTimeSplit live slices={data(1468, 372, 641, 219)} />);
    const parts = ticks(view.container);
    expect([0, 1, 2, 3].map((i) => parts.filter((p) => p === String(i)).length)).toEqual([
      33, 8, 14, 5,
    ]);
    view.rerender(<AgentTimeSplit slices={data(100000, 1, 2, 0)} ticks={2} />);
    expect(ticks(view.container)).toEqual([...Array<string>(10).fill("0"), "1", "2"]);
    view.rerender(<AgentTimeSplit slices={data(1, 1, 1)} ticks={200} />);
    expect(ticks(view.container)).toHaveLength(160);
    expect(screen.getByRole("button", { name: /34%.*阶段 0/ })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /33%/ })).toHaveLength(2);
  });
  it("键盘访问每段并在数据更新后保留焦点和入口操作", async () => {
    const user = userEvent.setup();
    let opened = false;
    const props = {
      title: "本周",
      onAction: () => {
        opened = true;
      },
      actionLabel: "查看统计",
    };
    const view = render(<AgentTimeSplit {...props} slices={data(3600000, 1800000)} />);
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /1h 00m.*67%.*阶段 0/ }),
    );
    view.rerender(<AgentTimeSplit {...props} slices={data(5400000, 1800000)} />);
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /1h 30m.*75%.*阶段 0/ }),
    );
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /25%.*阶段 1/ }));
    await user.tab({ shift: true });
    await user.tab({ shift: true });
    await user.keyboard("{Enter}");
    expect(opened).toBe(true);
  });
  it("无效耗时按零处理，空数据不显示虚假分布，自定义格式同时应用到合计和读屏名称", () => {
    const view = render(<AgentTimeSplit slices={data(NaN, -10, Infinity)} live />);
    expect(screen.getAllByRole("button", { name: /0s 0%/ })).toHaveLength(3);
    expect(ticks(view.container)).toEqual([]);
    view.rerender(<AgentTimeSplit slices={[]} />);
    expect(screen.getByText("暂无耗时数据")).toBeTruthy();
    view.rerender(<AgentTimeSplit slices={data(40, 60)} formatDuration={(ms) => `${ms} 毫秒`} />);
    expect(screen.getByRole("list", { name: /100 毫秒/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /40 毫秒 40%/ })).toBeTruthy();
  });
});

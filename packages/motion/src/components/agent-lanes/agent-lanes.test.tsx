import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, it, expect } from "vitest";
import { AgentLanes, type LaneTask } from "../../index.js";
afterEach(cleanup);
const agents = [
  { id: "ops", name: "运维" },
  { id: "dev", name: "开发" },
];
const task: LaneTask = {
  id: "rotate",
  agentId: "ops",
  title: "更新凭据",
  start: 60000,
  status: "waiting",
  ask: "现在更新？",
};
const props = { agents, tasks: [task], now: 120000 };
describe("AgentLanes", () => {
  it.each([
    ["批准", "运行中"],
    ["拒绝", "失败"],
  ])("未提供处理函数时，%s 直接变更状态，外部更新优先", async (action, state) => {
    const user = userEvent.setup();
    const view = render(<AgentLanes {...props} />);
    const trigger = screen.getByRole("button", { name: /更新凭据.*待确认/ });
    await user.click(trigger);
    const dialog = screen.getByRole("dialog");
    expect(dialog.textContent).toContain(task.ask);
    expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "批准" }));
    await user.click(within(dialog).getByRole("button", { name: action }));
    expect(trigger.getAttribute("aria-label")).toContain(state);
    view.rerender(<AgentLanes {...props} tasks={[{ ...task, status: "done", end: 115000 }]} />);
    expect(screen.getByRole("button", { name: /更新凭据.*已完成/ })).toBeTruthy();
  });
  it("回调接收原始任务，审批结果由调用方回填", async () => {
    const received: LaneTask[] = [];
    const user = userEvent.setup();
    render(<AgentLanes {...props} onReject={(item) => received.push(item)} />);
    await user.click(screen.getByRole("button", { name: /更新凭据/ }));
    await user.click(screen.getByRole("button", { name: "拒绝" }));
    expect(received[0]).toBe(task);
    expect(screen.getByRole("button", { name: /更新凭据.*待确认/ })).toBeTruthy();
  });
  it("时间窗口仅显示相交任务，保留真实耗时与打开回调", async () => {
    const user = userEvent.setup();
    const opened: LaneTask[] = [];
    const live: LaneTask = {
      ...task,
      start: 0,
      status: "running",
      summary: ["已读取配置", "正在更新"],
    };
    render(
      <AgentLanes
        {...props}
        span={30000}
        tasks={[
          live,
          { ...task, id: "past", end: 90000, title: "已过期", status: "done" },
          { ...task, id: "future", start: 140000, title: "未开始" },
        ]}
        onOpen={(value) => opened.push(value)}
      />,
    );
    const lane = screen.getByRole("list", { name: "运维" });
    const block = within(lane).getByRole("button");
    expect(block.getAttribute("aria-label")).toContain("2 分钟");
    await user.click(block);
    expect(screen.getByText("正在更新")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "打开" }));
    expect(opened[0]).toBe(live);
  });
});

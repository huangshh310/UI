import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentTiming, type TimingSegment } from "../../index.js";

afterEach(cleanup);
const participants = [
  { id: "lead", name: "协调" },
  { id: "empty", name: "空行" },
  { id: "test", name: "测试" },
];
const segments: TimingSegment[] = [
  { who: "lead", state: "tool", start: 6, end: 11, label: "查找文件" },
  { who: "lead", state: "thinking", start: 0, end: 6, label: "分析问题" },
  { who: "test", state: "tool", start: 2, end: 4, label: "读配置" },
  { who: "test", state: "waiting", start: 8, end: 15, label: "确认部署" },
];
const props = {
  participants,
  segments,
  handoffs: [{ from: "lead", to: "test", at: 7, label: "交接补丁" }],
};
const button = (name: RegExp) => screen.getByRole("button", { name });

describe("AgentTiming", () => {
  it("实时游标截断未来步骤和交接，推进后保留焦点并更新等待提示", async () => {
    const user = userEvent.setup();
    const view = render(<AgentTiming {...props} now={5} />);
    expect(screen.queryByRole("button", { name: /交接补丁|查找文件/ })).toBeNull();
    await user.tab();
    expect(document.activeElement).toBe(button(/分析问题.*进行中/));
    view.rerender(<AgentTiming {...props} now={10} />);
    expect(document.activeElement).toBe(button(/分析问题.*6 秒/));
    expect(screen.getByRole("status").textContent).toContain("等待确认");
    expect(button(/协调.*测试.*交接补丁.*0:07/)).toBeTruthy();
  });
  it("按时间排序，跳过空行，按最近时间跨行，Escape 关闭卡片且只有一个 Tab 停靠点", async () => {
    const user = userEvent.setup();
    render(
      <>
        <AgentTiming {...props} />
        <button type="button">离开</button>
      </>,
    );
    await user.tab();
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(button(/交接补丁/));
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(button(/查找文件/));
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(button(/交接补丁/));
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(button(/确认部署/));
    await user.keyboard("{Home}");
    expect(screen.getByRole("tooltip").textContent).toContain("读配置");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
    await user.tab();
    expect(document.activeElement).toBe(button(/离开/));
  });
  it("跨小时任务支持无结束时间，忽略无效区间和未知参与者，指针离开隐藏卡片", async () => {
    const user = userEvent.setup();
    render(
      <AgentTiming
        participants={participants}
        now={3672}
        segments={[
          { who: "test", state: "tool", start: 3661, label: "运行测试" },
          { who: "lead", state: "tool", start: 100, end: 99, label: "倒置" },
          { who: "ghost", state: "thinking", start: 0, label: "未知" },
        ]}
      />,
    );
    expect(screen.queryByRole("button", { name: /倒置|未知/ })).toBeNull();
    const node = button(/运行测试.*1:01:01/);
    await user.hover(node);
    expect(screen.getByRole("tooltip").textContent).toContain("11 秒");
    await user.unhover(node);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

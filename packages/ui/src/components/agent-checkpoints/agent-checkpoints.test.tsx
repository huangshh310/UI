import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentCheckpoints, type Checkpoint } from "../../index.js";

afterEach(cleanup);
const points: Checkpoint[] = [
  { id: "a", title: "规划", at: 0, cost: 0.2 },
  { id: "b", title: "构建", parent: "a", status: "failed", cost: 0.3 },
  { id: "c", title: "重试", parent: "a", cost: 0.1, at: 65000 },
  { id: "d", title: "复核", parent: "c", status: "running" },
];
const row = (name: RegExp) => screen.getByRole("button", { name });

describe("AgentCheckpoints", () => {
  it("切换到旧分支时仅高亮祖先路径，累计费用保留所有尝试", () => {
    const view = render(<AgentCheckpoints checkpoints={points} />);
    expect(row(/复核.*第 2 次.*运行中/).getAttribute("aria-current")).toBe("step");
    expect(row(/构建.*失败.*历史/)).toBeTruthy();
    expect(screen.getByText(/4 个检查点 · 2 次尝试 · \$0.60/)).toBeTruthy();
    expect(screen.getByText("1:05")).toBeTruthy();
    view.rerender(<AgentCheckpoints checkpoints={points} head="b" />);
    expect(row(/构建/).getAttribute("aria-current")).toBe("step");
    expect(row(/重试.*历史/)).toBeTruthy();
    expect(row(/规划.*当前路径/)).toBeTruthy();
  });
  it("单一 Tab 入口，方向键跨分支，回退传回原始记录并排除当前节点", async () => {
    const user = userEvent.setup();
    const calls: Checkpoint[] = [];
    render(
      <>
        <AgentCheckpoints checkpoints={points} onRewind={(point) => calls.push(point)} />
        <button type="button">下一项</button>
      </>,
    );
    await user.tab();
    expect(document.activeElement).toBe(row(/复核/));
    await user.keyboard("{Enter}{Home}{ArrowDown}{Enter}{End}{ArrowUp} ");
    expect(calls).toEqual([points[1], points[2]]);
    expect(calls[0]).toBe(points[1]);
    await user.tab();
    expect(document.activeElement).toBe(row(/下一项/));
  });
  it("无费用和零费用分开处理，支持替换时间和费用格式", () => {
    const view = render(<AgentCheckpoints checkpoints={[]} />);
    expect(screen.getByText("暂无检查点")).toBeTruthy();
    view.rerender(
      <AgentCheckpoints
        checkpoints={[{ id: "x", title: "读取", at: 0, cost: 0 }]}
        formatCost={(n) => `${n} 元`}
        formatTime={(n) => `${n} 秒`}
      />,
    );
    expect(screen.getByText(/1 个检查点 · 0 元/)).toBeTruthy();
    expect(screen.getByText("0 秒")).toBeTruthy();
    expect(screen.queryByText("回退")).toBeNull();
  });
});

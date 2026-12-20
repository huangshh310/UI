import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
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
    const view = render(<AgentCheckpoints data={points} />);
    expect(row(/复核.*第 2 次.*运行中/).getAttribute("aria-current")).toBe("step");
    expect(row(/构建.*失败.*历史/)).toBeTruthy();
    expect(screen.getByText(/4 个检查点 · 2 次尝试 · 0\.60/)).toBeTruthy();
    expect(screen.getByText("1:05")).toBeTruthy();

    view.rerender(<AgentCheckpoints data={points} head="b" />);
    expect(row(/构建/).getAttribute("aria-current")).toBe("step");
    expect(row(/重试.*历史/)).toBeTruthy();
    expect(row(/规划.*当前路径/)).toBeTruthy();
  });

  it("支持 adapter 转换任意业务结构并覆盖 labels", () => {
    interface RawSnapshot {
      snap_id: string;
      prev_id?: string;
      label: string;
      elapsed_ms: number;
      usd: number;
    }
    const raw: RawSnapshot[] = [
      { snap_id: "s1", label: "Init workspace", elapsed_ms: 4000, usd: 0.05 },
      { snap_id: "s2", prev_id: "s1", label: "Build bundle", elapsed_ms: 19000, usd: 0.15 },
    ];
    const adapter = (rows: RawSnapshot[]): Checkpoint[] =>
      rows.map((item) => ({
        id: item.snap_id,
        parent: item.prev_id,
        title: item.label,
        at: item.elapsed_ms,
        cost: item.usd,
      }));

    render(
      <AgentCheckpoints
        title="Snapshots"
        data={raw}
        adapter={adapter}
        formatValue={(amount) => `$${amount.toFixed(2)}`}
        labels={{ checkpointCount: (n) => `${n} snapshots` }}
      />,
    );
    expect(screen.getByText("Snapshots")).toBeTruthy();
    expect(screen.getByText("2 snapshots · $0.20")).toBeTruthy();
  });

  it("支持非受控 defaultHead 与受控 onHeadChange 切换当前节点", async () => {
    const user = userEvent.setup();
    const onHeadChange = vi.fn<(head: string) => void>();
    render(<AgentCheckpoints data={points} defaultHead="d" onHeadChange={onHeadChange} />);
    expect(row(/复核/).getAttribute("aria-current")).toBe("step");
    await user.click(row(/构建/));
    expect(onHeadChange).toHaveBeenCalledWith("b");
    expect(row(/构建/).getAttribute("aria-current")).toBe("step");
    expect(screen.queryByText("回退")).toBeNull();
  });

  it("单一 Tab 入口，方向键跨分支，回退传回原始记录并排除当前节点", async () => {
    const user = userEvent.setup();
    const onRewind = vi.fn<(point: Checkpoint) => void>();
    render(
      <>
        <AgentCheckpoints data={points} onRewind={onRewind} />
        <button type="button">下一项</button>
      </>,
    );
    await user.tab();
    expect(document.activeElement).toBe(row(/复核/));
    await user.keyboard("{Enter}{Home}{ArrowDown}{Enter}{End}{ArrowUp} ");
    expect(onRewind).toHaveBeenCalledTimes(2);
    expect(onRewind).toHaveBeenNthCalledWith(1, points[1]);
    expect(onRewind).toHaveBeenNthCalledWith(2, points[2]);
    await user.tab();
    expect(document.activeElement).toBe(row(/下一项/));
  });

  it("在加载、空态与错误态下保持标题可见，并支持 onRetry 重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { container, rerender } = render(<AgentCheckpoints title="任务快照" status="loading" />);
    expect(screen.getByText("任务快照")).toBeTruthy();
    expect(
      container.querySelector('[data-slot="agent-checkpoints"]')?.getAttribute("aria-busy"),
    ).toBe("true");

    rerender(<AgentCheckpoints title="任务快照" data={[]} />);
    expect(screen.getByText("任务快照")).toBeTruthy();
    expect(screen.getByText("暂无检查点")).toBeTruthy();

    rerender(
      <AgentCheckpoints title="任务快照" status="error" error="快照读取失败" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("快照读取失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("无费用和零费用分开处理，支持替换时间和费用格式", () => {
    render(
      <AgentCheckpoints
        data={[{ id: "x", title: "读取", at: 0, cost: 0 }]}
        formatValue={(n) => `${n} 元`}
        formatDate={(n) => `${n} 秒`}
      />,
    );
    expect(screen.getByText(/1 个检查点 · 0 元/)).toBeTruthy();
    expect(screen.getByText("0 秒")).toBeTruthy();
    expect(screen.queryByText("回退")).toBeNull();
  });
});

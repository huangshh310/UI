/** DelegateBoard 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DelegateBoard,
  type DelegateAgent,
  type DelegateBoardData,
  type DelegateTask,
} from "../../index.js";

const agents: DelegateAgent[] = [
  { id: "a", name: "Alice", rate: 1, current: 15 },
  { id: "b", name: "Bob", rate: 2 },
];

const initialTasks: DelegateTask[] = [
  { id: "x", title: "Write", estimate: 10 },
  { id: "y", title: "Review", estimate: 3, agentId: "b" },
];

interface RawQueuePayload {
  workers: { key: string; label: string; minuteRate: number; remainingMin?: number }[];
  jobs: { key: string; name: string; durationMin: number; workerKey?: string | null }[];
}

function StatefulBoard() {
  const [tasks, setTasks] = useState(initialTasks);
  return (
    <DelegateBoard
      data={{ agents, tasks }}
      now={0}
      formatValue={(v) => `$${v.toFixed(2)}`}
      onAssign={(taskId, agentId) =>
        setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, agentId } : t)))
      }
    />
  );
}

afterEach(cleanup);

describe("DelegateBoard", () => {
  it("手动指派、改派和退回经 onAssign 更新队列与费用", async () => {
    const user = userEvent.setup();
    render(<StatefulBoard />);

    screen.getByRole("button", { name: /Write/ }).focus();
    await user.keyboard("{Enter}{ArrowDown}{Enter}");
    expect(within(screen.getByRole("list", { name: "Bob" })).getByText("Write")).toBeTruthy();
    expect(screen.getByText("队列预计 $41.00")).toBeTruthy();

    await user.keyboard("1");
    expect(within(screen.getByRole("list", { name: "Alice" })).getByText("Write")).toBeTruthy();

    await user.keyboard("{Enter}{ArrowUp}{Enter}");
    expect(screen.getByText("队列预计 $21.00")).toBeTruthy();
  });

  it("未提供 onAssign 时呈只读展示，不渲染自动开关也不伪造分配", () => {
    render(<DelegateBoard data={{ agents, tasks: initialTasks }} now={0} />);
    expect(screen.queryByRole("switch")).toBeNull();
    expect(screen.queryByRole("button", { name: /Write/ })).toBeNull();
    expect(screen.getByText("Write")).toBeTruthy();
  });

  it("自动模式选择最早空闲者，受控 mode 由外部决定", async () => {
    const user = userEvent.setup();
    const moves: string[] = [];
    const modeChanges: string[] = [];
    const { rerender } = render(
      <DelegateBoard
        data={{ agents, tasks: initialTasks }}
        defaultMode="auto"
        onAssign={(taskId, agentId) => moves.push(`${taskId}:${agentId}`)}
        onModeChange={(m) => modeChanges.push(m)}
      />,
    );
    await waitFor(() => expect(moves).toEqual(["x:b"]), { timeout: 2000 });

    rerender(
      <DelegateBoard
        data={{ agents, tasks: initialTasks }}
        mode="manual"
        onAssign={(taskId, agentId) => moves.push(`${taskId}:${agentId}`)}
        onModeChange={(m) => modeChanges.push(m)}
      />,
    );
    const toggle = screen.getByRole("switch", { name: "自动" });
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    await user.click(toggle);
    expect(modeChanges).toEqual(["auto"]);
    expect(toggle.getAttribute("aria-checked")).toBe("false");
  });

  it("通过 adapter 转换自有数据，并支持 formatValue、formatDate 与 labels 覆盖", () => {
    const raw: RawQueuePayload = {
      workers: [{ key: "w1", label: "Analyst", minuteRate: 0.5, remainingMin: 10 }],
      jobs: [{ key: "j1", name: "Audit logs", durationMin: 8, workerKey: "w1" }],
    };

    render(
      <DelegateBoard
        data={raw}
        adapter={(src: RawQueuePayload): DelegateBoardData => ({
          agents: src.workers.map((w) => ({
            id: w.key,
            name: w.label,
            rate: w.minuteRate,
            current: w.remainingMin,
          })),
          tasks: src.jobs.map((j) => ({
            id: j.key,
            title: j.name,
            estimate: j.durationMin,
            agentId: j.workerKey,
          })),
        })}
        now={Date.UTC(2026, 0, 1, 9, 0)}
        formatValue={(v) => `¥${v.toFixed(1)}`}
        formatDate={(d) =>
          `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}`
        }
        labels={{
          title: "Dispatch Center",
          queueCost: (c) => `Total ${c}`,
          busyUntil: (t) => `Until ${t}`,
        }}
      />,
    );

    expect(screen.getByText("Dispatch Center")).toBeTruthy();
    expect(screen.getByText("Total ¥5.0")).toBeTruthy();
    expect(screen.getByText("Until 09:10")).toBeTruthy();
  });

  it("缺失数据进入空态，加载与错误态保持标题栏可见并支持 onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <DelegateBoard title="调度看板" labels={{ empty: "当前没有可分配的任务" }} />,
    );
    expect(screen.getByText("调度看板")).toBeTruthy();
    expect(screen.getByText("当前没有可分配的任务")).toBeTruthy();

    rerender(<DelegateBoard title="调度看板" status="loading" onAssign={() => {}} />);
    expect(screen.getByText("调度看板")).toBeTruthy();
    expect(screen.getByRole("switch").hasAttribute("disabled")).toBe(true);

    rerender(
      <DelegateBoard title="调度看板" status="error" error="调度服务连接失败" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("调度服务连接失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

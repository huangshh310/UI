import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RunningNow, type RunningTask } from "../../index.js";

const SAMPLE_TASKS: RunningTask[] = [
  { id: "t1", title: "数据导入管道", step: "写入向量分块", done: 2, total: 4, state: "running" },
  {
    id: "t2",
    title: "退款复核",
    step: "确认 ¥1,680 退款审批",
    done: 1,
    total: 3,
    state: "needs-you",
  },
  { id: "t3", title: "依赖升级", step: "运行 212 项测试", done: 1, total: 4, state: "paused" },
  { id: "t4", title: "周报汇总", step: "已完成", done: 5, total: 5, state: "done" },
];

afterEach(cleanup);

describe("RunningNow", () => {
  it("按任务状态汇总触发器计数并保持任务列表原始顺序", () => {
    render(<RunningNow tasks={SAMPLE_TASKS} />);

    const trigger = screen.getByRole("button", { name: /1.*运行中.*1.*待处理/ });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);

    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const items = screen.getAllByRole("listitem");
    expect(items.map((el) => el.getAttribute("data-task-id"))).toEqual(["t1", "t2", "t3", "t4"]);
  });

  it("支持暂停、继续、打开单条任务、打开全部以及 Escape 关闭", () => {
    const onPause = vi.fn<(id: string) => void>();
    const onResume = vi.fn<(id: string) => void>();
    const onOpen = vi.fn<(id: string) => void>();
    const onOpenAll = vi.fn<() => void>();

    render(
      <RunningNow
        tasks={SAMPLE_TASKS}
        defaultOpen
        onPause={onPause}
        onResume={onResume}
        onOpen={onOpen}
        onOpenAll={onOpenAll}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "暂停 数据导入管道" }));
    expect(onPause).toHaveBeenCalledWith("t1");

    fireEvent.click(screen.getByRole("button", { name: "继续 依赖升级" }));
    expect(onResume).toHaveBeenCalledWith("t3");

    fireEvent.click(screen.getByRole("button", { name: /打开.*退款复核/ }));
    expect(onOpen).toHaveBeenCalledWith("t2");

    fireEvent.click(screen.getByRole("button", { name: "查看全部任务" }));
    expect(onOpenAll).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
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

const getDialog = () => screen.getByRole("dialog");

describe("RunningNow", () => {
  it("按任务状态汇总触发器计数并保持任务列表原始顺序", () => {
    render(<RunningNow data={SAMPLE_TASKS} onOpen={() => {}} />);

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
        data={SAMPLE_TASKS}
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

  it("通过 adapter 把自有接口数据转换为任务列表", () => {
    interface JobRow {
      job_id: string;
      name: string;
      progress: [number, number];
      phase: "active" | "blocked";
    }
    const rows: JobRow[] = [
      { job_id: "j1", name: "索引重建", progress: [1, 3], phase: "active" },
      { job_id: "j2", name: "合同审批", progress: [2, 2], phase: "blocked" },
    ];
    render(
      <RunningNow
        defaultOpen
        data={rows}
        adapter={(list: JobRow[]) =>
          list.map((row) => ({
            id: row.job_id,
            title: row.name,
            step: row.phase,
            done: row.progress[0],
            total: row.progress[1],
            state: row.phase === "active" ? ("running" as const) : ("needs-you" as const),
          }))
        }
      />,
    );
    const items = screen.getAllByRole("listitem");
    expect(items.map((el) => el.getAttribute("data-task-id"))).toEqual(["j1", "j2"]);
    expect(screen.getByRole("button", { name: /1.*运行中.*1.*待处理/ })).toBeTruthy();
  });

  it("未提供 onOpen 时任务行不渲染为按钮，也不渲染打开入口", () => {
    render(<RunningNow data={SAMPLE_TASKS} defaultOpen />);
    expect(screen.queryByRole("button", { name: /数据导入管道/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /打开.*退款复核/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "查看全部任务" })).toBeNull();
  });

  it("空、加载、错误三态在浮层内渲染，错误态可重试，文案经 labels 覆盖", () => {
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<RunningNow defaultOpen labels={{ empty: "没有后台任务" }} />);
    expect(within(getDialog()).getByText("没有后台任务")).toBeTruthy();

    rerender(<RunningNow defaultOpen status="loading" />);
    expect(getDialog().querySelector('[aria-busy="true"]')).toBeTruthy();

    rerender(<RunningNow defaultOpen status="error" error="任务服务不可用" onRetry={onRetry} />);
    expect(within(getDialog()).getByRole("alert").textContent).toContain("任务服务不可用");
    fireEvent.click(within(getDialog()).getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("受控 open 只回调 onOpenChange，由父级决定展开", () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const { rerender } = render(
      <RunningNow
        data={SAMPLE_TASKS}
        open={false}
        onOpenChange={onOpenChange}
        labels={{ running: "running", needsYou: "waiting" }}
      />,
    );
    const trigger = screen.getByRole("button", { name: /1.*running.*1.*waiting/ });
    fireEvent.click(trigger);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");

    rerender(<RunningNow data={SAMPLE_TASKS} open onOpenChange={onOpenChange} />);
    expect(screen.getByRole("dialog")).toBeTruthy();
  });
});

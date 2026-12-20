import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProgressTracker } from "../../index.js";
import type { ProgressTrackerItem } from "../../index.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const STEPS: ProgressTrackerItem[] = [
  { id: "workspace", label: "创建首个工作区", done: true },
  {
    id: "connect",
    label: "连接数据源",
    description: "支持 Notion、GitHub 与本地文件。",
    hint: "2 min",
  },
  { id: "invite", label: "邀请一位同事", hint: "1 min" },
];

describe("ProgressTracker", () => {
  it("按初始完成态渲染进度条、计数与行尾提示", () => {
    render(<ProgressTracker data={STEPS} />);

    expect(screen.getByRole("article", { name: /上手进度/ })).toBeTruthy();
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("1");
    expect(screen.getByText("1/3")).toBeTruthy();
    expect(screen.getByText("2 min")).toBeTruthy();
    expect(screen.getByRole("button", { name: /连接数据源/ }).getAttribute("aria-pressed")).toBe(
      "false",
    );
  });

  it("点击步骤切换完成态并同步进度、触发 onToggle，完成态画出删除线", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn<(id: string, done: boolean) => void>();
    render(<ProgressTracker data={STEPS} onToggle={onToggle} />);

    await user.click(screen.getByRole("button", { name: /连接数据源/ }));

    expect(onToggle).toHaveBeenCalledWith("connect", true);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("2");
    expect(screen.getByText("2/3")).toBeTruthy();
    const label = screen.getByText("连接数据源");
    expect(label.className).toContain("text-muted-foreground");
    expect(label.querySelector("span")?.className).toContain("scale-x-100");

    await user.click(screen.getByRole("button", { name: /连接数据源/ }));
    expect(onToggle).toHaveBeenLastCalledWith("connect", false);
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("1");
  });

  it("autoPlay 按间隔逐步完成，结束时进度条变绿、出现庆祝徽章且回调一次", () => {
    vi.useFakeTimers();
    const onComplete = vi.fn<() => void>();

    render(<ProgressTracker data={STEPS} autoPlay intervalMs={900} onComplete={onComplete} />);
    act(() => vi.advanceTimersByTime(900));
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("2");

    act(() => vi.advanceTimersByTime(900));
    expect(screen.getByRole("progressbar").getAttribute("aria-valuenow")).toBe("3");
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(screen.getByText("全部完成")).toBeTruthy();
    expect(document.querySelector('[data-slot="progress-tracker-bar"]')?.className).toContain(
      "bg-success",
    );

    act(() => vi.advanceTimersByTime(900));
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("进行中勾选为蓝色，未完成行无删除线", () => {
    render(<ProgressTracker data={STEPS} />);

    expect(document.querySelector('[data-slot="progress-tracker-bar"]')?.className).toContain(
      "bg-info",
    );
    expect(screen.queryByText("全部完成")).toBeNull();
    const pending = screen.getByText("邀请一位同事");
    expect(pending.querySelector("span")?.className).toContain("scale-x-0");
  });

  it("adapter 转换自有结构，done 字段推导初始完成态", () => {
    interface Task {
      key: string;
      name: string;
      finished: boolean;
    }
    const tasks: Task[] = [
      { key: "a", name: "填写资料", finished: true },
      { key: "b", name: "绑定手机", finished: false },
    ];
    render(
      <ProgressTracker
        data={tasks}
        adapter={(rows: Task[]) =>
          rows.map((row) => ({ id: row.key, label: row.name, done: row.finished }))
        }
      />,
    );
    expect(screen.getByRole("button", { name: /填写资料/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(screen.getByRole("button", { name: /绑定手机/ }).getAttribute("aria-pressed")).toBe(
      "false",
    );
    expect(screen.getByText("1/2")).toBeTruthy();
  });

  it("受控 completed：点击只回调 onCompletedChange，由父组件决定完成态", async () => {
    const user = userEvent.setup();
    const onCompletedChange = vi.fn<(completed: string[]) => void>();
    const { rerender } = render(
      <ProgressTracker data={STEPS} completed={[]} onCompletedChange={onCompletedChange} />,
    );
    expect(screen.getByText("0/3")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /邀请一位同事/ }));
    expect(onCompletedChange).toHaveBeenLastCalledWith(["invite"]);
    expect(screen.getByText("0/3")).toBeTruthy();

    rerender(
      <ProgressTracker data={STEPS} completed={["invite"]} onCompletedChange={onCompletedChange} />,
    );
    expect(screen.getByRole("button", { name: /邀请一位同事/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("非受控 defaultCompleted 覆盖 data 的 done 初始值", () => {
    render(<ProgressTracker data={STEPS} defaultCompleted={["connect", "invite"]} />);
    expect(screen.getByText("2/3")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: /创建首个工作区/ }).getAttribute("aria-pressed"),
    ).toBe("false");
  });

  it("取消勾选后再次全部完成会再次触发 onComplete", async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn<() => void>();
    render(
      <ProgressTracker
        data={STEPS}
        defaultCompleted={["workspace", "connect", "invite"]}
        onComplete={onComplete}
      />,
    );
    expect(onComplete).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: /邀请一位同事/ }));
    await user.click(screen.getByRole("button", { name: /邀请一位同事/ }));
    expect(onComplete).toHaveBeenCalledTimes(2);
  });

  it("加载、空与错误态保留标题并隐藏进度条，错误态可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<ProgressTracker status="loading" title="快速上手" />);
    expect(screen.getByRole("article", { name: "快速上手" }).getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.queryByRole("progressbar")).toBeNull();

    rerender(<ProgressTracker title="快速上手" />);
    expect(screen.getByText("暂无步骤")).toBeTruthy();

    rerender(
      <ProgressTracker status="error" error="清单加载失败" onRetry={onRetry} title="快速上手" />,
    );
    expect(screen.getByRole("alert").textContent).toContain("清单加载失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("labels 覆盖标题、计数、徽章与进度条读数", () => {
    render(
      <ProgressTracker
        data={STEPS}
        defaultCompleted={["workspace", "connect", "invite"]}
        labels={{
          title: "Getting started",
          allDone: "All done",
          count: (done, total) => `${done} of ${total}`,
          progress: (title) => `${title} progress`,
          progressValue: (done, total) => `${done} of ${total} complete`,
        }}
      />,
    );
    expect(screen.getByRole("article", { name: "Getting started" })).toBeTruthy();
    expect(screen.getByText("All done")).toBeTruthy();
    expect(screen.getByText("3 of 3")).toBeTruthy();
    const bar = screen.getByRole("progressbar", { name: "Getting started progress" });
    expect(bar.getAttribute("aria-valuetext")).toBe("3 of 3 complete");
  });
});

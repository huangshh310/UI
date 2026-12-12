import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProgressTracker } from "../../index.js";
import type { ProgressTrackerStep } from "../../index.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const STEPS: ProgressTrackerStep[] = [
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
    render(<ProgressTracker steps={STEPS} />);

    expect(screen.getByRole("region", { name: /上手进度/ })).toBeTruthy();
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
    render(<ProgressTracker steps={STEPS} onToggle={onToggle} />);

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

    render(<ProgressTracker steps={STEPS} autoPlay intervalMs={900} onComplete={onComplete} />);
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
    render(<ProgressTracker steps={STEPS} />);

    expect(document.querySelector('[data-slot="progress-tracker-bar"]')?.className).toContain(
      "bg-info",
    );
    expect(screen.queryByText("全部完成")).toBeNull();
    const pending = screen.getByText("邀请一位同事");
    expect(pending.querySelector("span")?.className).toContain("scale-x-0");
  });
});

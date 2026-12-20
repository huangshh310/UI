import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThinkingLoader } from "../../index.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("ThinkingLoader", () => {
  it("按指定间隔自动轮播思考阶段并在受控 phase 下固定显示目标阶段", () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <ThinkingLoader phases={["检索资料", "生成回复"]} interval={500} />,
    );
    expect(screen.getByRole("status").textContent).toContain("检索资料");

    act(() => {
      vi.advanceTimersByTime(550);
    });
    expect(screen.getByRole("status").textContent).toContain("生成回复");

    rerender(<ThinkingLoader phases={["检索资料", "生成回复"]} phase={0} />);
    expect(screen.getByRole("status").textContent).toContain("检索资料");
  });

  it("进入完成态后切换为自定义或默认完成耗时文案", () => {
    render(<ThinkingLoader done doneLabel="已思考 6 秒" surface="classic" size="sm" />);
    const status = screen.getByRole("status");
    expect(status.getAttribute("data-done")).toBe("true");
    expect(status.textContent).toContain("已思考 6 秒");
  });
});

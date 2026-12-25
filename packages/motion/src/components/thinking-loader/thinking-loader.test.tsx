/** ThinkingLoader 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThinkingLoader } from "../../index.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("ThinkingLoader", () => {
  it("非受控时按间隔自动轮播阶段并上报 onPhaseChange", () => {
    vi.useFakeTimers();
    const phases: number[] = [];
    render(
      <ThinkingLoader
        phases={["检索资料", "生成回复"]}
        interval={500}
        onPhaseChange={(phase) => phases.push(phase)}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("检索资料");
    act(() => {
      vi.advanceTimersByTime(550);
    });
    expect(screen.getByRole("status").textContent).toContain("生成回复");
    expect(phases).toEqual([1]);
  });

  it("受控 phase 只上报推进请求，显示由使用者决定", () => {
    vi.useFakeTimers();
    const phases: number[] = [];
    render(
      <ThinkingLoader
        phases={["检索资料", "生成回复"]}
        phase={0}
        interval={500}
        onPhaseChange={(phase) => phases.push(phase)}
      />,
    );
    act(() => {
      vi.advanceTimersByTime(550);
    });
    expect(phases).toEqual([1]);
    expect(screen.getByRole("status").textContent).toContain("检索资料");
  });

  it("完成态使用 elapsedSeconds 与 labels.done 生成文案", () => {
    render(
      <ThinkingLoader
        done
        elapsedSeconds={6}
        labels={{ done: (sec) => `Thought for ${sec}s` }}
        surface="classic"
        size="sm"
      />,
    );
    const status = screen.getByRole("status");
    expect(status.getAttribute("data-done")).toBe("true");
    expect(status.textContent).toContain("Thought for 6s");
  });

  it("未传 phases 时使用 labels.phases，并支持 defaultPhase", () => {
    render(<ThinkingLoader labels={{ phases: ["Planning", "Writing"] }} defaultPhase={1} />);
    expect(screen.getByRole("status").textContent).toContain("Writing");
  });

  it("支持 minimal 极简字形微光形态，默认隐藏图标并可经 showIcon 覆盖", () => {
    const { container, rerender } = render(
      <ThinkingLoader variant="minimal" phases={["思考中"]} />,
    );
    const status = screen.getByRole("status");
    expect(status.getAttribute("data-variant")).toBe("minimal");
    expect(status.querySelector("svg")).toBeNull();
    const shimmer = container.querySelector('[data-shimmer="true"]');
    expect(shimmer?.className).toContain("bg-clip-text");

    rerender(<ThinkingLoader variant="minimal" showIcon done elapsedSeconds={3} />);
    expect(screen.getByRole("status").querySelector("svg")).toBeTruthy();
    expect(container.querySelector('[title="已思考 3 秒"]')?.getAttribute("data-shimmer")).toBe(
      "false",
    );
  });
});

/**
 * FlowBuilder 的运行规约：status 驱动标签与计时、路径淡出、Run/Stop 与失败汇总。
 */
import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FlowBuilder, type FlowStatusMap } from "../../index.js";
import { FLOW_STEPS, FLOW_TEMPLATES, cardOf } from "./flow-builder.test.fixture.js";

describe("FlowBuilder 运行", () => {
  it("status 驱动标签、计时、路径淡出与底部汇总", () => {
    vi.useFakeTimers();
    const status: FlowStatusMap = {
      signup: "done",
      research: "running",
      enterprise: "skipped",
    };
    const { container, rerender } = render(
      <FlowBuilder defaultSteps={FLOW_STEPS} status={status} onRun={() => {}} />,
    );
    expect(cardOf(container, "signup").textContent).toContain("Passed");
    expect(cardOf(container, "research").textContent).toContain("Running");
    expect(cardOf(container, "ping").textContent).toContain("Skipped");
    expect(
      container.querySelector("[data-slot='flow-builder-lane'][data-skipped='true']"),
    ).toBeTruthy();
    expect(screen.getAllByText("Running").length).toBe(2);
    expect(container.querySelector("[data-slot='flow-builder-foot']")?.textContent).toBe(
      "RunningResearch the company",
    );
    // 运行 600ms 后结束该步：耗时被测量并保留
    act(() => {
      vi.advanceTimersByTime(600);
    });
    rerender(
      <FlowBuilder
        defaultSteps={FLOW_STEPS}
        status={{ signup: "done", research: "done", enterprise: "skipped" }}
        onRun={() => {}}
      />,
    );
    expect(cardOf(container, "research").textContent).toContain("0.6s");
    expect(screen.getAllByText("Passed").length).toBe(3);
    expect(screen.getByText("2 steps ran")).toBeTruthy();
    rerender(<FlowBuilder defaultSteps={FLOW_STEPS} />);
    expect(cardOf(container, "research").textContent).not.toContain("0.6s");
  });

  it("Run test 需要 onRun 且至少两步；运行中切换为 Stop", async () => {
    const user = userEvent.setup();
    const onRun = vi.fn<() => void>();
    const onStop = vi.fn<() => void>();
    const { rerender } = render(
      <FlowBuilder steps={[FLOW_STEPS[0]!]} onRun={onRun} onStop={onStop} />,
    );
    const run = screen.getByRole("button", { name: "Run test" });
    expect((run as HTMLButtonElement).disabled).toBe(true);
    rerender(<FlowBuilder steps={FLOW_STEPS} onRun={onRun} onStop={onStop} />);
    expect((run as HTMLButtonElement).disabled).toBe(false);
    await user.click(run);
    expect(onRun).toHaveBeenCalledTimes(1);
    rerender(
      <FlowBuilder
        steps={FLOW_STEPS}
        templates={FLOW_TEMPLATES}
        status={{ research: "running" }}
        onRun={onRun}
        onStop={onStop}
      />,
    );
    const stop = screen.getByRole("button", { name: "Stop" });
    const step = screen.getByRole("button", { name: /^Research the company/ });
    await user.click(step);
    expect(screen.queryByRole("button", { name: /^Delete / })).toBeNull();
    await user.keyboard("{Backspace}");
    expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
    const add = screen.getByRole("button", { name: "Add a step after New signup" });
    await user.click(add);
    expect(screen.queryByRole("menu")).toBeNull();
    await user.click(stop);
    expect(onStop).toHaveBeenCalledTimes(1);
  });

  it("失败状态汇总为 Failed，failed 步骤标签读出 Failed", () => {
    const { container } = render(
      <FlowBuilder defaultSteps={FLOW_STEPS} status={{ signup: "done", research: "failed" }} />,
    );
    expect(cardOf(container, "research").textContent).toContain("Failed");
    expect(screen.getAllByText("Failed").length).toBe(2);
    expect(screen.getByText("1 of 6 failed")).toBeTruthy();
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiAgentPlan, type AiPlanStep } from "../../index.js";

afterEach(cleanup);

const STEPS: AiPlanStep[] = [
  { id: "p1", title: "检索实况", tool: "weather", duration: 400, status: "completed" },
  { id: "p2", title: "筛选目标", detail: "按评分排序", tool: "rank", status: "running" },
  { id: "p3", title: "生成报告", status: "pending" },
];

interface PlanApiItem {
  key: string;
  label: string;
  runner?: string;
  elapsed?: number;
  state: "completed" | "running" | "pending";
}

describe("AiAgentPlan", () => {
  it("渲染使用者提供的数据并按回调渲染推进/重置按钮，未提供时不渲染", async () => {
    const user = userEvent.setup();
    const onStepAdvance = vi.fn<(done: number, total: number) => void>();
    const onReset = vi.fn<() => void>();

    const { rerender } = render(<AiAgentPlan data={STEPS} />);
    expect(screen.getByText(/1 \/ 3 步/)).toBeTruthy();
    expect(screen.getByText("400ms")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "推进下一步" })).toBeNull();

    rerender(<AiAgentPlan data={STEPS} onStepAdvance={onStepAdvance} onReset={onReset} />);
    await user.click(screen.getByRole("button", { name: "推进下一步" }));
    expect(onStepAdvance).toHaveBeenCalledWith(1, 3);

    const allDone = STEPS.map((step): AiPlanStep => ({ ...step, status: "completed" }));
    rerender(<AiAgentPlan data={allDone} onStepAdvance={onStepAdvance} onReset={onReset} />);
    await user.click(screen.getByRole("button", { name: "重置计划" }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("支持 timeline 变体、受控与非受控步骤选中事件", async () => {
    const user = userEvent.setup();
    const onStepSelect = vi.fn<(step: AiPlanStep) => void>();
    const onSelectedStepIdChange = vi.fn<(id: string) => void>();

    const { container, rerender } = render(
      <AiAgentPlan
        variant="timeline"
        subtitle="Agent · Autonomous"
        data={[
          { id: "1", title: "拉取依赖图", status: "completed", duration: "0.3s" },
          { id: "2", title: "执行回归测试", status: "failed", tool: "vitest" },
          { id: "3", title: "跳过缓存预热", status: "skipped" },
        ]}
        defaultSelectedStepId="1"
        onSelectedStepIdChange={onSelectedStepIdChange}
        onStepSelect={onStepSelect}
      />,
    );

    expect(container.querySelector('[data-variant="timeline"]')).toBeTruthy();
    expect(screen.getByText("Agent · Autonomous")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /执行回归测试/ }));
    expect(onSelectedStepIdChange).toHaveBeenCalledWith("2");
    expect(onStepSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "2" }));
    expect(screen.getByRole("button", { name: /执行回归测试/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );

    rerender(
      <AiAgentPlan
        variant="timeline"
        data={STEPS}
        selectedStepId="p1"
        onSelectedStepIdChange={onSelectedStepIdChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: /筛选目标/ }));
    expect(onSelectedStepIdChange).toHaveBeenCalledWith("p2");
    expect(screen.getByRole("button", { name: /检索实况/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("通过 adapter 转换数据并覆盖 labels 与 formatValue", () => {
    const payload: PlanApiItem[] = [
      { key: "k1", label: "Fetch data", runner: "http", elapsed: 1500, state: "completed" },
      { key: "k2", label: "Build index", state: "running" },
    ];
    render(
      <AiAgentPlan
        title="Release Plan"
        data={payload}
        adapter={(list: PlanApiItem[]) =>
          list.map((item) => ({
            id: item.key,
            title: item.label,
            tool: item.runner,
            duration: item.elapsed,
            status: item.state,
          }))
        }
        formatValue={(ms) => `${ms} ms`}
        labels={{
          progressSummary: (done, total, pct) => `${done}/${total} (${pct}%)`,
        }}
      />,
    );
    expect(screen.getByText("1/2 (50%)")).toBeTruthy();
    expect(screen.getByText("1500 ms")).toBeTruthy();
  });

  it("缺失数据进入空态，支持 loading / error 与重试、刷新回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const onRefresh = vi.fn<() => void>();

    const { rerender } = render(
      <AiAgentPlan title="执行计划" labels={{ empty: "等待规划生成" }} />,
    );
    expect(screen.getByText("执行计划")).toBeTruthy();
    expect(screen.getByText("等待规划生成")).toBeTruthy();

    rerender(<AiAgentPlan title="执行计划" status="loading" onRefresh={onRefresh} />);
    expect(document.querySelector('[data-slot="ai-agent-plan"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByRole("button", { name: "刷新计划" }).hasAttribute("disabled")).toBe(true);

    rerender(
      <AiAgentPlan
        title="执行计划"
        status="error"
        error="规划服务超时"
        onRetry={onRetry}
        onRefresh={onRefresh}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("规划服务超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    await user.click(screen.getByRole("button", { name: "刷新计划" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });
});

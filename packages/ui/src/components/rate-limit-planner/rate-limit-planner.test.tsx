import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RateLimitPlanner, type PlannedRun } from "../../index.js";

afterEach(cleanup);

const DEMO_RUNS: PlannedRun[] = [
  { id: "triage", name: "收件箱分诊", start: 480, peak: 46_000, rise: 30, halfLife: 45 },
  { id: "research", name: "线索调研", start: 920, peak: 82_000, rise: 60, halfLife: 90 },
  { id: "report", name: "报告生成", start: 930, peak: 74_000, rise: 40, halfLife: 60 },
  { id: "review", name: "代码评审", start: 1110, peak: 36_000, rise: 30, halfLife: 45 },
];

describe("RateLimitPlanner", () => {
  it("渲染超限状态徽标、悬停预演曲线、一键移动、错峰排期与单步撤销", () => {
    const snapshots: PlannedRun[][] = [];
    const { container } = render(
      <RateLimitPlanner
        defaultRuns={DEMO_RUNS}
        limit={120_000}
        buffer={0.8}
        startHour={6}
        now={630}
        checkpoint={{ at: 1380, label: "夜间批处理" }}
        onRunsChange={(next) => snapshots.push(next)}
      />,
    );

    const badge = screen.getByTestId("rate-limit-badge");
    expect(badge.getAttribute("data-state")).toBe("over");

    const spreadBtn = screen.getByRole("button", { name: "错峰排期" });
    fireEvent.pointerEnter(spreadBtn);
    expect(container.querySelector('[data-slot="rate-limit-planner-preview-curve"]')).toBeTruthy();
    fireEvent.pointerLeave(spreadBtn);
    expect(container.querySelector('[data-slot="rate-limit-planner-preview-curve"]')).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /^移至 / }));
    expect(snapshots.length).toBeGreaterThan(0);
    expect(badge.getAttribute("data-state")).not.toBe("over");

    const undoBtn = screen.getByRole("button", { name: "撤销" });
    fireEvent.click(undoBtn);
    expect(badge.getAttribute("data-state")).toBe("over");

    fireEvent.click(spreadBtn);
    expect(badge.getAttribute("data-state")).not.toBe("over");
  });

  it("支持键盘移动滑块、锁定任务、设置弹层编辑参数、时间窗钳制及添加/删除任务", () => {
    render(
      <RateLimitPlanner
        surface="classic"
        defaultRuns={[
          DEMO_RUNS[0]!,
          { ...DEMO_RUNS[1]!, window: [900, 960] },
          DEMO_RUNS[2]!,
          DEMO_RUNS[3]!,
        ]}
        limit={120_000}
        startHour={6}
        now={630}
        pinnable
      />,
    );

    expect(screen.getByRole("slider", { name: "收件箱分诊" }).getAttribute("aria-disabled")).toBe(
      "true",
    );

    const researchSlider = screen.getByRole("slider", { name: "线索调研" });
    fireEvent.keyDown(researchSlider, { key: "End" });
    expect(Number(researchSlider.getAttribute("aria-valuenow"))).toBe(600);

    fireEvent.click(screen.getByRole("button", { name: "锁定 线索调研" }));
    expect(researchSlider.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "解锁 线索调研" }));
    expect(researchSlider.getAttribute("aria-disabled")).toBeNull();

    fireEvent.keyDown(researchSlider, { key: "Enter" });
    expect(screen.getByRole("dialog", { name: "编辑 线索调研" })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("名称"), { target: { value: "深度客户调研" } });
    fireEvent.click(screen.getByRole("button", { name: "完成" }));
    expect(screen.getByRole("slider", { name: "深度客户调研" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "添加任务" }));
    expect(screen.getByRole("dialog", { name: /编辑 新任务/ })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "完成" }));

    fireEvent.click(screen.getByRole("button", { name: "移除 代码评审" }));
    expect(screen.queryByRole("slider", { name: "代码评审" })).toBeNull();
  });

  it("支持多配额池跨池分流、多维度切换、工作日/周末切换与限额倍率扩容模拟", () => {
    const runs: PlannedRun[] = [
      {
        id: "r1",
        name: "线索深研",
        start: 880,
        peak: 82_000,
        rpm: 110,
        concurrency: 16,
        rise: 50,
        halfLife: 80,
        pool: "a",
        days: "weekdays",
        pinned: true,
      },
      {
        id: "r2",
        name: "日报批生成",
        start: 920,
        peak: 74_000,
        rpm: 95,
        concurrency: 14,
        rise: 35,
        halfLife: 60,
        pool: "a",
        days: "weekdays",
        priority: "low",
      },
      { id: "we", name: "周末归档", start: 720, peak: 50_000, pool: "a", days: "weekend" },
    ];
    const actual = [4_000, 12_000, 32_000, 20_000];

    render(
      <RateLimitPlanner
        defaultRuns={runs}
        limit={120_000}
        startHour={6}
        now={630}
        actual={actual}
        pools={[
          { id: "a", label: "Anthropic 池", limit: 120_000 },
          { id: "b", label: "OpenAI 备用池", limit: 160_000 },
        ]}
        metrics={{ tpm: { limit: 120_000 }, rpm: { limit: 140 }, concurrency: { limit: 24 } }}
        blackoutWindows={[{ start: 570, end: 660, label: "早高峰" }]}
        limitSchedule={[
          { from: 360, limit: 120_000 },
          { from: 1260, limit: 160_000 },
        ]}
        capacityScales={[1, 1.5, 2]}
        costPerMillionTokens={3.5}
      />,
    );

    const verdict = screen.getByTestId("rate-limit-verdict").textContent ?? "";
    expect(verdict).not.toContain("与计划高于计划");
    expect(screen.getByText(/预估 \$/)).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /^RPM/ }));
    expect(screen.getByTestId("rate-limit-badge").getAttribute("data-state")).toBe("over");

    fireEvent.click(screen.getByRole("button", { name: /^TPM/ }));
    fireEvent.click(screen.getByRole("button", { name: "1.5×" }));
    expect(screen.getByTestId("rate-limit-badge").getAttribute("data-state")).not.toBe("over");

    fireEvent.click(screen.getByRole("button", { name: "1×" }));
    fireEvent.click(screen.getByRole("button", { name: "转至 OpenAI 备用池" }));
    expect(screen.getByTestId("rate-limit-badge").getAttribute("data-state")).not.toBe("over");

    fireEvent.click(screen.getByRole("button", { name: "周末" }));
    expect(screen.getByRole("slider", { name: "周末归档" })).toBeTruthy();
    expect(screen.queryByRole("slider", { name: "线索深研" })).toBeNull();
  });
});

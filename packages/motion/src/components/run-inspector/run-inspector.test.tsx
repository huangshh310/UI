import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RunInspector, type RunInspectorData } from "../../index.js";

afterEach(cleanup);

const INSPECTOR_DATA: RunInspectorData = {
  title: "周五前上线新版定价页",
  now: 45_000,
  run: {
    id: "orch",
    name: "总控编排",
    kind: "agent",
    model: "Opus 5.5",
    status: "running",
    start: 0,
    task: "拆解定价页上线任务并协调调研、文案与研发",
    children: [
      {
        id: "plan-1",
        name: "规划发布路径",
        kind: "llm",
        model: "Opus 5.5",
        status: "done",
        start: 0,
        end: 6_900,
        tokensIn: 8_000,
        tokensOut: 4_000,
        cost: 0.12,
        input: "拆分新版定价页上线目标为调研、文案与工程三路任务",
        output: "已分配 3 名子智能体并行执行",
      },
      {
        id: "res",
        name: "竞品调研",
        kind: "agent",
        model: "Sonnet 5.5",
        status: "done",
        start: 7_000,
        end: 37_000,
        task: "对比五家主流竞品套餐梯度",
        children: [
          {
            id: "c-search",
            name: "检索定价方案",
            kind: "tool",
            tool: "web_search",
            icon: "search",
            status: "done",
            start: 7_000,
            end: 12_400,
            tokensIn: 12_000,
            tokensOut: 8_000,
            cost: 0.05,
            args: '{ query: "enterprise pricing tiers" }',
            result: "提取 5 家竞品席位与用量计费对比表",
          },
        ],
      },
      {
        id: "coder",
        name: "工程研发",
        kind: "agent",
        model: "GPT-6 Sol",
        status: "running",
        start: 10_000,
        task: "构建定价页并接通结账测试",
        children: [
          {
            id: "cd-1",
            name: "创建功能分支",
            kind: "tool",
            tool: "git_branch",
            status: "done",
            start: 10_000,
            end: 12_100,
            cost: 0.01,
          },
          {
            id: "cd-2",
            name: "编写定价页组件",
            kind: "llm",
            model: "GPT-6 Sol",
            status: "done",
            start: 12_200,
            end: 32_200,
            tokensIn: 20_000,
            tokensOut: 10_000,
            cost: 0.14,
          },
          {
            id: "cd-3",
            name: "同步价格档位",
            kind: "tool",
            tool: "billing_sync",
            status: "done",
            start: 32_300,
            end: 35_300,
            cost: 0.01,
          },
          {
            id: "cd-4",
            name: "运行结账测试",
            kind: "tool",
            tool: "run_tests",
            status: "failed",
            start: 35_400,
            end: 43_800,
            cost: 0.02,
            args: '{ command: "pnpm test checkout" }',
            error: "14 条结账用例中 2 条失败：席位折扣码未生效",
          },
          {
            id: "cd-5",
            name: "修复折扣码计算",
            kind: "llm",
            model: "GPT-6 Sol",
            status: "running",
            start: 43_900,
            cost: 0.03,
          },
        ],
      },
    ],
  },
  supervisor: {
    id: "sup",
    name: "巡检守卫",
    kind: "agent",
    model: "Haiku 5.5",
    status: "running",
    start: 0,
    task: "实时监测预算、报错与合入风控",
    children: [
      {
        id: "sup-1",
        name: "校验预算上限",
        kind: "tool",
        tool: "budget_check",
        icon: "shield",
        status: "done",
        start: 1_000,
        end: 3_400,
        cost: 0.004,
      },
    ],
  },
};

describe("RunInspector", () => {
  it("汇总全树六项指标并高亮错误数，点击智能体卡片切换局部作用域", () => {
    const { container } = render(<RunInspector data={INSPECTOR_DATA} />);

    expect(screen.getByText("周五前上线新版定价页")).toBeTruthy();
    expect(screen.getByText("4 名智能体")).toBeTruthy();
    expect(container.querySelector('[data-ri-metric="errors"]')?.getAttribute("data-bad")).toBe(
      "true",
    );

    fireEvent.click(container.querySelector('[data-ri-pick="res"]') as HTMLElement);
    expect(container.querySelector("[data-ri-summary]")?.getAttribute("aria-label")).toBe(
      "竞品调研",
    );
    expect(container.querySelector('[data-ri-metric="errors"]')?.textContent).toBe("0");

    fireEvent.click(container.querySelector('[data-ri-pick="res"]') as HTMLElement);
    expect(container.querySelector("[data-ri-summary]")?.getAttribute("aria-label")).toBe(
      "全量运行汇总",
    );
  });

  it("点击失败调用行展开内联错误详情并支持 Escape 关闭，支持溢出展开与分支折叠", () => {
    const { container } = render(<RunInspector data={INSPECTOR_DATA} />);

    const failedRow = container.querySelector('[data-ri-call="cd-4"]') as HTMLElement;
    fireEvent.click(failedRow);
    expect(screen.getByText("14 条结账用例中 2 条失败：席位折扣码未生效")).toBeTruthy();

    fireEvent.keyDown(failedRow, { key: "Escape" });
    expect(screen.queryByText("14 条结账用例中 2 条失败：席位折扣码未生效")).toBeNull();

    fireEvent.click(container.querySelector("[data-ri-more]") as HTMLElement);
    expect(screen.getByText("修复折扣码计算")).toBeTruthy();

    fireEvent.click(container.querySelector("[data-ri-fold]") as HTMLElement);
    expect(container.querySelector("[data-ri-children]")).toBeNull();
  });

  it("支持 adapter 外部数据转换与错误重试回调", () => {
    let retries = 0;
    const { rerender } = render(
      <RunInspector data={{ payload: INSPECTOR_DATA }} adapter={(raw) => raw.payload} />,
    );
    expect(screen.getByText("巡检守卫")).toBeTruthy();

    rerender(
      <RunInspector
        data={{ payload: INSPECTOR_DATA }}
        adapter={(raw) => raw.payload}
        status="error"
        onRetry={() => {
          retries += 1;
        }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toBe(1);
  });

  it("开启 live 后随内部时钟推进耗时与调用轨迹，并在展开详情时暂停", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(
        <RunInspector data={INSPECTOR_DATA} live loop={false} speed={2} />,
      );
      const durationBefore = container.querySelector('[data-ri-metric="duration"]')?.textContent;

      act(() => {
        vi.advanceTimersByTime(3_000);
      });
      const durationAfter = container.querySelector('[data-ri-metric="duration"]')?.textContent;
      expect(durationAfter).not.toBe(durationBefore);

      const firstCall = container.querySelector('[data-ri-call="plan-1"]') as HTMLElement;
      fireEvent.click(firstCall);
      const pausedDuration = container.querySelector('[data-ri-metric="duration"]')?.textContent;
      act(() => {
        vi.advanceTimersByTime(2_400);
      });
      expect(container.querySelector('[data-ri-metric="duration"]')?.textContent).toBe(
        pausedDuration,
      );
    } finally {
      vi.useRealTimers();
    }
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PlanVsActual, type PlanVsActualItem, type PlanVsActualProps } from "../../index.js";

const steps = [
  { id: "brief", title: "阅读需求", plan: 20_000, start: 0, end: 16_000, cost: 0.1 },
  { id: "copy", title: "撰写文案", plan: 40_000, deps: ["brief"], start: 17_000, end: 69_000 },
  { id: "code", title: "实现页面", plan: 60_000, deps: ["brief"], start: 17_000, cost: 0.47 },
  { id: "ship", title: "发布", plan: 15_000, deps: ["copy", "code"], planCost: 0.2 },
] as const satisfies readonly PlanVsActualItem[];

afterEach(cleanup);

describe("PlanVsActual", () => {
  it("并行步骤取最晚完成时间，运行超时时同步推迟后续步骤", () => {
    const { rerender } = render(<PlanVsActual data={steps} now={70_000} />);
    expect(screen.getByText("计划 1:35")).toBeTruthy();
    expect(screen.getByText("预计 1:32")).toBeTruthy();
    expect(screen.getByRole("listitem", { name: /发布.*预计 1:17 开始/ })).toBeTruthy();
    expect(screen.getByRole("listitem", { name: /阅读需求.*0:16.*提前 4s/ })).toBeTruthy();
    expect(screen.getByRole("listitem", { name: /撰写文案.*0:52.*超时 12s/ })).toBeTruthy();

    rerender(<PlanVsActual data={steps} now={102_000} />);
    expect(screen.getByText("预计 1:57")).toBeTruthy();
    expect(screen.getByText("+22s 落后")).toBeTruthy();
    expect(screen.getByRole("listitem", { name: /实现页面.*运行中.*1:25.*超时 25s/ })).toBeTruthy();
    expect(screen.getByRole("listitem", { name: /发布.*预计 1:42 开始/ })).toBeTruthy();
  });

  it("等待中的起点不早于当前时间，完成后使用最后一个真实结束时间", () => {
    const draft = { id: "draft", title: "起草", plan: 10_000 };
    const { rerender } = render(<PlanVsActual data={[draft]} now={4_000} />);
    expect(screen.getByRole("listitem", { name: /起草.*预计 0:04 开始/ })).toBeTruthy();
    expect(screen.getByText("预计 0:14")).toBeTruthy();
    rerender(<PlanVsActual data={[{ ...draft, start: 4_000, end: 9_000 }]} now={20_000} />);
    expect(screen.getByText("实际 0:09")).toBeTruthy();
    expect(screen.getByText("−1s 提前")).toBeTruthy();
    expect(screen.queryByText("费用")).toBeNull();
  });

  it("按 Tab 或悬停查看步骤费用与直接依赖，移出时恢复键盘焦点的详情", async () => {
    const user = userEvent.setup();
    render(<PlanVsActual data={steps} now={80_000} />);
    const brief = screen.getByRole("listitem", {
      name: /阅读需求/,
      description: /后续.*撰写文案.*实现页面/,
    });
    const code = screen.getByRole("listitem", {
      name: /实现页面/,
      description: /依赖.*阅读需求.*后续.*发布/,
    });
    expect(screen.queryByText("$0.47")).toBeNull();
    await user.tab();
    expect(document.activeElement).toBe(brief);
    expect(screen.getByText("$0.10")).toBeTruthy();
    await user.hover(code);
    expect(screen.getByText("$0.47")).toBeTruthy();
    expect(screen.queryByText("$0.10")).toBeNull();
    await user.unhover(code);
    expect(screen.getByText("$0.10")).toBeTruthy();
    await user.tab({ shift: true });
    expect(screen.queryByText("$0.10")).toBeNull();
  });

  it("自定义时间和费用格式用于汇总、行和终点，保留显式零费用", async () => {
    const ref = createRef<HTMLElement>();
    const props: PlanVsActualProps = {
      data: [
        { id: "a", title: "索引", plan: 500, cost: 0, planCost: 0.05, start: 0, end: 500 },
        { id: "b", title: "查询", plan: 300, cost: 0.3, planCost: 0.15, deps: ["a"] },
      ],
      now: 500,
      task: "整理资料",
      title: "任务进度",
      surface: "classic",
      formatTime: (ms) => `${ms} 毫秒`,
      formatCost: (usd) => `${Math.round(usd * 100)} 美分`,
    };
    render(<PlanVsActual {...props} ref={ref} />);
    expect(screen.getByRole("region", { name: "任务进度" })).toBe(ref.current);
    expect(screen.getByText("整理资料")).toBeTruthy();
    expect(screen.getByText("计划 800 毫秒")).toBeTruthy();
    expect(screen.getByText("预计 800 毫秒")).toBeTruthy();
    expect(screen.getByRole("listitem", { name: /索引.*500 毫秒/ })).toBeTruthy();
    expect(ref.current?.textContent).toContain("30 美分 / 20 美分");
    await userEvent.tab();
    expect(screen.getByText("0 美分")).toBeTruthy();
  });

  it("没有步骤时不显示虚构的进度和预计时间", () => {
    render(<PlanVsActual data={[]} now={0} />);
    expect(screen.getByText("暂无步骤")).toBeTruthy();
    expect(screen.queryByRole("listitem")).toBeNull();
    expect(screen.queryByText(/预计/)).toBeNull();
  });

  it("未提供 data 时进入空态，标题保持可见", () => {
    render(<PlanVsActual now={0} title="任务进度" />);
    expect(screen.getByRole("region", { name: "任务进度" }).getAttribute("data-status")).toBe(
      "empty",
    );
    expect(screen.getByText("暂无步骤")).toBeTruthy();
  });

  it("adapter 把自有接口结构转换为步骤数据", () => {
    interface JobStage {
      key: string;
      name: string;
      budgetSec: number;
      startedSec?: number;
      finishedSec?: number;
    }
    const stages: JobStage[] = [
      { key: "fetch", name: "拉取代码", budgetSec: 10, startedSec: 0, finishedSec: 8 },
      { key: "build", name: "构建", budgetSec: 30 },
    ];
    render(
      <PlanVsActual
        data={stages}
        adapter={(rows: JobStage[]) =>
          rows.map((row, index) => ({
            id: row.key,
            title: row.name,
            plan: row.budgetSec * 1000,
            deps: index > 0 ? [rows[index - 1]!.key] : undefined,
            start: row.startedSec === undefined ? undefined : row.startedSec * 1000,
            end: row.finishedSec === undefined ? undefined : row.finishedSec * 1000,
          }))
        }
        now={8_000}
      />,
    );
    expect(screen.getByRole("listitem", { name: /拉取代码.*已完成.*0:08.*提前 2s/ })).toBeTruthy();
    expect(screen.getByRole("listitem", { name: /构建.*预计 0:08 开始/ })).toBeTruthy();
  });

  it("加载态标记 aria-busy 并隐藏汇总，错误态可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<PlanVsActual status="loading" data={steps} now={70_000} />);
    const region = screen.getByRole("region", { name: "计划与实际" });
    expect(region.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("加载中")).toBeTruthy();
    expect(screen.queryByRole("listitem")).toBeNull();
    expect(screen.queryByText(/^时间/)).toBeNull();

    rerender(<PlanVsActual status="error" error="排期服务超时" onRetry={onRetry} now={0} />);
    expect(screen.getByRole("alert").textContent).toContain("排期服务超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("labels 覆盖标题、汇总、页脚、空态与读屏描述文案", () => {
    const labels = {
      title: "Plan vs actual",
      behind: (difference: string) => `${difference} behind`,
      planned: (time: string) => `Planned ${time}`,
      expected: (time: string) => `ETA ${time}`,
      stepPlan: (time: string) => `planned ${time}`,
      stepRunning: (elapsed: string) => `running for ${elapsed}`,
      separator: "; ",
    };
    const { rerender } = render(<PlanVsActual data={steps} now={102_000} labels={labels} />);
    expect(screen.getByRole("region", { name: "Plan vs actual" })).toBeTruthy();
    expect(screen.getByText("22s behind")).toBeTruthy();
    expect(screen.getByText("Planned 1:35")).toBeTruthy();
    expect(screen.getByText("ETA 1:57")).toBeTruthy();
    expect(
      screen.getByRole("listitem", {
        name: "实现页面; planned 1:00; running for 1:25; 超时 25s; 费用 $0.47",
      }),
    ).toBeTruthy();

    rerender(<PlanVsActual data={[]} now={0} labels={{ empty: "No steps yet" }} />);
    expect(screen.getByText("No steps yet")).toBeTruthy();
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentUsageScreen,
  type AgentUsageAllocationItem,
  type AgentUsageBreakdownTab,
  type AgentUsageScreenData,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_USAGE_DATA: AgentUsageScreenData = {
  title: "智能体费用与预算监测",
  billingCycleLabel: "2026 年 4 月",
  budget: {
    monthlyLimit: 1200,
    currentSpend: 742.5,
    projectedSpend: 1368,
    elapsedDays: 16,
    totalDays: 30,
  },
  dailySeries: [
    { id: "d1", dateLabel: "04-01", dailySpend: 42, cumulativeSpend: 42 },
    { id: "d8", dateLabel: "04-08", dailySpend: 48, cumulativeSpend: 368 },
    { id: "d16", dateLabel: "04-16", dailySpend: 52.5, cumulativeSpend: 742.5 },
    { id: "d30", dateLabel: "04-30", dailySpend: 45, cumulativeSpend: 1368, isProjected: true },
  ],
  byProject: [
    {
      id: "proj-ops",
      name: "运维排障助手",
      meta: "SRE 值班组",
      tone: "primary",
      runs: 4820,
      spend: 428.4,
      sharePercent: 57.7,
    },
    {
      id: "proj-qa",
      name: "回归测试巡检",
      meta: "质量工程组",
      tone: "success",
      runs: 2640,
      spend: 314.1,
      sharePercent: 42.3,
    },
  ],
  byModel: [
    {
      id: "nova-4",
      name: "Nova-4",
      meta: "旗舰通用推理",
      tone: "primary",
      runs: 3680,
      spend: 546.2,
      sharePercent: 73.6,
    },
    {
      id: "nova-mini",
      name: "Nova-Mini",
      meta: "高速轻量路由",
      tone: "success",
      runs: 3780,
      spend: 196.3,
      sharePercent: 26.4,
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Ops", monogram: "N" },
  navItems: [{ id: "usage", label: "费用预算" }],
};

describe("AgentUsageScreen", () => {
  it("支持自然语言预测预警展示、项目/模型分摊切换与调整月度预算上限", async () => {
    const user = userEvent.setup();
    const onBreakdownTabChange = vi.fn<(tab: AgentUsageBreakdownTab) => void>();
    const onUpdateBudget = vi.fn<(nextLimit: number) => void>();
    const onSelectAllocation =
      vi.fn<(item: AgentUsageAllocationItem, dimension: AgentUsageBreakdownTab) => void>();

    render(
      <AgentUsageScreen
        data={SAMPLE_USAGE_DATA}
        onBreakdownTabChange={onBreakdownTabChange}
        onUpdateBudget={onUpdateBudget}
        onSelectAllocation={onSelectAllocation}
      />,
    );

    expect(screen.getByText("超支预警")).toBeTruthy();
    expect(screen.getByText("运维排障助手")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "按模型（By Model）" }));
    expect(onBreakdownTabChange).toHaveBeenCalledWith("model");
    expect(screen.getByText("Nova-4")).toBeTruthy();
    expect(screen.getByText("Nova-Mini")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "选中分摊条目「Nova-4」" }));
    expect(onSelectAllocation).toHaveBeenCalledWith(
      expect.objectContaining({ id: "nova-4", name: "Nova-4" }),
      "model",
    );

    await user.click(screen.getByRole("button", { name: "调整预算上限" }));
    const input = screen.getByLabelText(/新月度预算上限/);
    await user.clear(input);
    await user.type(input, "1800");
    await user.click(screen.getByRole("button", { name: "确认更新" }));
    expect(onUpdateBudget).toHaveBeenCalledWith(1800);
    expect(screen.getByText("预算充裕")).toBeTruthy();
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentUsageScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "自定义预算监测页",
          cap: 900,
          spent: 380,
          est: 760,
          day: 15,
          days: 30,
          series: [{ key: "d1", day: "04-15", inc: 25, total: 380 }],
          projects: [{ key: "p1", label: "文档检索助手", runs: 920, fee: 380, pct: 100 }],
          models: [{ key: "nova-mini", label: "Nova-Mini", runs: 920, fee: 380, pct: 100 }],
        }}
        adapter={(raw: {
          heading: string;
          cap: number;
          spent: number;
          est: number;
          day: number;
          days: number;
          series: { key: string; day: string; inc: number; total: number }[];
          projects: { key: string; label: string; runs: number; fee: number; pct: number }[];
          models: { key: string; label: string; runs: number; fee: number; pct: number }[];
        }) => ({
          title: raw.heading,
          budget: {
            monthlyLimit: raw.cap,
            currentSpend: raw.spent,
            projectedSpend: raw.est,
            elapsedDays: raw.day,
            totalDays: raw.days,
          },
          dailySeries: raw.series.map((item) => ({
            id: item.key,
            dateLabel: item.day,
            dailySpend: item.inc,
            cumulativeSpend: item.total,
          })),
          byProject: raw.projects.map((item) => ({
            id: item.key,
            name: item.label,
            runs: item.runs,
            spend: item.fee,
            sharePercent: item.pct,
          })),
          byModel: raw.models.map((item) => ({
            id: item.key,
            name: item.label,
            runs: item.runs,
            spend: item.fee,
            sharePercent: item.pct,
          })),
        })}
        labels={{ breakdownHeading: "团队分摊账单" }}
      />,
    );

    expect(screen.getByText("Nova Ops")).toBeTruthy();
    expect(screen.getByText("自定义预算监测页")).toBeTruthy();
    expect(screen.getByText("团队分摊账单")).toBeTruthy();

    rerender(<AgentUsageScreen status="loading" labels={{ loading: "正在汇总费用账单" }} />);
    expect(screen.getByText("正在汇总费用账单")).toBeTruthy();

    rerender(<AgentUsageScreen status="empty" labels={{ empty: "暂无月度消费数据" }} />);
    expect(screen.getByText("暂无月度消费数据")).toBeTruthy();

    rerender(
      <AgentUsageScreen
        status="error"
        error="计费账单服务查询超时"
        onRetry={onRetry}
        labels={{ retry: "重试获取账单" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试获取账单" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentAnalyticsScreen,
  type AgentAnalyticsModelItem,
  type AgentAnalyticsModelSortKey,
  type AgentAnalyticsScreenData,
  type AgentAnalyticsSortDirection,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_AGENT_ANALYTICS_DATA: AgentAnalyticsScreenData = {
  title: "项目智能体模型用量分析",
  projectName: "ops-copilot",
  periods: [
    { id: "7d", label: "近 7 天" },
    { id: "30d", label: "近 30 天" },
  ],
  defaultPeriod: "7d",
  summary: {
    totalRuns: 14820,
    runsDeltaPercent: 12.4,
    successRate: 98.6,
    successRateDeltaPercent: 0.4,
    totalTokens: 18420000,
    tokensDeltaPercent: 16.2,
    estimatedCostUsd: 248.65,
    costDeltaPercent: -3.2,
  },
  trend: [
    {
      id: "d1",
      label: "周一",
      tokensByModel: { "nova-4": 1820000, "nova-mini": 960000, "atlas-reason": 540000 },
    },
    {
      id: "d2",
      label: "周二",
      tokensByModel: { "nova-4": 2140000, "nova-mini": 1120000, "atlas-reason": 680000 },
    },
    {
      id: "d3",
      label: "周三",
      tokensByModel: { "nova-4": 2380000, "nova-mini": 1240000, "atlas-reason": 720000 },
    },
  ],
  models: [
    {
      id: "nova-4",
      name: "Nova-4",
      tier: "旗舰通用推理",
      tone: "primary",
      calls: 6840,
      sharePercent: 46.2,
      tokens: 9640000,
      costUsd: 142.8,
      lastRunAt: "2026-04-12 16:40",
    },
    {
      id: "nova-mini",
      name: "Nova-Mini",
      tier: "低延迟轻量路由",
      tone: "success",
      calls: 5410,
      sharePercent: 36.5,
      tokens: 4920000,
      costUsd: 38.45,
      lastRunAt: "2026-04-12 16:42",
    },
    {
      id: "atlas-reason",
      name: "Atlas-Reason",
      tier: "深度链路诊断",
      tone: "warning",
      calls: 2570,
      sharePercent: 17.3,
      tokens: 3860000,
      costUsd: 67.4,
      lastRunAt: "2026-04-12 16:35",
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Ops", monogram: "N" },
  navItems: [{ id: "model-usage", label: "模型用量" }],
};

describe("AgentAnalyticsScreen", () => {
  it("支持周期切换、图例筛选模型、明细表排序与行选中", async () => {
    const user = userEvent.setup();
    const onPeriodChange = vi.fn<(periodId: string) => void>();
    const onToggleModelFilter = vi.fn<(model: AgentAnalyticsModelItem | null) => void>();
    const onSelectModel = vi.fn<(model: AgentAnalyticsModelItem) => void>();
    const onSortChange =
      vi.fn<(key: AgentAnalyticsModelSortKey, direction: AgentAnalyticsSortDirection) => void>();

    render(
      <AgentAnalyticsScreen
        data={SAMPLE_AGENT_ANALYTICS_DATA}
        onPeriodChange={onPeriodChange}
        onToggleModelFilter={onToggleModelFilter}
        onSelectModel={onSelectModel}
        onSortChange={onSortChange}
      />,
    );

    await user.selectOptions(screen.getByLabelText("统计周期"), "30d");
    expect(onPeriodChange).toHaveBeenCalledWith("30d");

    await user.click(screen.getByRole("button", { name: "高亮或筛选模型「Nova-4」曲线" }));
    expect(onToggleModelFilter).toHaveBeenCalledWith(
      expect.objectContaining({ id: "nova-4", name: "Nova-4" }),
    );
    expect(screen.getByText("已筛选：Nova-4")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "选中模型「Nova-4」" }));
    expect(onSelectModel).toHaveBeenCalledWith(
      expect.objectContaining({ id: "nova-4", name: "Nova-4" }),
    );

    await user.click(screen.getAllByRole("button", { name: "全部模型" })[0]!);
    expect(onToggleModelFilter).toHaveBeenLastCalledWith(null);
    expect(screen.getByRole("button", { name: "选中模型「Atlas-Reason」" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "估算费用" }));
    expect(onSortChange).toHaveBeenCalledWith("costUsd", "desc");
    expect(screen.getByRole("columnheader", { name: "估算费用" }).getAttribute("aria-sort")).toBe(
      "descending",
    );
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AgentAnalyticsScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "自定义模型分析视图",
          runs: 320,
          okRate: 97.5,
          tokens: 820000,
          usd: 14.5,
          items: [
            {
              key: "nova-4",
              label: "Nova-4",
              count: 320,
              pct: 100,
              tok: 820000,
              fee: 14.5,
              seen: "16:10",
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          runs: number;
          okRate: number;
          tokens: number;
          usd: number;
          items: {
            key: string;
            label: string;
            count: number;
            pct: number;
            tok: number;
            fee: number;
            seen: string;
          }[];
        }) => ({
          title: raw.heading,
          summary: {
            totalRuns: raw.runs,
            successRate: raw.okRate,
            totalTokens: raw.tokens,
            estimatedCostUsd: raw.usd,
          },
          trend: [],
          models: raw.items.map((item) => ({
            id: item.key,
            name: item.label,
            calls: item.count,
            sharePercent: item.pct,
            tokens: item.tok,
            costUsd: item.fee,
            lastRunAt: item.seen,
          })),
        })}
        labels={{ tableHeading: "模型账单明细" }}
      />,
    );

    expect(screen.getByText("Nova Ops")).toBeTruthy();
    expect(screen.getByText("自定义模型分析视图")).toBeTruthy();
    expect(screen.getByText("模型账单明细")).toBeTruthy();

    rerender(<AgentAnalyticsScreen status="loading" labels={{ loading: "正在聚合模型用量" }} />);
    expect(screen.getByText("正在聚合模型用量")).toBeTruthy();

    rerender(<AgentAnalyticsScreen status="empty" labels={{ empty: "暂无模型用量统计" }} />);
    expect(screen.getByText("暂无模型用量统计")).toBeTruthy();

    rerender(
      <AgentAnalyticsScreen
        status="error"
        error="模型计量接口暂时不可用"
        onRetry={onRetry}
        labels={{ retry: "重试拉取用量" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试拉取用量" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

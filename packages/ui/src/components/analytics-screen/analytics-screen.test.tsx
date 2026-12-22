import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AnalyticsScreen,
  type AnalyticsChannelItem,
  type AnalyticsExportPayload,
  type AnalyticsProductItem,
  type AnalyticsScreenData,
  type AppShellData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_ANALYTICS_DATA: AnalyticsScreenData = {
  title: "营收与增长分析",
  periods: [
    { id: "30d", label: "近 30 天" },
    { id: "90d", label: "近 90 天" },
  ],
  defaultPeriod: "30d",
  kpis: [
    { id: "rev", label: "总营收", value: 486000, deltaPercent: 14.8, kind: "currency" },
    { id: "customers", label: "活跃客户", value: 1280, deltaPercent: 8.2, kind: "number" },
    { id: "cvr", label: "转化率", value: 4.6, deltaPercent: 0.9, kind: "percent" },
    { id: "aov", label: "客单价", value: 3796, deltaPercent: -1.3, kind: "currency" },
  ],
  channels: [
    {
      id: "direct",
      name: "官网直销",
      revenue: 268000,
      sharePercent: 55.1,
      deltaPercent: 16.4,
      orders: 412,
    },
    {
      id: "partner",
      name: "渠道合作",
      revenue: 138000,
      sharePercent: 28.4,
      deltaPercent: 11.2,
      orders: 196,
    },
  ],
  breakdown: [
    {
      id: "new",
      label: "新签订阅",
      value: 242000,
      sharePercent: 49.8,
      deltaPercent: 18.2,
      tone: "primary",
    },
    {
      id: "renew",
      label: "续约留存",
      value: 184000,
      sharePercent: 37.9,
      deltaPercent: 12.1,
      tone: "success",
    },
    {
      id: "addon",
      label: "增购扩容",
      value: 60000,
      sharePercent: 12.3,
      deltaPercent: 6.5,
      tone: "warning",
    },
  ],
  products: [
    {
      id: "prod-pro",
      name: "团队协作专业版",
      category: "订阅套餐",
      channelId: "direct",
      revenue: 214000,
      units: 320,
      conversionRate: 5.4,
      growthPercent: 19.2,
    },
    {
      id: "prod-ent",
      name: "企业私有部署版",
      category: "企业方案",
      channelId: "partner",
      revenue: 168000,
      units: 42,
      conversionRate: 3.1,
      growthPercent: 12.5,
    },
  ],
  weeklyTrend: [
    { id: "w1", week: "W1", revenue: 108000, previousRevenue: 94000 },
    { id: "w2", week: "W2", revenue: 121000, previousRevenue: 102000 },
    { id: "w3", week: "W3", revenue: 126000, previousRevenue: 111000 },
    { id: "w4", week: "W4", revenue: 131000, previousRevenue: 115000 },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "analytics", label: "营收分析" }],
};

describe("AnalyticsScreen", () => {
  it("支持周期切换、导出报表、渠道筛选、产品排序与行选中", async () => {
    const user = userEvent.setup();
    const onPeriodChange = vi.fn<(periodId: string) => void>();
    const onExportReport = vi.fn<(payload: AnalyticsExportPayload) => void>();
    const onSelectChannel = vi.fn<(channel: AnalyticsChannelItem | null) => void>();
    const onSelectProduct = vi.fn<(product: AnalyticsProductItem) => void>();

    render(
      <AnalyticsScreen
        data={SAMPLE_ANALYTICS_DATA}
        onPeriodChange={onPeriodChange}
        onExportReport={onExportReport}
        onSelectChannel={onSelectChannel}
        onSelectProduct={onSelectProduct}
      />,
    );

    await user.selectOptions(screen.getByLabelText("统计周期"), "90d");
    expect(onPeriodChange).toHaveBeenCalledWith("90d");

    await user.click(screen.getByRole("button", { name: "官网直销，营收 ¥26.8万，占比 55.1%" }));
    expect(onSelectChannel).toHaveBeenCalledWith(
      expect.objectContaining({ id: "direct", name: "官网直销" }),
    );
    expect(screen.getByText("渠道筛选：官网直销")).toBeTruthy();
    expect(screen.queryByText("企业私有部署版")).toBeNull();

    await user.click(screen.getByRole("button", { name: "导出报表" }));
    expect(onExportReport).toHaveBeenCalledWith({ period: "90d", channelId: "direct" });

    await user.click(screen.getByRole("button", { name: "选择产品「团队协作专业版」" }));
    expect(onSelectProduct).toHaveBeenCalledWith(
      expect.objectContaining({ id: "prod-pro", name: "团队协作专业版" }),
    );

    await user.click(screen.getAllByRole("button", { name: "全部渠道" })[0]!);
    expect(onSelectChannel).toHaveBeenLastCalledWith(null);
    expect(screen.getByText("企业私有部署版")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "销量" }));
    expect(screen.getByRole("columnheader", { name: "销量" }).getAttribute("aria-sort")).toBe(
      "descending",
    );
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <AnalyticsScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "季度商业分析",
          cards: [{ id: "mrr", title: "月度经常性收入", total: 192000, mom: 9.4 }],
        }}
        adapter={(raw: {
          heading: string;
          cards: { id: string; title: string; total: number; mom: number }[];
        }) => ({
          title: raw.heading,
          kpis: raw.cards.map((card) => ({
            id: card.id,
            label: card.title,
            value: card.total,
            deltaPercent: card.mom,
            kind: "currency" as const,
          })),
          channels: [],
          breakdown: [],
          products: [],
          weeklyTrend: [],
        })}
        labels={{ exportReportAction: "导出 CSV" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("季度商业分析")).toBeTruthy();
    expect(screen.getByRole("button", { name: "导出 CSV" })).toBeTruthy();

    rerender(<AnalyticsScreen status="loading" labels={{ loading: "正在汇总营收指标" }} />);
    expect(screen.getByText("正在汇总营收指标")).toBeTruthy();

    rerender(<AnalyticsScreen status="empty" labels={{ empty: "暂无营收分析数据" }} />);
    expect(screen.getByText("暂无营收分析数据")).toBeTruthy();

    rerender(
      <AnalyticsScreen
        status="error"
        error="分析仓库查询超时"
        onRetry={onRetry}
        labels={{ retry: "重试加载分析报表" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试加载分析报表" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

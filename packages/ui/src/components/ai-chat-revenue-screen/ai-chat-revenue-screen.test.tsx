import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AiChatRevenueScreen,
  type AiChatRevenueScreenData,
  type RevenueAnalysisView,
  type RevenueRegionItem,
  type RevenueYoyPoint,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_REVENUE_DATA: AiChatRevenueScreenData = {
  title: "Q3 营收深度复盘",
  subtitle: "对比去年同期周度曲线与各大区贡献结构",
  datasetLabel: "数仓实时口径",
  ranges: [
    { id: "30d", label: "近 30 天" },
    { id: "90d", label: "近 90 天" },
    { id: "ytd", label: "年初至今" },
  ],
  messages: [
    {
      id: "m-1",
      role: "user",
      content: "帮我拆解本季度营收增长来源，重点看华东与北美大区表现。",
      timestamp: "10:12",
    },
    {
      id: "m-2",
      role: "assistant",
      content: "本季度累计营收 1,284 万元，同比增长 26.4%，企业年付续约与增购贡献核心增量。",
      timestamp: "10:12",
      kpis: [
        { id: "k-mrr", label: "本季营收", value: 12840000, delta: "+26.4%", trend: "up" },
        {
          id: "k-nrr",
          label: "净留存率",
          value: 118,
          formattedValue: "118.2%",
          delta: "+4.1pt",
          trend: "up",
        },
      ],
      showAnalytics: true,
      insights: ["华东大区大客扩席带动周均环比抬升 6.8%。"],
      sourceNote: "口径：已确认收款订单（不含退款）",
    },
  ],
  yoySeries: [
    { id: "w1", period: "W1", current: 1420000, previous: 1120000 },
    { id: "w2", period: "W2", current: 1580000, previous: 1210000 },
    { id: "w3", period: "W3", current: 1710000, previous: 1340000 },
  ],
  regions: [
    {
      id: "east",
      name: "华东大区",
      revenue: 5120000,
      share: 39.9,
      growth: "+31.2%",
      trend: "up",
      accounts: 142,
    },
    {
      id: "na",
      name: "北美大区",
      revenue: 3680000,
      share: 28.7,
      growth: "+22.5%",
      trend: "up",
      accounts: 96,
    },
  ],
  forecastSeries: [
    { id: "f1", period: "W1", actual: 1420000, projected: 1420000, low: 1380000, high: 1460000 },
    { id: "f2", period: "W2", actual: 1580000, projected: 1580000, low: 1520000, high: 1640000 },
    { id: "f3", period: "W3", projected: 1790000, low: 1680000, high: 1900000 },
  ],
  forecastTarget: 1850000,
  followUps: ["对比华东与北美续费率差异"],
};

describe("AiChatRevenueScreen", () => {
  it("渲染对话流与内嵌 KPI，并支持切换三种分析视图、筛选时间范围、点选下钻与追问提交", async () => {
    const user = userEvent.setup();
    const onViewChange = vi.fn<(view: RevenueAnalysisView) => void>();
    const onRangeChange = vi.fn<(rangeId: string) => void>();
    const onSelectPoint = vi.fn<(point: RevenueYoyPoint) => void>();
    const onSelectRegion = vi.fn<(region: RevenueRegionItem) => void>();
    const onSendPrompt =
      vi.fn<(prompt: string, context: { range: string; view: RevenueAnalysisView }) => void>();

    render(
      <AiChatRevenueScreen
        data={SAMPLE_REVENUE_DATA}
        onViewChange={onViewChange}
        onRangeChange={onRangeChange}
        onSelectPoint={onSelectPoint}
        onSelectRegion={onSelectRegion}
        onSendPrompt={onSendPrompt}
      />,
    );

    expect(screen.getByText("Q3 营收深度复盘")).toBeTruthy();
    expect(screen.getByRole("figure", { name: "周度同比营收双折线图" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "W2" }));
    expect(onSelectPoint).toHaveBeenCalledWith(SAMPLE_REVENUE_DATA.yoySeries[1]);

    await user.click(screen.getByRole("button", { name: "近 90 天" }));
    expect(onRangeChange).toHaveBeenCalledWith("90d");

    await user.click(screen.getByRole("tab", { name: "按大区拆分" }));
    expect(onViewChange).toHaveBeenCalledWith("region");
    await user.click(screen.getByRole("button", { name: /北美大区/ }));
    expect(onSelectRegion).toHaveBeenCalledWith(SAMPLE_REVENUE_DATA.regions[1]);

    await user.click(screen.getByRole("tab", { name: "营收预测" }));
    expect(onViewChange).toHaveBeenCalledWith("forecast");
    expect(screen.getByRole("figure", { name: "营收预测趋势与置信区间图" })).toBeTruthy();

    const input = screen.getByRole("textbox", { name: "继续追问营收指标" });
    await user.type(input, "按行业拆解增购占比");
    await user.click(screen.getByRole("button", { name: "追问" }));
    expect(onSendPrompt).toHaveBeenCalledWith("按行业拆解增购占比", {
      range: "90d",
      view: "forecast",
    });
    expect(screen.getByText("按行业拆解增购占比")).toBeTruthy();
  });

  it("支持 adapter、数据状态切换、自定义 labels、formatValue 与 shell='inset' 外壳包裹", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { container, rerender } = render(
      <AiChatRevenueScreen
        shell="inset"
        shellData={{ workspace: { name: "财务分析空间" } }}
        data={{ heading: "适配营收看板", amount: 9800 }}
        adapter={(raw: { heading: string; amount: number }) => ({
          title: raw.heading,
          messages: [
            {
              id: "a1",
              role: "assistant",
              content: "已接入自定义营收模型。",
              kpis: [{ id: "k1", label: "当日收款", value: raw.amount, delta: "+9%", trend: "up" }],
              showAnalytics: true,
            },
          ],
          yoySeries: [{ id: "w1", period: "W1", current: raw.amount, previous: 8500 }],
          regions: [],
          forecastSeries: [],
        })}
        formatValue={(v) => `CNY ${v}`}
        labels={{ analystRole: "智能财务官" }}
      />,
    );

    expect(container.querySelector('[data-slot="app-shell"][data-frame="inset"]')).toBeTruthy();
    expect(screen.getAllByText("财务分析空间").length).toBeGreaterThan(0);
    expect(screen.getByText("适配营收看板")).toBeTruthy();
    expect(screen.getByText("智能财务官")).toBeTruthy();
    expect(screen.getAllByText("CNY 9800").length).toBeGreaterThan(0);

    rerender(<AiChatRevenueScreen status="loading" />);
    expect(
      container.querySelector('[data-slot="ai-chat-revenue-screen"]')?.getAttribute("aria-busy"),
    ).toBe("true");

    rerender(<AiChatRevenueScreen status="empty" labels={{ empty: "暂无营收记录" }} />);
    expect(screen.getByText("暂无营收记录")).toBeTruthy();

    rerender(
      <AiChatRevenueScreen
        status="error"
        error="营收数仓连接超时"
        onRetry={onRetry}
        labels={{ retry: "重新查询" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新查询" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

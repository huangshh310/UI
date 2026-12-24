import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MetricsDashboard,
  type MetricsDailyPoint,
  type MetricsDashboardData,
} from "../../index.js";

const buildPoints = (days: number): MetricsDailyPoint[] => {
  const start = new Date(2026, 6, 1);
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const wave = ((index * 17) % 9) * 180;
    const isRecent = index >= days - 30;
    const orders = (isRecent ? 140 : 120) + ((index * 7) % 25);
    const revenue = orders * 66 + wave;
    const refunded = isRecent ? Math.round(orders * 0.021) : Math.round(orders * 0.025);
    return { date, revenue, orders, refunded };
  });
};

const SAMPLE_DATA: MetricsDashboardData = {
  title: "销售概览",
  site: "北风严选商店",
  currency: "USD",
  points: buildPoints(180),
  products: [
    { name: "亚麻廓形衬衫", share: 0.22 },
    { name: "日常通勤托特包", share: 0.16 },
    { name: "美利奴羊毛衫", share: 0.13 },
  ],
  channels: [
    { name: "官方商城", share: 0.46 },
    { name: "社交内容电商", share: 0.21 },
  ],
};

describe("MetricsDashboard", () => {
  afterEach(() => {
    cleanup();
  });
  it("渲染标题、周期切换、四列 KPI 卡片、趋势图与双列占比明细", () => {
    const { container } = render(<MetricsDashboard data={SAMPLE_DATA} />);

    expect(screen.getByText("销售概览")).toBeTruthy();
    expect(screen.getByText("北风严选商店 · 近 30 天")).toBeTruthy();

    const kpiTabs = screen.getAllByRole("tab");
    expect(kpiTabs).toHaveLength(4);
    expect(kpiTabs[0]?.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("热销商品")).toBeTruthy();
    expect(screen.getByText("销售渠道")).toBeTruthy();
    expect(screen.getByText("亚麻廓形衬衫")).toBeTruthy();
    expect(container.querySelector('[data-md-chart="area"]')).not.toBeNull();
  });

  it("支持切换周期、选中 KPI 指标、开启对比模式、切换柱状图、键盘巡检与导出回调", () => {
    const onExport = vi.fn<(range: "7d" | "30d" | "90d", metric: string) => void>();
    const { container } = render(<MetricsDashboard data={SAMPLE_DATA} onExport={onExport} />);

    fireEvent.click(screen.getByRole("radio", { name: "90 天" }));
    expect(screen.getByText("北风严选商店 · 近 90 天")).toBeTruthy();

    const ordersTab = screen.getByRole("tab", { name: /订单量/ });
    fireEvent.click(ordersTab);
    expect(ordersTab.getAttribute("aria-selected")).toBe("true");

    const compareSwitch = screen.getByRole("switch");
    fireEvent.click(compareSwitch);
    expect((compareSwitch as HTMLInputElement).checked).toBe(true);

    fireEvent.click(screen.getByRole("radio", { name: "柱状图" }));
    expect(container.querySelector('[data-md-chart="bar"]')).not.toBeNull();

    const plot = container.querySelector("[data-md-plot]");
    if (!plot) throw new Error("missing chart plot");
    fireEvent.keyDown(plot, { key: "Home" });
    expect(container.querySelector('[data-md-tooltip="open"]')).not.toBeNull();
    fireEvent.keyDown(plot, { key: "Escape" });
    expect(container.querySelector('[data-md-tooltip="open"]')).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "导出" }));
    expect(onExport).toHaveBeenCalledWith("90d", "orders");
    expect(screen.getByText("已导出")).toBeTruthy();
  });

  it("支持通过 adapter 接入外部数据以及空态与错误重试视图", () => {
    interface SalesApi {
      shopName: string;
      rows: { day: string; gmv: number; count: number; ret: number }[];
    }

    const payload: SalesApi = {
      shopName: "晴空工作室",
      rows: buildPoints(40).map((point) => ({
        day: point.date instanceof Date ? point.date.toISOString() : point.date,
        gmv: point.revenue,
        count: point.orders,
        ret: point.refunded ?? 0,
      })),
    };

    render(
      <MetricsDashboard
        data={payload}
        adapter={(source) => ({
          title: "经营看板",
          site: source.shopName,
          currency: "CNY",
          points: source.rows.map((row) => ({
            date: row.day,
            revenue: row.gmv,
            orders: row.count,
            refunded: row.ret,
          })),
        })}
      />,
    );

    expect(screen.getByText("经营看板")).toBeTruthy();
    expect(screen.getByText("晴空工作室 · 近 30 天")).toBeTruthy();

    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<MetricsDashboard points={[]} status="empty" />);
    expect(screen.getByText("暂无指标数据")).toBeTruthy();

    rerender(
      <MetricsDashboard points={[]} status="error" error="指标查询超时" onRetry={onRetry} />,
    );
    expect(screen.getByText("指标查询超时")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

/** TrendChart 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { TrendChart, type TrendChartData } from "../../index.js";

afterEach(cleanup);

const SPEND_DATA: TrendChartData = {
  labels: ["3月3日", "3月4日", "3月5日", "3月6日"],
  tooltipLabels: ["2026年3月3日", "2026年3月4日", "2026年3月5日", "2026年3月6日"],
  series: [
    { id: "curr", label: "本周期", values: [435, 412, 362, 405], color: "#0190fe" },
    { id: "prev", label: "上一周期", values: [382, 346, 274, 286], previous: true },
  ],
};

const SPARK_DATA: TrendChartData = {
  labels: ["3月3日", "3月4日", "3月5日", "3月6日"],
  series: [
    { id: "tok", label: "Token 消耗量", values: [40.8, 38.6, 34.1, 39.2], color: "#0190fe" },
  ],
};

interface BillingApiResponse {
  days: string[];
  costPer1k: (number | null)[];
}

function LinkedChartsHarness({ onSync }: { onSync: (idx: number | null) => void }) {
  const [index, setIndex] = useState<number | null>(null);
  const handleChange = (next: number | null) => {
    setIndex(next);
    onSync(next);
  };
  return (
    <div>
      <TrendChart
        variant="area"
        data={SPEND_DATA}
        index={index}
        onIndexChange={handleChange}
        format={(n) => `¥${n}`}
        label="AI 推理支出"
      />
      <TrendChart
        variant="sparkline"
        data={SPARK_DATA}
        index={index}
        onIndexChange={handleChange}
        format={(n) => `${n.toFixed(1)}M`}
        label="Token 消耗量"
      />
    </div>
  );
}

describe("TrendChart", () => {
  it("支持 line、area、bar 与 sparkline 四种形态切换及合法 gradient ID", () => {
    const { container, rerender } = render(
      <TrendChart variant="line" data={SPEND_DATA} label="支出趋势" />,
    );
    expect(container.querySelector('[data-slot="trend-chart-area"]')).toBeNull();
    expect(container.querySelectorAll('[data-slot="trend-chart-line"]').length).toBe(2);
    expect(container.querySelector('[data-previous="true"]')).toBeTruthy();

    rerender(<TrendChart variant="area" data={SPEND_DATA} label="支出趋势" />);
    const grad = container.querySelector("linearGradient");
    expect(grad).toBeTruthy();
    expect(grad?.getAttribute("id")).toMatch(/^[a-zA-Z0-9_-]+$/);
    expect(container.querySelector('[data-slot="trend-chart-area"]')).toBeTruthy();

    rerender(<TrendChart variant="bar" data={SPEND_DATA} label="支出趋势" />);
    expect(container.querySelectorAll('[data-slot="trend-chart-bar-group"]').length).toBe(4);
    expect(
      container.querySelectorAll('[data-slot="trend-chart-bar"][data-previous="true"]').length,
    ).toBe(4);

    const spark = render(
      <TrendChart variant="sparkline" data={SPARK_DATA} defaultIndex={1} label="迷你趋势" />,
    );
    expect(spark.container.querySelector('[data-slot="trend-chart-y-axis"]')).toBeNull();
    expect(spark.container.querySelector('[data-slot="trend-chart-pill"]')?.textContent).toContain(
      "38.6",
    );
  });

  it("支持键盘 ArrowRight、End 与 Escape 漫游并播报浮动提示卡", () => {
    render(
      <TrendChart variant="area" data={SPEND_DATA} format={(n) => `¥${n}`} label="支出趋势" />,
    );
    const plot = screen.getByRole("figure", { name: "支出趋势" });
    plot.focus();

    fireEvent.keyDown(plot, { key: "ArrowRight" });
    const tip = screen.getByRole("status");
    expect(tip.textContent).toContain("2026年3月3日");
    expect(tip.textContent).toContain("¥435");
    expect(tip.textContent).toContain("上一周期");

    fireEvent.keyDown(plot, { key: "End" });
    expect(screen.getByRole("status").textContent).toContain("2026年3月6日");
    expect(screen.getByRole("status").textContent).toContain("¥405");

    fireEvent.keyDown(plot, { key: "Escape" });
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("主图与迷你图共享受控 index 与 onIndexChange 同步联动", () => {
    const synced: (number | null)[] = [];
    render(<LinkedChartsHarness onSync={(next) => synced.push(next)} />);

    const mainPlot = screen.getByRole("figure", { name: "AI 推理支出" });
    const sparkPlot = screen.getByRole("figure", { name: "Token 消耗量" });

    fireEvent.keyDown(mainPlot, { key: "ArrowRight" });
    fireEvent.keyDown(mainPlot, { key: "ArrowRight" });

    expect(synced).toEqual([0, 1]);
    expect(within(mainPlot).getByRole("status").textContent).toContain("¥412");
    expect(within(sparkPlot).getByRole("status").textContent).toContain("38.6M");
    expect(within(sparkPlot).getByRole("status").textContent).toContain("3月4日");

    fireEvent.keyDown(sparkPlot, { key: "Escape" });
    expect(synced[synced.length - 1]).toBeNull();
    expect(screen.queryAllByRole("status")).toHaveLength(0);
  });

  it("支持 zero={false} 缩放纵轴与 null 断点分段", () => {
    const gapData: TrendChartData = {
      labels: ["第1天", "第2天", "第3天", "第4天"],
      series: [{ label: "单价", values: [18.4, null, 18.8, 19.2] }],
    };
    const { container } = render(
      <TrendChart
        variant="line"
        data={gapData}
        zero={false}
        defaultIndex={1}
        axisFormat={(n) => n.toFixed(1)}
        format={(n) => `¥${n.toFixed(2)}`}
        label="千次请求成本"
      />,
    );

    const yAxis = container.querySelector('[data-slot="trend-chart-y-axis"]');
    expect(yAxis?.textContent).not.toContain("0.0");
    expect(screen.getByRole("status").textContent).toContain("—");
    expect(container.querySelectorAll('[data-slot="trend-chart-line"]').length).toBe(1);
  });

  it("通过 adapter 转换自有接口结构并支持自定义格式化", () => {
    const apiPayload: BillingApiResponse = {
      days: ["周一", "周二", "周三"],
      costPer1k: [18.2, 18.5, 18.9],
    };

    render(
      <TrendChart
        variant="area"
        data={apiPayload}
        adapter={(src: BillingApiResponse): TrendChartData => ({
          labels: src.days,
          series: [{ label: "千次请求成本", values: src.costPer1k }],
        })}
        defaultIndex={2}
        format={(n) => `¥${n.toFixed(2)}`}
        label="接口成本趋势"
      />,
    );

    const statusNode = screen.getByRole("status");
    expect(statusNode.textContent).toContain("周三");
    expect(statusNode.textContent).toContain("¥18.90");
  });

  it("处理 loading、empty 与 error 状态并触发重试回调", async () => {
    const user = userEvent.setup();
    let retries = 0;

    const { container, rerender } = render(
      <TrendChart labels={{ empty: "当前区间暂无趋势记录" }} />,
    );
    expect(screen.getByText("当前区间暂无趋势记录")).toBeTruthy();

    rerender(<TrendChart status="loading" labels={{ loading: "正在同步指标" }} />);
    expect(container.querySelector('[data-slot="trend-chart"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByText("正在同步指标")).toBeTruthy();

    rerender(
      <TrendChart
        status="error"
        error="趋势查询超时"
        onRetry={() => {
          retries += 1;
        }}
        labels={{ retry: "重新加载" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("趋势查询超时");
    await user.click(screen.getByRole("button", { name: "重新加载" }));
    expect(retries).toBe(1);
  });
});

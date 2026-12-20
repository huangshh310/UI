/** StatCard 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { StatCard, StatSparkline, type StatCardData } from "../../index.js";

afterEach(cleanup);

interface MetricApiPayload {
  current_ms: number;
  delta_pct: number;
  window_label: string;
  history: { day: string; ms: number }[];
}

const card = (name: string) => screen.getByRole("article", { name });

describe("StatCard", () => {
  it("渲染使用者提供的数据，支持 lowerIsBetter 反转趋势语义、迷你图与点击载荷", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn<(data: StatCardData) => void>();
    const payload: StatCardData = {
      value: "1.18s",
      change: -6.1,
      changeLabel: "较上周",
      series: [
        { label: "周一", value: 1.3 },
        { label: "周二", value: 1.18 },
      ],
    };

    render(<StatCard label="平均延迟" data={payload} lowerIsBetter onClick={onClick} />);

    const root = card("平均延迟");
    expect(within(root).getByText("1.18s")).toBeTruthy();
    const change = root.querySelector('[data-slot="stat-card-change"]');
    expect(change?.getAttribute("data-sentiment")).toBe("positive");
    expect(root.querySelector('[data-slot="stat-sparkline"]')).toBeTruthy();

    await user.click(within(root).getByRole("button", { name: "平均延迟" }));
    expect(onClick).toHaveBeenCalledWith(payload);
  });

  it("通过 adapter 把自有接口结构转换为 StatCardData 并支持 formatValue / formatChange", () => {
    const response: MetricApiPayload = {
      current_ms: 312,
      delta_pct: -9.25,
      window_label: "较前 7 天",
      history: [
        { day: "周一", ms: 344 },
        { day: "周二", ms: 312 },
      ],
    };

    render(
      <StatCard
        label="P95 首字延迟"
        data={response}
        lowerIsBetter
        formatValue={(n) => `${Math.round(n)} ms`}
        formatChange={(n) => `${Math.abs(n).toFixed(2)}%`}
        adapter={(src: MetricApiPayload): StatCardData => ({
          value: src.current_ms,
          change: src.delta_pct,
          changeLabel: src.window_label,
          series: src.history.map((item) => ({ label: item.day, value: item.ms })),
        })}
      />,
    );

    const root = card("P95 首字延迟");
    expect(within(root).getByText("312 ms")).toBeTruthy();
    expect(within(root).getByText(/9\.25%/)).toBeTruthy();
    expect(within(root).getByText("较前 7 天")).toBeTruthy();
  });

  it("缺少数据时进入空态且不渲染点击入口，支持加载与错误态及 onRetry / labels 覆盖", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const onClick = vi.fn<(data: StatCardData) => void>();

    const { rerender } = render(
      <StatCard label="请求总数" onClick={onClick} labels={{ empty: "暂无指标记录" }} />,
    );
    expect(within(card("请求总数")).getByText("暂无指标记录")).toBeTruthy();
    expect(within(card("请求总数")).queryByRole("button", { name: "请求总数" })).toBeNull();

    rerender(<StatCard label="请求总数" status="loading" labels={{ loading: "同步指标中" }} />);
    expect(card("请求总数").getAttribute("aria-busy")).toBe("true");
    expect(within(card("请求总数")).getByText("同步指标中")).toBeTruthy();

    rerender(
      <StatCard
        label="请求总数"
        status="error"
        error="指标查询超时"
        onRetry={onRetry}
        labels={{ retry: "重新加载" }}
      />,
    );
    expect(within(card("请求总数")).getByRole("alert").textContent).toContain("指标查询超时");
    await user.click(within(card("请求总数")).getByRole("button", { name: "重新加载" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("拦截非法 href 协议，且 StatSparkline 支持受控 activeIndex", () => {
    const onActiveIndexChange = vi.fn<(index: number) => void>();
    const { rerender } = render(
      <StatCard
        label="费用指标"
        data={{ value: 418.5 }}
        href="javascript:alert(1)"
        chart={
          <StatSparkline
            data={[
              { label: "周一", value: 52 },
              { label: "周二", value: 68 },
            ]}
            activeIndex={1}
            onActiveIndexChange={onActiveIndexChange}
            ariaLabel="费用趋势"
          />
        }
      />,
    );

    const root = card("费用指标");
    expect(within(root).queryByRole("link")).toBeNull();
    expect(within(root).getByText("68 · 周二")).toBeTruthy();

    rerender(
      <StatCard label="费用指标" data={{ value: 418.5 }} href="https://example.com/metrics" />,
    );
    expect(within(card("费用指标")).getByRole("link", { name: "费用指标" })).toBeTruthy();
  });
});

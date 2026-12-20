/** TokenForecast 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TokenForecast, type ForecastEvent, type TokenForecastData } from "../../index.js";

afterEach(cleanup);

const DATA: TokenForecastData = {
  points: [
    { label: "8 月 17 日", value: 2_950_000, tick: "8月" },
    { label: "9 月 21 日", value: 4_100_000, tick: "9月" },
    { label: "10 月 19 日", value: 7_400_000, tick: "10月" },
    { label: "11 月 16 日", forecast: 8_800_000, low: 8_200_000, high: 9_400_000, tick: "11月" },
    { label: "12 月 21 日", forecast: 9_800_000, low: 9_000_000, high: 10_600_000, tick: "12月" },
  ],
  events: [{ at: 1, label: "接入 Codex" }],
};

interface UsageForecastApi {
  rows: { month: string; actual?: number; projected?: number; band?: [number, number] }[];
  milestones: { index: number; name: string }[];
}

const card = () => screen.getByRole("article", { name: "智能体 Token 趋势预测" });

describe("TokenForecast", () => {
  it("渲染用户数据、计算指标卡并响应里程碑点击回调", async () => {
    const user = userEvent.setup();
    const onEventSelect = vi.fn<(ev: ForecastEvent) => void>();

    render(
      <TokenForecast title="智能体 Token 趋势预测" data={DATA} onEventSelect={onEventSelect} />,
    );

    expect(within(card()).getByText("7.4M")).toBeTruthy();
    expect(within(card()).getByText("9.8M")).toBeTruthy();
    expect(within(card()).getByText("+80%")).toBeTruthy();

    await user.click(within(card()).getByRole("button", { name: "接入 Codex" }));
    expect(onEventSelect).toHaveBeenCalledWith(
      expect.objectContaining({ at: 1, label: "接入 Codex" }),
    );
  });

  it("支持通过 adapter 转换自有接口结构并覆盖 formatValue 与 labels", () => {
    const api: UsageForecastApi = {
      rows: [
        { month: "9月", actual: 1000 },
        { month: "10月", actual: 2500 },
        { month: "11月", projected: 4000, band: [3500, 4500] },
      ],
      milestones: [{ index: 0, name: "上线模型" }],
    };

    render(
      <TokenForecast
        title="智能体 Token 趋势预测"
        data={api}
        adapter={(src: UsageForecastApi) => ({
          points: src.rows.map((r) => ({
            label: r.month,
            tick: r.month,
            value: r.actual,
            forecast: r.projected,
            low: r.band?.[0],
            high: r.band?.[1],
          })),
          events: src.milestones.map((m) => ({ at: m.index, label: m.name })),
        })}
        unit="req"
        formatValue={(v) => `#${v}`}
        labels={{
          used: "Current",
          forecast: "Projected",
          sinceEvent: (ev) => `After ${ev}`,
        }}
      />,
    );

    const kpi = card().querySelector('[data-slot="token-forecast-kpi"]');
    if (!(kpi instanceof HTMLElement)) throw new Error("缺少指标卡区域");
    expect(within(kpi).getByText("Current")).toBeTruthy();
    expect(within(kpi).getByText("#2500")).toBeTruthy();
    expect(within(kpi).getByText("Projected")).toBeTruthy();
    expect(within(kpi).getByText("#4000")).toBeTruthy();
    expect(within(kpi).getByText("After 上线模型")).toBeTruthy();
  });

  it("处理空态、加载态与错误态，并在非成功态保持标题可见且支持 onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <TokenForecast title="智能体 Token 趋势预测" labels={{ empty: "尚无预测记录" }} />,
    );

    expect(within(card()).getByText("尚无预测记录")).toBeTruthy();

    rerender(<TokenForecast title="智能体 Token 趋势预测" status="loading" />);
    expect(card().getAttribute("aria-busy")).toBe("true");
    expect(within(card()).getByText("智能体 Token 趋势预测")).toBeTruthy();

    rerender(
      <TokenForecast
        title="智能体 Token 趋势预测"
        status="error"
        error="预测服务暂不可用"
        onRetry={onRetry}
      />,
    );
    expect(within(card()).getByRole("alert").textContent).toContain("预测服务暂不可用");
    await user.click(within(card()).getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("周期切换同时支持非受控与受控模式", async () => {
    const user = userEvent.setup();
    const onPeriodChange = vi.fn<(id: string) => void>();
    const periods = [
      { id: "6m", label: "近 6 个月" },
      { id: "12m", label: "近 12 个月" },
    ];

    const { rerender } = render(
      <TokenForecast
        title="智能体 Token 趋势预测"
        data={DATA}
        periods={periods}
        defaultPeriod="6m"
        onPeriodChange={onPeriodChange}
      />,
    );

    await user.click(within(card()).getByRole("button", { name: "近 12 个月" }));
    expect(
      within(card()).getByRole("button", { name: "近 12 个月" }).getAttribute("aria-pressed"),
    ).toBe("true");

    rerender(
      <TokenForecast
        title="智能体 Token 趋势预测"
        data={DATA}
        periods={periods}
        period="6m"
        onPeriodChange={onPeriodChange}
      />,
    );
    await user.click(within(card()).getByRole("button", { name: "近 12 个月" }));
    expect(
      within(card()).getByRole("button", { name: "近 6 个月" }).getAttribute("aria-pressed"),
    ).toBe("true");
    expect(onPeriodChange).toHaveBeenCalledTimes(2);
    expect(onPeriodChange).toHaveBeenLastCalledWith("12m");
  });
});

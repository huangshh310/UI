/** TokenForecast 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { TokenForecast, type ForecastPoint } from "../../index.js";

afterEach(cleanup);

const POINTS: ForecastPoint[] = [
  { label: "8 月 17 日", value: 2_950_000, tick: "8月" },
  { label: "9 月 21 日", value: 4_100_000, tick: "9月" },
  { label: "10 月 19 日", value: 7_400_000, tick: "10月" },
  { label: "11 月 16 日", forecast: 8_800_000, low: 8_200_000, high: 9_400_000, tick: "11月" },
  { label: "12 月 21 日", forecast: 9_800_000, low: 9_000_000, high: 10_600_000, tick: "12月" },
];

describe("TokenForecast", () => {
  it("计算本周用量、年底预测与接入事件后增幅，并支持周期切换", async () => {
    const user = userEvent.setup();
    const periods: string[] = [];

    render(
      <TokenForecast
        title="智能体 Token 趋势预测"
        points={POINTS}
        events={[{ at: 1, label: "接入 Codex" }]}
        periods={[
          { id: "6m", label: "近 6 个月" },
          { id: "12m", label: "近 12 个月" },
        ]}
        onPeriodChange={(id) => periods.push(id)}
      />,
    );

    const card = screen.getByRole("article", { name: "智能体 Token 趋势预测" });
    expect(within(card).getByText("7.4M")).toBeTruthy();
    expect(within(card).getByText("9.8M")).toBeTruthy();
    expect(within(card).getByText("+80%")).toBeTruthy();

    await user.click(within(card).getByRole("button", { name: "近 12 个月" }));
    expect(periods).toEqual(["12m"]);
  });
});

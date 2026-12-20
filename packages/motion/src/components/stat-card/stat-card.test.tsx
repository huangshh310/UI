/** StatCard 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { StatCard, StatSparkline } from "../../index.js";

afterEach(cleanup);

describe("StatCard", () => {
  it("支持 lowerIsBetter 反转趋势语义、迷你图与卡片点击", async () => {
    const user = userEvent.setup();
    let clicked = 0;

    render(
      <StatCard
        label="平均延迟"
        value="1.18s"
        change={-6.1}
        changeLabel="较上周"
        lowerIsBetter
        onClick={() => {
          clicked += 1;
        }}
        chart={
          <StatSparkline
            data={[
              { label: "周一", value: 1.3 },
              { label: "周二", value: 1.18 },
            ]}
          />
        }
      />,
    );

    const card = screen.getByRole("article", { name: "平均延迟" });
    expect(within(card).getByText("1.18s")).toBeTruthy();
    const change = card.querySelector('[data-slot="stat-card-change"]');
    expect(change?.getAttribute("data-sentiment")).toBe("positive");

    await user.click(within(card).getByRole("button", { name: "平均延迟" }));
    expect(clicked).toBe(1);
  });
});

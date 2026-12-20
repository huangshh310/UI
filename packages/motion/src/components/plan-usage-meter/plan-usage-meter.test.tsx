/** PlanUsageMeter 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { PlanUsageMeter } from "../../index.js";

afterEach(cleanup);

describe("PlanUsageMeter", () => {
  it("正常与达上限态自动切换剩余文案与行动按钮，并支持周期回调", async () => {
    const user = userEvent.setup();
    const events: string[] = [];

    const { rerender } = render(
      <PlanUsageMeter
        title="Acme AI"
        plan="Pro 套餐"
        total={10000}
        used={[
          { label: "对话", value: 5000 },
          { label: "检索", value: 2420 },
        ]}
        limits={[
          { label: "成员席位", used: 8, total: 10 },
          { label: "项目数", used: 12, total: null },
        ]}
        periods={[
          { id: "this", label: "本月" },
          { id: "last", label: "上月" },
        ]}
        onPeriodChange={(id) => events.push(`period:${id}`)}
        onUpgrade={(st) => events.push(`cta:${st}`)}
      />,
    );

    const card = screen.getByRole("article", { name: "Acme AI" });
    expect(within(card).getByText("74%")).toBeTruthy();
    expect(within(card).getByText("剩余 2,580 积分")).toBeTruthy();

    await user.click(within(card).getByRole("button", { name: "上月" }));
    await user.click(within(card).getByRole("button", { name: "升级套餐" }));
    expect(events).toEqual(["period:last", "cta:ok"]);

    rerender(
      <PlanUsageMeter
        title="Acme AI"
        total={10000}
        used={[{ label: "对话", value: 10000 }]}
        onUpgrade={(st) => events.push(`cta:${st}`)}
      />,
    );

    expect(within(card).getByText("已达上限")).toBeTruthy();
    await user.click(within(card).getByRole("button", { name: "补充额度" }));
    expect(events.at(-1)).toBe("cta:limit");
  });
});

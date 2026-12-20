/** PlanUsageMeter 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { PlanUsageMeter, type PlanUsageData } from "../../index.js";

afterEach(cleanup);

const USAGE: PlanUsageData = {
  total: 10000,
  categories: [
    { id: "chat", label: "对话", value: 5000 },
    { id: "search", label: "检索", value: 2420 },
  ],
  limits: [
    { label: "成员席位", used: 8, total: 10 },
    { label: "项目数", used: 12, total: null },
  ],
};

interface QuotaResponse {
  plan: { quota: number };
  usage: { feature: string; calls: number }[];
}

const card = () => screen.getByRole("article", { name: "Acme AI" });

describe("PlanUsageMeter", () => {
  it("渲染使用者提供的数据，正常与超限态切换剩余文案与行动按钮", async () => {
    const user = userEvent.setup();
    const states: string[] = [];
    const { rerender } = render(
      <PlanUsageMeter title="Acme AI" data={USAGE} onUpgrade={(state) => states.push(state)} />,
    );

    expect(within(card()).getByText("74%")).toBeTruthy();
    expect(within(card()).getByText("剩余 2,580 积分")).toBeTruthy();
    await user.click(within(card()).getByRole("button", { name: "升级套餐" }));

    rerender(
      <PlanUsageMeter
        title="Acme AI"
        data={{ total: 10000, categories: [{ label: "对话", value: 10000 }] }}
        onUpgrade={(state) => states.push(state)}
      />,
    );
    expect(within(card()).getByText("已达上限")).toBeTruthy();
    await user.click(within(card()).getByRole("button", { name: "补充额度" }));
    expect(states).toEqual(["ok", "limit"]);
  });

  it("通过 adapter 把自有接口数据转换为组件数据模型", () => {
    const response: QuotaResponse = {
      plan: { quota: 2000 },
      usage: [
        { feature: "代码生成", calls: 900 },
        { feature: "知识库", calls: 100 },
      ],
    };
    render(
      <PlanUsageMeter
        title="Acme AI"
        unit="次调用"
        data={response}
        adapter={(source: QuotaResponse) => ({
          total: source.plan.quota,
          categories: source.usage.map((row) => ({ label: row.feature, value: row.calls })),
        })}
      />,
    );
    expect(within(card()).getByText("50%")).toBeTruthy();
    expect(within(card()).getByText("剩余 1,000 次调用")).toBeTruthy();
    expect(within(card()).getByRole("button", { name: "代码生成 900 次调用 (90%)" })).toBeTruthy();
  });

  it("缺少数据时展示空态，状态文案可经 labels 覆盖", () => {
    render(<PlanUsageMeter title="Acme AI" labels={{ empty: "尚未开通套餐" }} />);
    expect(within(card()).getByText("尚未开通套餐")).toBeTruthy();
    expect(within(card()).queryByRole("button", { name: "升级套餐" })).toBeNull();
  });

  it("加载态保持标题栏可见并禁用刷新按钮", () => {
    render(<PlanUsageMeter title="Acme AI" status="loading" onRefresh={() => {}} />);
    expect(card().getAttribute("aria-busy")).toBe("true");
    expect(within(card()).getByRole("button", { name: "刷新用量" }).hasAttribute("disabled")).toBe(
      true,
    );
  });

  it("错误态展示错误信息并回调重试与刷新", async () => {
    const user = userEvent.setup();
    const calls: string[] = [];
    render(
      <PlanUsageMeter
        title="Acme AI"
        status="error"
        error="用量服务暂时不可用"
        onRetry={() => calls.push("retry")}
        onRefresh={() => calls.push("refresh")}
      />,
    );
    expect(within(card()).getByRole("alert").textContent).toContain("用量服务暂时不可用");
    await user.click(within(card()).getByRole("button", { name: "重试" }));
    await user.click(within(card()).getByRole("button", { name: "刷新用量" }));
    expect(calls).toEqual(["retry", "refresh"]);
  });

  it("周期切换支持非受控与受控两种模式", async () => {
    const user = userEvent.setup();
    const periods = [
      { id: "this", label: "本月" },
      { id: "last", label: "上月" },
    ];
    const changes: string[] = [];
    const { rerender } = render(
      <PlanUsageMeter
        title="Acme AI"
        data={USAGE}
        periods={periods}
        onPeriodChange={(id) => changes.push(id)}
      />,
    );
    await user.click(within(card()).getByRole("button", { name: "上月" }));
    expect(within(card()).getByRole("button", { name: "上月" }).getAttribute("aria-pressed")).toBe(
      "true",
    );

    rerender(
      <PlanUsageMeter
        title="Acme AI"
        data={USAGE}
        periods={periods}
        period="this"
        onPeriodChange={(id) => changes.push(id)}
      />,
    );
    await user.click(within(card()).getByRole("button", { name: "上月" }));
    expect(within(card()).getByRole("button", { name: "本月" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(changes).toEqual(["last", "last"]);
  });

  it("点击分类图例回调原始分类数据，文案与数值格式均可覆盖", async () => {
    const user = userEvent.setup();
    const selected: string[] = [];
    render(
      <PlanUsageMeter
        title="Acme AI"
        data={USAGE}
        formatValue={(value) => `${(value / 1000).toFixed(1)}k`}
        labels={{ remaining: (value, unit) => `Remaining ${value} ${unit}` }}
        unit="credits"
        onCategorySelect={(category) => selected.push(category.id ?? category.label)}
      />,
    );
    expect(within(card()).getByText("Remaining 2.6k credits")).toBeTruthy();
    const legend = card().querySelector('[data-slot="usage-meter-legend"]');
    if (!(legend instanceof HTMLElement)) throw new Error("缺少分类图例");
    await user.click(within(legend).getByRole("button", { name: /检索/ }));
    expect(selected).toEqual(["search"]);
  });
});

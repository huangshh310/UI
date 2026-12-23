import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AiChatSpendScreen,
  type AiChatSpendScreenData,
  type SpendAppliedPlanPayload,
  type SpendBreakdownDimension,
  type SpendOptimizationLevers,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_SPEND_DATA: AiChatSpendScreenData = {
  title: "AI 推理成本与预算沙盘",
  subtitle: "对比供应商与模型开销结构并实时测算三杠杆降本收益",
  billingPeriod: "2026 Q2 周期",
  monthlyBudget: 180000,
  baselineMonthlySpend: 210000,
  defaultLevers: {
    routingRatio: 20,
    cacheHitRate: 30,
    batchEnabled: true,
    batchRatio: 15,
  },
  allocations: [
    {
      id: "p-nova",
      name: "星云算力平台",
      provider: "星云算力平台",
      dimension: "provider",
      spend: 126000,
      share: 60.0,
      requestsLabel: "4.2M 请求",
    },
    {
      id: "p-atlas",
      name: "启明推理云",
      provider: "启明推理云",
      dimension: "provider",
      spend: 84000,
      share: 40.0,
      requestsLabel: "2.8M 请求",
    },
    {
      id: "m-pro",
      name: "Nova-Pro 旗舰引擎",
      provider: "星云算力平台",
      dimension: "model",
      spend: 96000,
      share: 45.7,
      requestsLabel: "1.6M 请求",
    },
    {
      id: "m-reason",
      name: "Atlas-Reason 推理引擎",
      provider: "启明推理云",
      dimension: "model",
      spend: 72000,
      share: 34.3,
      requestsLabel: "1.1M 请求",
    },
  ],
  weeklyTrend: [
    { id: "w1", week: "W1", actual: 48000 },
    { id: "w2", week: "W2", actual: 52000 },
    { id: "w3", week: "W3", actual: 55000 },
    { id: "w4", week: "W4", actual: 55000 },
  ],
  messages: [
    {
      id: "s1",
      role: "user",
      content: "当前月度推理开销已超预算，请给出不降质的三项优化方案。",
      timestamp: "14:05",
    },
    {
      id: "s2",
      role: "assistant",
      content:
        "旗舰引擎承担了大量简单抽取任务，建议从轻量路由、提示词缓存与离线批处理三条路径协同降本。",
      timestamp: "14:05",
      highlights: ["约 40% 的分类请求可安全路由至轻量引擎。"],
    },
  ],
  followUps: ["评估提示词缓存对长上下文场景的命中率"],
};

describe("AiChatSpendScreen", () => {
  it("支持维度切换、拖动三杠杆实时重算预计节省额，并触发 onApplyPlan 与追问回调", async () => {
    const user = userEvent.setup();
    const onLeversChange = vi.fn<(levers: SpendOptimizationLevers) => void>();
    const onBreakdownByChange = vi.fn<(dim: SpendBreakdownDimension) => void>();
    const onApplyPlan = vi.fn<(payload: SpendAppliedPlanPayload) => void>();
    const onSendPrompt = vi.fn<(prompt: string, plan: SpendAppliedPlanPayload) => void>();

    const { container } = render(
      <AiChatSpendScreen
        data={SAMPLE_SPEND_DATA}
        onLeversChange={onLeversChange}
        onBreakdownByChange={onBreakdownByChange}
        onApplyPlan={onApplyPlan}
        onSendPrompt={onSendPrompt}
      />,
    );

    expect(screen.getByText("星云算力平台")).toBeTruthy();
    expect(screen.getByRole("figure", { name: "周度实际消耗与优化预测对比曲线图" })).toBeTruthy();

    await user.click(screen.getByRole("tab", { name: "按模型" }));
    expect(onBreakdownByChange).toHaveBeenCalledWith("model");
    expect(screen.getByText("Nova-Pro 旗舰引擎")).toBeTruthy();

    const savingsEl = container.querySelector('[data-slot="spend-monthly-savings"]');
    const beforeSavings = savingsEl?.textContent;

    const routingSlider = screen.getByLabelText("轻量模型路由比例");
    fireEvent.change(routingSlider, { target: { value: "65" } });
    expect(onLeversChange).toHaveBeenCalledWith(expect.objectContaining({ routingRatio: 65 }));

    const afterSavings = savingsEl?.textContent;
    expect(afterSavings).not.toBe(beforeSavings);

    await user.click(screen.getByRole("switch", { name: "启用离线批处理折扣" }));
    expect(onLeversChange).toHaveBeenCalledWith(expect.objectContaining({ batchEnabled: false }));

    await user.click(screen.getByRole("button", { name: "应用优化方案" }));
    expect(onApplyPlan).toHaveBeenCalledTimes(1);
    expect(onApplyPlan.mock.calls[0]?.[0].result.monthlySavings).toBeGreaterThan(0);
    expect(screen.getByText("方案已应用")).toBeTruthy();

    await user.type(screen.getByRole("textbox", { name: "继续追问成本方案" }), "测算季度总节省");
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(onSendPrompt).toHaveBeenCalledWith("测算季度总节省", expect.anything());
  });

  it("支持 adapter、数据状态、自定义 labels、formatValue 与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { container, rerender } = render(
      <AiChatSpendScreen
        shell="inset"
        shellData={{ workspace: { name: "算力预算中心" } }}
        data={{ name: "适配账单沙盘", budget: 100000, spend: 90000 }}
        adapter={(raw: { name: string; budget: number; spend: number }) => ({
          title: raw.name,
          monthlyBudget: raw.budget,
          baselineMonthlySpend: raw.spend,
          allocations: [
            {
              id: "p1",
              name: "自建推理集群",
              provider: "自建推理集群",
              dimension: "provider",
              spend: raw.spend,
              share: 100,
            },
          ],
          weeklyTrend: [{ id: "w1", week: "W1", actual: 22500 }],
          messages: [{ id: "m1", role: "assistant", content: "账单数据已加载。" }],
        })}
        formatValue={(v) => `USD ${v}`}
        labels={{ applyPlanAction: "确认下发配额" }}
      />,
    );

    expect(container.querySelector('[data-slot="app-shell"][data-frame="inset"]')).toBeTruthy();
    expect(screen.getAllByText("算力预算中心").length).toBeGreaterThan(0);
    expect(screen.getByText("适配账单沙盘")).toBeTruthy();
    expect(screen.getByRole("button", { name: "确认下发配额" })).toBeTruthy();
    expect(screen.getAllByText(/USD /).length).toBeGreaterThan(0);

    rerender(<AiChatSpendScreen status="loading" />);
    expect(
      container.querySelector('[data-slot="ai-chat-spend-screen"]')?.getAttribute("aria-busy"),
    ).toBe("true");

    rerender(<AiChatSpendScreen status="empty" labels={{ empty: "暂无计费数据" }} />);
    expect(screen.getByText("暂无计费数据")).toBeTruthy();

    rerender(
      <AiChatSpendScreen
        status="error"
        error="计费账单服务异常"
        onRetry={onRetry}
        labels={{ retry: "重新同步账单" }}
      />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新同步账单" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

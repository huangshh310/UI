/** ModelUsage 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ModelUsage,
  type ModelUsageData,
  type UsageCompany,
  type UsageMetric,
} from "../../index.js";

afterEach(cleanup);

const USAGE_DATA: ModelUsageData = {
  since: "较上周",
  previous: { tokens: 2_680_000, cost: 32, requests: 1_200 },
  companies: [
    {
      id: "anthropic",
      name: "Anthropic",
      color: "var(--ui-destructive)",
      models: [
        {
          id: "sonnet",
          name: "Claude Sonnet",
          usage: { tokens: 2_180_000, cost: 16, requests: 900 },
          tasks: { search: { tokens: 500_000 }, code: { tokens: 1_680_000 } },
        },
      ],
    },
    {
      id: "openai",
      name: "OpenAI",
      color: "var(--ui-context-tools)",
      models: [
        {
          id: "gpt",
          name: "GPT-5.5",
          usage: { tokens: 1_520_000, cost: 14, requests: 700 },
          tasks: { search: { tokens: 900_000 }, code: { tokens: 620_000 } },
        },
      ],
    },
  ],
};

interface TelemetryBillingReport {
  windowLabel: string;
  vendors: {
    key: string;
    title: string;
    series: { slug: string; label: string; tok: number; usd: number; req: number }[];
  }[];
}

describe("ModelUsage", () => {
  it("切换统计维度、悬停厂商柱联动浮卡并回调点击载荷", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(company: UsageCompany) => void>();
    render(<ModelUsage title="模型用量统计" data={USAGE_DATA} onCompanySelect={onSelect} />);

    const card = screen.getByRole("article", { name: "模型用量统计" });
    expect(within(card).getByText("3.70M")).toBeTruthy();

    const anthropicBtn = within(card).getByRole("button", { name: /Anthropic/ });
    await user.hover(anthropicBtn);
    expect(within(card).getByText("Claude Sonnet")).toBeTruthy();
    expect(within(card).getByText("任务分布")).toBeTruthy();

    await user.click(anthropicBtn);
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect.mock.calls[0]?.[0].id).toBe("anthropic");

    await user.click(within(card).getByRole("button", { name: "费用" }));
    expect(within(card).getByText("$30")).toBeTruthy();
  });

  it("支持通过 adapter 转换自有监控接口数据", () => {
    const report: TelemetryBillingReport = {
      windowLabel: "环比上月",
      vendors: [
        {
          key: "google",
          title: "Google",
          series: [{ slug: "g25", label: "Gemini 2.5", tok: 4_500_000, usd: 42, req: 3200 }],
        },
      ],
    };
    render(
      <ModelUsage
        title="账单汇总"
        data={report}
        adapter={(src: TelemetryBillingReport) => ({
          since: src.windowLabel,
          companies: src.vendors.map((v) => ({
            id: v.key,
            name: v.title,
            models: v.series.map((s) => ({
              id: s.slug,
              name: s.label,
              usage: { tokens: s.tok, cost: s.usd, requests: s.req },
            })),
          })),
        })}
      />,
    );
    expect(screen.getAllByText("4.50M").length).toBeGreaterThan(0);
    expect(screen.getByText("Google")).toBeTruthy();
  });

  it("支持受控与非受控统计维度切换", async () => {
    const user = userEvent.setup();
    const onMetricChange = vi.fn<(m: UsageMetric) => void>();
    render(
      <ModelUsage
        title="受控用量"
        data={USAGE_DATA}
        metric="tokens"
        onMetricChange={onMetricChange}
      />,
    );
    const card = screen.getByRole("article", { name: "受控用量" });
    await user.click(within(card).getByRole("button", { name: "请求" }));
    expect(onMetricChange).toHaveBeenCalledWith("requests");
    expect(within(card).getByRole("button", { name: "Token" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("支持空态、加载态与错误态及 onRetry，标题与切换器保持可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <ModelUsage title="模型用量统计" labels={{ empty: "暂无账单明细" }} />,
    );
    const card = screen.getByRole("article", { name: "模型用量统计" });
    expect(within(card).getByText("暂无账单明细")).toBeTruthy();
    expect(within(card).getByRole("button", { name: "费用" })).toBeTruthy();

    rerender(<ModelUsage title="模型用量统计" status="loading" />);
    expect(card.getAttribute("aria-busy")).toBe("true");

    rerender(
      <ModelUsage title="模型用量统计" status="error" error="用量报表服务超时" onRetry={onRetry} />,
    );
    expect(within(card).getByRole("alert").textContent).toContain("用量报表服务超时");
    await user.click(within(card).getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持 labels 与 formatValue 覆盖", () => {
    render(
      <ModelUsage
        title="Weekly usage"
        data={USAGE_DATA}
        formatValue={(val) => `${Math.round(val / 1000)}K`}
        labels={{
          metricTokens: "Tokens",
          metricCost: "Spend",
          metricRequests: "Calls",
          taskDistribution: "Task share",
        }}
      />,
    );
    expect(screen.getByText("3700K")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Spend" })).toBeTruthy();
    expect(screen.getByText("Task share")).toBeTruthy();
  });
});

/**
 * CostWaterfall 的行为规约：覆盖用户数据渲染、子树聚合与退款回退、键盘导航、受控状态、
 * adapter 转换、loading / empty / error 与重试、formatValue / labels 覆盖与原生属性透传。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CostWaterfall, type CostMode, type CostStep } from "../../index.js";

const steps: CostStep[] = [
  {
    id: "team",
    name: "Team",
    kind: "agent",
    status: "done",
    cost: 1,
    children: [
      {
        id: "agent",
        name: "Research",
        kind: "agent",
        status: "done",
        children: [
          {
            id: "llm",
            name: "Compare",
            kind: "llm",
            status: "done",
            cost: 4,
            tokensIn: 4200,
            tokensOut: 300,
            input: "Compare plans",
            output: "Annual",
          },
        ],
      },
    ],
  },
  { id: "refund", name: "Credit", kind: "tool", status: "done", cost: -2 },
];

afterEach(cleanup);

describe("CostWaterfall 数据计算与交互导航", () => {
  it("计入自身和下级费用，退款回退，定位最贵调用并展开两层祖先", async () => {
    const user = userEvent.setup();
    render(
      <CostWaterfall
        data={{ steps }}
        defaultCollapsed={["team", "agent"]}
        formatValue={(x) => `€${x}`}
      />,
    );
    expect(screen.getByText("€3")).toBeTruthy();
    expect(screen.getByRole("treeitem", { name: /Team.*€5.*4.5k/ })).toBeTruthy();
    expect(screen.queryByRole("treeitem", { name: /Compare/ })).toBeNull();

    await user.click(screen.getByRole("button", { name: /Compare/ }));
    const row = screen.getByRole("treeitem", { name: /Compare/ });
    expect(document.activeElement).toBe(row);
    expect(row.getAttribute("aria-level")).toBe("3");
    expect(screen.getByText("Compare plans")).toBeTruthy();

    await user.keyboard("{Escape}{ArrowLeft}{ArrowLeft}");
    expect(screen.queryByText("Compare plans")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: /Research/ }));
    expect(document.activeElement?.getAttribute("aria-expanded")).toBe("false");

    await user.keyboard("{End}");
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: /Credit/ }));
  });

  it("受控切换需等待上层回传，切换后保留详情和总费用，回调携带完整载荷", async () => {
    const user = userEvent.setup();
    const onModeChange = vi.fn<(mode: CostMode) => void>();
    const onOpenChange = vi.fn<(id: string | null, step?: CostStep) => void>();

    const { rerender } = render(
      <CostWaterfall
        data={{ steps }}
        mode="cost"
        onModeChange={onModeChange}
        onOpenChange={onOpenChange}
        formatValue={(v) => `${v < 0 ? "-" : ""}$${Math.abs(v).toFixed(2)}`}
      />,
    );
    const tokens = screen.getByRole("button", { name: "Tokens" });
    await user.click(screen.getByRole("treeitem", { name: /Compare/ }));
    expect(onOpenChange).toHaveBeenCalledWith("llm", expect.objectContaining({ id: "llm" }));

    await user.click(tokens);
    expect(onModeChange).toHaveBeenCalledWith("tokens");
    expect(tokens.getAttribute("aria-pressed")).toBe("false");

    rerender(
      <CostWaterfall
        data={{ steps }}
        mode="tokens"
        formatValue={(v) => `${v < 0 ? "-" : ""}$${Math.abs(v).toFixed(2)}`}
      />,
    );
    expect(tokens.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("Annual")).toBeTruthy();
    expect(
      within(screen.getByRole("treeitem", { name: /Credit/ })).getByText("-$2.00"),
    ).toBeTruthy();
  });

  it("零费用的失败工具仍可查看错误，不显示可点击的最贵步骤按钮", async () => {
    const user = userEvent.setup();
    render(
      <CostWaterfall
        data={{
          steps: [{ id: "x", kind: "tool", status: "failed", name: "Load", error: "Timed out" }],
        }}
      />,
    );
    expect(screen.queryByRole("button", { name: /Load/ })).toBeNull();
    await user.click(screen.getByRole("treeitem", { name: /Load/ }));
    expect(screen.getByText("Timed out")).toBeTruthy();
  });
});

describe("CostWaterfall 适配、状态与文案覆盖", () => {
  it("支持 adapter 转换源数据、labels 与格式化覆盖及原生属性透传", () => {
    interface TraceSpanPayload {
      title: string;
      spans: {
        spanId: string;
        label: string;
        category: "llm" | "tool" | "agent";
        ok: boolean;
        usd: number;
        ms: number;
      }[];
    }
    const payload: TraceSpanPayload = {
      title: "季度报告生成",
      spans: [{ spanId: "s1", label: "规划提纲", category: "llm", ok: true, usd: 0.12, ms: 1500 }],
    };

    render(
      <CostWaterfall
        data={payload}
        adapter={(raw) => ({
          task: raw.title,
          steps: raw.spans.map((s) => ({
            id: s.spanId,
            name: s.label,
            kind: s.category,
            status: s.ok ? "done" : "failed",
            cost: s.usd,
            duration: s.ms,
          })),
        })}
        formatValue={(v) => `¥${(v * 7).toFixed(2)}`}
        formatDuration={(ms) => `${ms} 毫秒`}
        labels={{
          title: "调用追踪",
          totalCost: "累计账单",
          runDone: "全部完成",
        }}
        data-testid="cw-trace"
        style={{ maxWidth: 680 }}
      />,
    );

    const root = screen.getByTestId("cw-trace");
    expect(root.getAttribute("data-slot")).toBe("cost-waterfall");
    expect(root.style.maxWidth).toBe("680px");
    expect(screen.getByText("调用追踪")).toBeTruthy();
    expect(screen.getByText("季度报告生成")).toBeTruthy();
    expect(screen.getByText("累计账单")).toBeTruthy();
    expect(screen.getByText("全部完成")).toBeTruthy();
    expect(screen.getByText("1500 毫秒")).toBeTruthy();
    expect(screen.getAllByText("¥0.84").length).toBeGreaterThanOrEqual(1);
  });

  it("缺省数据进入空态，支持 loading 与 error 状态及 onRetry，标题栏始终可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender, container } = render(<CostWaterfall title="运行费用" task="比对模型报价" />);

    expect(screen.getByText("运行费用")).toBeTruthy();
    expect(screen.getByText("比对模型报价")).toBeTruthy();
    expect(screen.getByText("暂无执行步骤")).toBeTruthy();

    rerender(<CostWaterfall title="运行费用" status="loading" />);
    expect(container.querySelector('[data-slot="cost-waterfall"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <CostWaterfall title="运行费用" status="error" error="追踪服务异常" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("追踪服务异常");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

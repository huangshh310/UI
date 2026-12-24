import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import {
  RevenueChat,
  type RevenueAssistantTurn,
  type RevenueChatData,
  type RevenueChatFocus,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_DATA: RevenueChatData = {
  turns: [
    {
      id: "u1",
      role: "user",
      text: "上季度整体营收表现如何？",
    },
    {
      id: "a1",
      role: "assistant",
      text: "Q3 收口在 $1.24M，较 Q2 增长 18%，高出年度目标 9%。",
      kpis: [
        { label: "Q3 总营收", value: "$1.24M", change: "+18%", positive: true },
        { label: "单客均价", value: "$412", change: "+6%", positive: true },
        { label: "月度流失率", value: "2.1%", change: "-0.4%", positive: false },
      ],
      caption: "周度营收同比趋势 · 2026 Q3",
      chart: {
        kind: "trend",
        labels: ["W27", "W28", "W29", "W30", "W31", "W32"],
        current: [84, 88, 91, 96, 102, 118],
        previous: [71, 74, 76, 80, 82, 86],
        currentLabel: "2026 Q3",
        previousLabel: "去年同期",
        mark: 5,
      },
      sources: ["账单系统", "客户关系库"],
    },
    {
      id: "u2",
      role: "user",
      text: "按大区拆分营收",
    },
    {
      id: "a2",
      role: "assistant",
      text: "欧洲区贡献近一半营收，北美区增速最快。",
      caption: "按大区与套餐拆分 · 2026 Q3",
      chart: {
        kind: "split",
        title: "2026 Q3",
        total: "$1.24M",
        delta: "较 Q2 +18%",
        groups: [
          {
            name: "欧洲区",
            tone: "blue",
            parts: [
              { name: "企业版", value: 318_000 },
              { name: "专业版", value: 196_000 },
              { name: "基础版", value: 99_000 },
            ],
          },
          {
            name: "北美区",
            tone: "purple",
            parts: [
              { name: "企业版", value: 224_000 },
              { name: "专业版", value: 136_000 },
              { name: "基础版", value: 61_000 },
            ],
          },
        ],
      },
      sources: ["账单系统"],
      next: ["预测 Q4 走势", "为什么第 35 周出现跳涨？"],
    },
  ],
};

describe("RevenueChat", () => {
  it("渲染多轮对话、KPI 卡片、折线图、堆叠柱图与来源胶囊", () => {
    const { container } = render(<RevenueChat data={SAMPLE_DATA} />);

    expect(screen.getByText("上季度整体营收表现如何？")).toBeTruthy();
    expect(screen.getAllByText("$1.24M").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("Q3 总营收")).toBeTruthy();
    expect(container.querySelector('[data-rcb-chart="trend"]')).toBeTruthy();
    expect(container.querySelector('[data-rcb-chart="split"]')).toBeTruthy();
    expect(screen.getByText("客户关系库")).toBeTruthy();
    expect(screen.getByRole("button", { name: "预测 Q4 走势" })).toBeTruthy();
  });

  it("点击追问建议胶囊触发内置预测问答并渲染 forecast 折线图", async () => {
    const { container } = render(<RevenueChat data={SAMPLE_DATA} />);

    fireEvent.click(screen.getByRole("button", { name: "预测 Q4 走势" }));

    await waitFor(
      () => {
        expect(container.querySelector('[data-rcb-chart="forecast"]')).toBeTruthy();
        expect(screen.getByText("$1.41M")).toBeTruthy();
      },
      { timeout: 2_500 },
    );
  });

  it("点击柱状图弹出追问浮层，提交后追加带引用的回复，且支持 Escape 关闭", async () => {
    const asked: { q: string; focus?: RevenueChatFocus }[] = [];
    const customAnswer = (q: string, focus?: RevenueChatFocus): RevenueAssistantTurn => {
      asked.push({ q, focus });
      return {
        role: "assistant",
        text: `已按 ${focus?.label ?? "全部"} 完成拆解：企业版占比 52%。`,
        sources: ["账单系统"],
      };
    };

    const { container } = render(<RevenueChat data={SAMPLE_DATA} onAsk={customAnswer} />);

    const euBar = container.querySelector('[data-rcb-bar="欧洲区"]') as HTMLButtonElement;
    expect(euBar).toBeTruthy();
    fireEvent.click(euBar);
    expect(euBar.getAttribute("data-bar-picked")).toBe("true");

    const popover = container.querySelector("[data-rcb-ask-popover]");
    expect(popover).toBeTruthy();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(container.querySelector("[data-rcb-ask-popover]")).toBeNull();

    fireEvent.click(euBar);
    const input = screen.getByPlaceholderText("就 欧洲区 提问…");
    fireEvent.change(input, { target: { value: "拆分各套餐占比" } });
    fireEvent.submit(input.closest("form") as HTMLFormElement);

    await waitFor(
      () => {
        expect(asked.length).toBe(1);
        expect(asked[0]?.focus?.label).toBe("欧洲区");
        expect(screen.getByText("拆分各套餐占比")).toBeTruthy();
        expect(screen.getByText("已按 欧洲区 完成拆解：企业版占比 52%。")).toBeTruthy();
      },
      { timeout: 2_000 },
    );
  });

  it("支持折线图键盘 Enter 选区与方向键扩展追问", () => {
    const { container } = render(<RevenueChat data={SAMPLE_DATA} />);
    const plot = container.querySelector("[data-rcb-line-plot]") as HTMLDivElement;
    expect(plot).toBeTruthy();

    fireEvent.focus(plot);
    fireEvent.keyDown(plot, { key: "Enter" });
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    fireEvent.keyDown(plot, { key: "ArrowRight" });
    fireEvent.keyDown(plot, { key: "Enter" });

    expect(container.querySelector("[data-rcb-ask-popover]")).toBeTruthy();
    expect(screen.getByText("W27 – W29")).toBeTruthy();
  });

  it("支持 liveIntro 首屏流式渐现、adapter 适配、空态引导与错误重试", async () => {
    interface RawReport {
      payload: RevenueChatData;
    }
    const { rerender, container } = render(
      <RevenueChat<RawReport>
        data={{ payload: SAMPLE_DATA }}
        adapter={(raw) => raw.payload}
        liveIntro
      />,
    );

    expect(container.querySelector("[data-rcb-caret]")).toBeTruthy();
    await waitFor(
      () => {
        expect(container.querySelector("[data-rcb-caret]")).toBeNull();
      },
      { timeout: 2_000 },
    );
    expect(screen.getByText("上季度整体营收表现如何？")).toBeTruthy();

    let retried = 0;
    rerender(
      <RevenueChat data={{ turns: [], starterPrompts: ["查看上月净留存"] }} status="empty" />,
    );
    expect(screen.getByText("从任意经营问题开始")).toBeTruthy();
    expect(screen.getByRole("button", { name: "查看上月净留存" })).toBeTruthy();

    rerender(
      <RevenueChat
        data={SAMPLE_DATA}
        status="error"
        error="营收数据服务暂不可用"
        onRetry={() => {
          retried += 1;
        }}
      />,
    );
    expect(screen.getByText("营收数据服务暂不可用")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retried).toBe(1);
  });
});

/** AgentCircuit 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentCircuit,
  type AgentCircuitData,
  type AgentCircuitStep,
  type AgentCircuitTool,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_TOOLS: AgentCircuitTool[] = [
  { id: "zendesk", name: "Zendesk", kind: "service", color: "#0ea5c6" },
  { id: "stripe", name: "Stripe", kind: "service", color: "#635bff" },
  { id: "rule", name: "退款规则", kind: "rule", badge: "$25", color: "#8a8a93" },
  { id: "approver", name: "林致远", kind: "person", color: "#f5a524" },
  { id: "resend", name: "Resend", kind: "service", color: "#d946ef" },
];

const SUCCESS_STEPS: AgentCircuitStep[] = [
  { id: "s1", tool: "zendesk", op: "get", arg: "#4821", latency: 88, result: "#4821 已读取" },
  { id: "s2", tool: "stripe", op: "get", arg: "ch_9a", latency: 412, result: "$38.00 已确认" },
  { id: "s3", tool: "rule", op: "check", arg: "$38", latency: 12, result: "超出 $25 自动上限" },
  { id: "s4", tool: "approver", op: "ask", arg: "审批", latency: 251_000, result: "林致远已批准" },
  {
    id: "s5",
    tool: "stripe",
    op: "refund",
    arg: "$38.00",
    latency: 361,
    write: true,
    result: "re_3QmT · $38.00 已退款",
  },
  {
    id: "s6",
    tool: "zendesk",
    op: "solve",
    arg: "#4821",
    latency: 95,
    write: true,
    result: "#4821 已结单",
  },
  {
    id: "s7",
    tool: "resend",
    op: "send",
    arg: "receipt",
    latency: 140,
    write: true,
    result: "退款回执已发送",
  },
];

const FAILED_STEPS: AgentCircuitStep[] = [
  ...SUCCESS_STEPS.slice(0, 4),
  {
    id: "f1",
    tool: "stripe",
    op: "refund",
    arg: "$38.00 · 第 1/3 次",
    latency: 30_000,
    fail: true,
    result: "30 秒超时",
  },
  {
    id: "f2",
    tool: "stripe",
    op: "refund",
    arg: "$38.00 · 第 2/3 次",
    latency: 30_000,
    fail: true,
    result: "30 秒超时",
  },
  {
    id: "f3",
    tool: "stripe",
    op: "refund",
    arg: "$38.00 · 第 3/3 次",
    latency: 30_000,
    fail: true,
    result: "30 秒超时",
  },
];

const SAMPLE_DATA: AgentCircuitData = {
  agent: "Juno",
  task: "处理工单 #4821 退款",
  model: { name: "claude-opus-4", color: "#d97757" },
  tools: SAMPLE_TOOLS,
  steps: SUCCESS_STEPS,
  startedAt: 13 * 3600 + 58 * 60 + 2,
  outcome: { done: "已退款 $38", stopped: "未完成退款" },
};

describe("AgentCircuit", () => {
  it("定格完成态时渲染芯片信息、全部工具卡片、耗时汇总与起始时刻", () => {
    const onFinish = vi.fn<(stopped: boolean) => void>();
    render(<AgentCircuit data={SAMPLE_DATA} at={Number.POSITIVE_INFINITY} onFinish={onFinish} />);

    const region = screen.getByRole("article", { name: "智能体调用电路" });
    expect(region.getAttribute("data-surface")).toBe("clean");
    expect(region.getAttribute("data-phase")).toBe("done");

    expect(within(region).getByText("Juno")).toBeTruthy();
    expect(within(region).getByText("claude-opus-4")).toBeTruthy();
    expect(within(region).getByText("处理工单 #4821 退款")).toBeTruthy();
    expect(within(region).getByText("已退款 $38")).toBeTruthy();
    expect(within(region).getByText(/13:58:02/)).toBeTruthy();
    expect(within(region).getByText("2 次 · 183ms")).toBeTruthy();
    expect(within(region).getByText("2 次 · 773ms")).toBeTruthy();
    expect(within(region).getByText("$25")).toBeTruthy();
    expect(onFinish).toHaveBeenCalledWith(false);
  });

  it("失败中止时展示失败文案与仅在传入 onRetry 时的重试按钮，点击触发回调", async () => {
    const onRetry = vi.fn<() => void>();
    const onFinish = vi.fn<(stopped: boolean) => void>();
    const failedData: AgentCircuitData = { ...SAMPLE_DATA, steps: FAILED_STEPS };

    const { rerender } = render(
      <AgentCircuit data={failedData} at={Number.POSITIVE_INFINITY} onFinish={onFinish} />,
    );
    const region = screen.getByRole("article", { name: "智能体调用电路" });
    expect(region.getAttribute("data-phase")).toBe("stopped");
    expect(within(region).getByText("未完成退款")).toBeTruthy();
    expect(within(region).queryByRole("button", { name: "重试退款" })).toBeNull();
    expect(onFinish).toHaveBeenCalledWith(true);

    rerender(
      <AgentCircuit
        data={failedData}
        at={Number.POSITIVE_INFINITY}
        labels={{ retryRun: "重试退款" }}
        onRetry={onRetry}
      />,
    );
    await userEvent.click(within(region).getByRole("button", { name: "重试退款" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持点击调用块切换选中态并在卡片右上角展示返回结果摘要", async () => {
    const onStepSelect = vi.fn<(step: AgentCircuitStep | null, index: number) => void>();
    render(
      <AgentCircuit data={SAMPLE_DATA} at={Number.POSITIVE_INFINITY} onStepSelect={onStepSelect} />,
    );

    const callButton = screen.getByRole("button", { name: /Zendesk.*95ms/ });
    await userEvent.click(callButton);

    expect(onStepSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "s6", result: "#4821 已结单" }),
      5,
    );
    expect(screen.getByText("#4821 已结单")).toBeTruthy();
  });

  it("支持 autoplay=false 就绪态与 from 断点续跑", () => {
    const { rerender } = render(<AgentCircuit data={SAMPLE_DATA} autoplay={false} />);
    const region = screen.getByRole("article", { name: "智能体调用电路" });
    expect(region.getAttribute("data-phase")).toBe("ready");
    expect(within(region).getByText("就绪")).toBeTruthy();

    rerender(<AgentCircuit data={SAMPLE_DATA} from={4} autoplay={false} />);
    expect(within(region).getAllByText("4m 11s").length).toBeGreaterThanOrEqual(2);
  });

  it("通过 adapter 转换自有数据结构，并支持 formatDuration、formatStartTime 与 labels 覆盖", () => {
    interface RawRun {
      bot: string;
      llm: string;
      connectors: { key: string; title: string }[];
      events: { target: string; tookMs: number; isWrite?: boolean; summary?: string }[];
    }
    const raw: RawRun = {
      bot: "Atlas",
      llm: "gpt-5",
      connectors: [{ key: "db", title: "Orders DB" }],
      events: [{ target: "db", tookMs: 240, isWrite: true, summary: "已写入订单" }],
    };

    render(
      <AgentCircuit
        data={raw}
        adapter={(src: RawRun) => ({
          agent: src.bot,
          model: { name: src.llm },
          tools: src.connectors.map((c) => ({ id: c.key, name: c.title })),
          steps: src.events.map((e) => ({
            tool: e.target,
            latency: e.tookMs,
            write: e.isWrite,
            result: e.summary,
          })),
          startedAt: 3600,
        })}
        at={Number.POSITIVE_INFINITY}
        formatDuration={(ms) => `${ms} 毫秒`}
        formatStartTime={() => "01:00"}
        labels={{ title: "电路图", done: "执行完毕", startedFrom: (t) => `始于 ${t}` }}
      />,
    );

    const region = screen.getByRole("article", { name: "电路图" });
    expect(within(region).getByText("Atlas")).toBeTruthy();
    expect(within(region).getByText("执行完毕")).toBeTruthy();
    expect(within(region).getByText("240 毫秒")).toBeTruthy();
    expect(within(region).getByText(/始于 01:00/)).toBeTruthy();
  });

  it("空、加载与错误态正确展示且错误态支持重试", async () => {
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<AgentCircuit labels={{ empty: "暂无运行轨迹" }} />);
    const region = screen.getByRole("article", { name: "智能体调用电路" });
    expect(region.getAttribute("data-status")).toBe("empty");
    expect(screen.getByText("暂无运行轨迹")).toBeTruthy();

    rerender(<AgentCircuit status="loading" />);
    expect(region.getAttribute("aria-busy")).toBe("true");

    rerender(<AgentCircuit status="error" error="日志拉取失败" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("日志拉取失败");
    await userEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

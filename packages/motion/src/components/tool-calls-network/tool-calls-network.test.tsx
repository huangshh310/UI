/** ToolCallsNetwork 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ToolCallsNetwork,
  type NetworkCall,
  type NetworkFilterKey,
  type ToolCallsNetworkData,
} from "../../index.js";

afterEach(cleanup);

const CALLS: readonly NetworkCall[] = [
  {
    id: "c1",
    name: "claude-sonnet-4",
    kind: "llm",
    status: "done",
    agent: "planner",
    start: 0,
    end: 1420,
    tokensIn: 3200,
    tokensOut: 640,
    phases: { queued: 40, waiting: 310 },
    request: { model: "claude-sonnet-4", temperature: 0.2 },
    response: { finishReason: "tool_use" },
  },
  {
    id: "c2",
    name: "search_docs",
    kind: "tool",
    status: "failed",
    agent: "retriever",
    start: 1450,
    end: 2100,
    bytes: 2048,
    code: "429",
    error: "Rate limit exceeded",
    retries: [{ start: 1600, duration: 220, code: "429", error: "Too Many Requests" }],
  },
];

const DATA: ToolCallsNetworkData = {
  calls: CALLS,
  agents: [
    { id: "planner", name: "规划器" },
    { id: "retriever", name: "检索器" },
  ],
};

interface TraceSpan {
  span_id: string;
  op: string;
  started: number;
  finished: number;
  ok: boolean;
}

describe("ToolCallsNetwork", () => {
  it("支持类型筛选、搜索并展开请求与重试详情抽屉，失败调用可回调重新发起", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(id: string | null) => void>();
    const onRetryCall = vi.fn<(call: NetworkCall) => void>();
    render(
      <ToolCallsNetwork
        data={DATA}
        live
        onOpenChange={onOpenChange}
        onRetryCall={onRetryCall}
        title="调用网络"
      />,
    );

    expect(screen.getByText("2 次调用")).toBeDefined();
    expect(screen.getByText("1 失败")).toBeDefined();

    await user.click(screen.getByRole("radio", { name: /错误/ }));
    expect(screen.queryByText("claude-sonnet-4")).toBeNull();
    expect(screen.getByText("search_docs")).toBeDefined();

    await user.click(screen.getByRole("button", { name: /search_docs/ }));
    expect(onOpenChange).toHaveBeenCalledWith("c2");

    await user.click(screen.getByRole("button", { name: /重试 \(1\)/ }));
    expect(screen.getByText(/Too Many Requests/)).toBeDefined();

    await user.click(screen.getByRole("button", { name: "重新发起" }));
    expect(onRetryCall).toHaveBeenCalledWith(CALLS[1]);
  });

  it("未提供 onRetryCall 时不渲染重新发起按钮", async () => {
    const user = userEvent.setup();
    render(<ToolCallsNetwork data={DATA} defaultOpenId="c2" />);
    expect(screen.getByRole("button", { name: "关闭详情" })).toBeDefined();
    await user.click(screen.getByRole("button", { name: /重试 \(1\)/ }));
    expect(screen.queryByRole("button", { name: "重新发起" })).toBeNull();
  });

  it("通过 adapter 把链路追踪 span 转换为调用记录", () => {
    const spans: TraceSpan[] = [
      { span_id: "s1", op: "vector.search", started: 0, finished: 300, ok: true },
      { span_id: "s2", op: "http.get", started: 320, finished: 900, ok: false },
    ];
    render(
      <ToolCallsNetwork
        data={spans}
        adapter={(source: TraceSpan[]) => ({
          calls: source.map((span) => ({
            id: span.span_id,
            name: span.op,
            kind: "tool" as const,
            status: span.ok ? ("done" as const) : ("failed" as const),
            agent: "worker",
            start: span.started,
            end: span.finished,
          })),
        })}
      />,
    );
    expect(screen.getByText("vector.search")).toBeDefined();
    expect(screen.getByText("1 失败")).toBeDefined();
  });

  it("受控 filter 只回调不自行切换", async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn<(filter: NetworkFilterKey) => void>();
    render(<ToolCallsNetwork data={DATA} filter="llm" onFilterChange={onFilterChange} />);
    expect(screen.queryByText("search_docs")).toBeNull();

    await user.click(screen.getByRole("radio", { name: /错误/ }));
    expect(onFilterChange).toHaveBeenCalledWith("errors");
    expect(screen.queryByText("search_docs")).toBeNull();
    expect(screen.getByText("claude-sonnet-4")).toBeDefined();
  });

  it("空、加载与错误态保留标题栏，错误态可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <ToolCallsNetwork title="调用网络" labels={{ empty: "本轮没有调用" }} />,
    );
    expect(screen.getByText("调用网络")).toBeDefined();
    expect(screen.getByText("本轮没有调用")).toBeDefined();

    rerender(<ToolCallsNetwork title="调用网络" status="loading" />);
    expect(screen.getByText("加载中")).toBeDefined();

    rerender(
      <ToolCallsNetwork title="调用网络" status="error" error="追踪服务超时" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("追踪服务超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("labels 与 formatDuration 覆盖内部文案和耗时格式", () => {
    render(
      <ToolCallsNetwork
        data={DATA}
        formatDuration={(ms) => `${ms}ms!`}
        labels={{
          callCount: (count) => `${count} calls`,
          filterErrors: "Errors",
          searchLabel: "Filter calls",
        }}
      />,
    );
    expect(screen.getByText("2 calls")).toBeDefined();
    expect(screen.getByRole("radio", { name: /Errors/ })).toBeDefined();
    expect(screen.getByRole("searchbox", { name: "Filter calls" })).toBeDefined();
    expect(screen.getByText("1420ms!")).toBeDefined();
  });
});

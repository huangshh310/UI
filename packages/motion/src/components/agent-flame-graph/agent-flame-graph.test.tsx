import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentFlameGraph, type FlameNode } from "../../index.js";

afterEach(cleanup);
const failed: FlameNode = {
  id: "run",
  kind: "tool",
  name: "shell.run",
  tool: "终端",
  start: 1600,
  end: 1900,
  status: "failed",
  error: "断言失败",
  cost: -3,
  tokens: Number.NaN,
};
const root: FlameNode = {
  id: "main",
  name: "调度",
  kind: "agent",
  model: "Alpha",
  start: 0,
  end: 4000,
  cost: 1,
  children: [
    {
      id: "first",
      name: "开发",
      kind: "agent",
      start: 0,
      end: 3000,
      tokens: 40,
      children: [
        {
          id: "llm",
          name: "Alpha",
          kind: "llm",
          detail: "生成代码",
          start: 500,
          end: 2000,
          tokens: 60,
          cost: 2,
          children: [failed],
        },
        {
          id: "other",
          name: "Alpha 复核",
          kind: "llm",
          start: 1500,
          end: 2500,
          tokens: 100,
          cost: 1,
        },
      ],
    },
    { id: "last", name: "检查", kind: "agent", start: 3000, end: 4000 },
  ],
};
const block = (name: RegExp) => screen.getByRole("treeitem", { name });

describe("AgentFlameGraph", () => {
  it("重叠区间只计一次，切换指标按自身及后代用量汇总，忽略非法数字", async () => {
    const user = userEvent.setup();
    render(
      <AgentFlameGraph
        data={root}
        defaultQuery="alpha"
        formatValue={(value, metric) => (metric === "cost" ? `¥${value}` : String(value))}
      />,
    );
    expect(block(/^调度/).textContent).toMatch(/200 tokens.*¥4/);
    expect(screen.getByRole("status").textContent).toMatch(/2 项.*50%/);
    await user.click(screen.getByRole("radio", { name: "Token" }));
    expect(screen.getByRole("status").textContent).toContain("80%");
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("status").textContent).toContain("75%");
    await user.clear(screen.getByRole("searchbox"));
    await user.type(screen.getByRole("searchbox"), "生成代码");
    expect(screen.getByRole("status").textContent).toMatch(/1 项.*50%/);
  });
  it("方向键移动、放大和逐级返回，重试按钮与快捷键都传回原记录", async () => {
    const user = userEvent.setup();
    const retries: FlameNode[] = [];
    render(<AgentFlameGraph data={root} onRetryNode={(node) => retries.push(node)} />);
    block(/^调度/).focus();
    await user.keyboard("{ArrowDown}{ArrowRight}");
    expect(document.activeElement).toBe(block(/^检查/));
    await user.keyboard("{ArrowLeft}{Enter}");
    expect(screen.getByRole("navigation").textContent).toContain("开发");
    expect(screen.queryByRole("treeitem", { name: /^检查/ })).toBeNull();
    await user.keyboard("{ArrowDown}{ArrowDown}r{Tab}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "重试" }));
    await user.keyboard("{Enter}{Escape}");
    expect(retries).toEqual([failed, failed]);
    expect(document.activeElement).toBe(block(/^shell.run/));
    await user.keyboard("{Home}{Backspace}");
    expect(block(/^检查/)).toBeTruthy();
  });
  it("外部控制缩放、指标、查询和时钟时只发出变更请求", async () => {
    const user = userEvent.setup();
    const changes: unknown[] = [];
    const props = {
      data: { ...root, end: undefined, status: "running" as const },
      zoomId: null,
      query: "",
      metric: "time" as const,
      onZoomChange: (v: string | null) => changes.push(v),
      onMetricChange: (v: string) => changes.push(v),
      onQueryChange: (v: string) => changes.push(v),
    };
    const view = render(<AgentFlameGraph {...props} now={5000} />);
    await user.click(block(/^开发/));
    await user.click(screen.getByRole("radio", { name: "费用" }));
    await user.type(screen.getByRole("searchbox"), "a");
    expect(changes).toEqual(["first", "cost", "a"]);
    expect(block(/^调度/).textContent).toContain("5.0s");
    view.rerender(<AgentFlameGraph {...props} now={6500} zoomId="first" />);
    expect(block(/^调度/).textContent).toContain("6.5s");
    expect(screen.getByRole("navigation").textContent).toContain("开发");
  });
  it("通过 adapter 转换自有调用记录，文案可经 labels 覆盖", () => {
    interface Span {
      span_id: string;
      op: string;
      begin: number;
      finish: number;
    }
    render(
      <AgentFlameGraph
        data={{ span_id: "s1", op: "plan", begin: 0, finish: 1200 }}
        adapter={(span: Span) => ({
          id: span.span_id,
          name: span.op,
          kind: "agent",
          start: span.begin,
          end: span.finish,
        })}
        labels={{ title: "Trace", metrics: { time: "Time", tokens: "Tokens", cost: "Cost" } }}
      />,
    );
    expect(screen.getByText("Trace")).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Tokens" })).toBeTruthy();
    expect(block(/^plan 1.2s/)).toBeTruthy();
  });
  it("空、加载与错误态保留标题并可重试", async () => {
    const user = userEvent.setup();
    const retries: number[] = [];
    const view = render(<AgentFlameGraph title="调用" labels={{ empty: "还没有调用" }} />);
    expect(screen.getByText("还没有调用")).toBeTruthy();
    view.rerender(<AgentFlameGraph title="调用" status="loading" />);
    expect(document.querySelector('[aria-busy="true"]')).toBeTruthy();
    view.rerender(
      <AgentFlameGraph
        title="调用"
        status="error"
        error="追踪服务异常"
        onRetry={() => retries.push(1)}
      />,
    );
    expect(screen.getByText("调用")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("追踪服务异常");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toEqual([1]);
  });
});

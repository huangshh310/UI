import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TraceWaterfall } from "../../index.js";
import type { TraceWaterfallSpan } from "../../index.js";

afterEach(cleanup);

const ROOT: TraceWaterfallSpan = {
  id: "run",
  name: "agent.run",
  kind: "agent",
  status: "done",
  start: 0,
  end: 1200,
  children: [
    {
      id: "llm",
      name: "llm.generate",
      kind: "llm",
      status: "done",
      start: 100,
      end: 900,
      model: "gpt-5",
      detail: "生成发布摘要",
      cost: 0.02,
      tokensIn: 1000,
      tokensOut: 500,
      input: "总结这 14 份记录",
      output: "6 条决策摘要",
    },
    {
      id: "tool",
      name: "tools.fetch",
      kind: "tool",
      status: "failed",
      start: 900,
      end: 1200,
      error: "数据源超时",
    },
  ],
};

describe("TraceWaterfall", () => {
  it("汇总耗时、成本、Token 与调用数并绘制条带", () => {
    render(<TraceWaterfall data={ROOT} now={1200} />);

    const region = screen.getByRole("article", { name: /运行追踪/ });
    expect(region.textContent).toContain("3 跨度");
    expect(region.textContent).toContain("$0.02");
    expect(region.textContent).toContain("LLM 调用");
    expect(region.textContent).toContain("工具调用");
    expect(region.textContent).toContain("数据源超时");
    expect(document.querySelectorAll('[data-slot="trace-waterfall-bar"]')).toHaveLength(3);
  });

  it("时间刻度以整秒标注并绘制 now 竖线", () => {
    render(<TraceWaterfall data={ROOT} now={1200} />);
    expect(screen.getByText("0s")).toBeTruthy();
    expect(document.querySelectorAll('[data-slot="trace-waterfall-now"]').length).toBeGreaterThan(
      0,
    );
  });

  it("展开跨度查看模型与输入输出", async () => {
    const user = userEvent.setup();
    render(<TraceWaterfall data={ROOT} defaultOpenId="llm" />);

    const row = screen.getByRole("button", { name: /llm\.generate/ });
    expect(row.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getAllByText("gpt-5").length).toBeGreaterThan(0);
    expect(screen.getByText(/总结这 14 份记录/)).toBeTruthy();

    await user.click(row);
    expect(row.getAttribute("aria-expanded")).toBe("false");
  });

  it("标出最慢跨度", () => {
    render(<TraceWaterfall data={ROOT} now={1200} />);
    expect(screen.getAllByText("最慢").length).toBeGreaterThan(0);
  });

  it("折叠子代理隐藏子行并显示数量徽标", async () => {
    const user = userEvent.setup();
    render(<TraceWaterfall data={ROOT} now={1200} />);

    expect(screen.getByRole("button", { name: /tools\.fetch/ })).toBeTruthy();

    const collapse = screen.getByRole("button", { name: "收起子调用 agent.run" });
    await user.click(collapse);

    expect(screen.queryByRole("button", { name: /tools\.fetch/ })).toBeNull();
    expect(screen.getByText("+2")).toBeTruthy();
    expect(document.querySelectorAll('[data-slot="trace-waterfall-bar"]')).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "展开子调用 agent.run" }));
    expect(screen.getByRole("button", { name: /tools\.fetch/ })).toBeTruthy();
  });

  it("live 模式显示实时徽标并推进 now 竖线", () => {
    render(<TraceWaterfall data={ROOT} live now={1200} />);
    expect(screen.getByText("实时")).toBeTruthy();
    expect(document.querySelectorAll('[data-slot="trace-waterfall-now"]').length).toBeGreaterThan(
      0,
    );
  });

  it("费用列按行显示成本", () => {
    render(<TraceWaterfall data={ROOT} now={1200} />);
    const region = screen.getByRole("article", { name: /运行追踪/ });
    expect(region.textContent).toContain("费用");
    // llm.generate 花费 $0.02，其余行无成本显示占位符
    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
  });

  it("通过 adapter 把自有追踪结构转换为跨度树", () => {
    interface RawSpan {
      spanId: string;
      op: string;
      startMs: number;
      endMs: number;
    }
    const raw: RawSpan[] = [
      { spanId: "a", op: "plan", startMs: 0, endMs: 400 },
      { spanId: "b", op: "search", startMs: 400, endMs: 900 },
    ];
    render(
      <TraceWaterfall
        data={raw}
        adapter={(rows: RawSpan[]) => ({
          id: "root",
          name: "run",
          kind: "agent",
          status: "done",
          start: 0,
          end: 900,
          children: rows.map((row) => ({
            id: row.spanId,
            name: row.op,
            kind: "tool" as const,
            status: "done" as const,
            start: row.startMs,
            end: row.endMs,
          })),
        })}
      />,
    );
    expect(screen.getByText("3 跨度")).toBeTruthy();
    expect(screen.getByRole("button", { name: /search/ })).toBeTruthy();
  });

  it("空、加载与错误态保留标题，错误态可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<TraceWaterfall title="追踪" labels={{ empty: "还没有运行" }} />);
    expect(
      within(screen.getByRole("article", { name: "追踪" })).getByText("还没有运行"),
    ).toBeTruthy();

    rerender(<TraceWaterfall title="追踪" status="loading" />);
    const loadingRegion = screen.getByRole("article", { name: "追踪" });
    expect(loadingRegion.getAttribute("aria-busy")).toBe("true");
    expect(within(loadingRegion).getByText("加载中")).toBeTruthy();

    rerender(<TraceWaterfall title="追踪" status="error" error="追踪服务超时" onRetry={onRetry} />);
    const errorRegion = screen.getByRole("article", { name: "追踪" });
    expect(within(errorRegion).getByRole("alert").textContent).toContain("追踪服务超时");
    await user.click(within(errorRegion).getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("labels 与格式化函数覆盖内部文案", () => {
    render(
      <TraceWaterfall
        data={ROOT}
        now={1200}
        live
        labels={{
          title: "Run trace",
          spanCount: (count) => `${count} spans`,
          live: "Live",
          statLlmCalls: "LLM calls",
          slowest: "Slowest",
          collapseChildren: (name) => `Collapse ${name}`,
        }}
        formatDuration={(ms) => `${ms} ms`}
      />,
    );
    const region = screen.getByRole("article", { name: "Run trace" });
    expect(region.textContent).toContain("3 spans");
    expect(region.textContent).toContain("LLM calls");
    expect(screen.getByText("Live")).toBeTruthy();
    expect(screen.getAllByText("Slowest").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Collapse agent.run" })).toBeTruthy();
    expect(screen.getByText("0 ms")).toBeTruthy();
  });

  it("受控 openId 只回调不自行切换", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(id: string | undefined) => void>();
    render(<TraceWaterfall data={ROOT} openId="llm" onOpenChange={onOpenChange} />);
    const row = screen.getByRole("button", { name: /llm\.generate/ });
    await user.click(row);
    expect(onOpenChange).toHaveBeenCalledWith(undefined);
    expect(row.getAttribute("aria-expanded")).toBe("true");
  });
});

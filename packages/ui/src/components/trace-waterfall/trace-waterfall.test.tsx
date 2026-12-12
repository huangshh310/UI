import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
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
    render(<TraceWaterfall root={ROOT} now={1200} />);

    const region = screen.getByRole("region", { name: /运行追踪/ });
    expect(region.textContent).toContain("3 跨度");
    expect(region.textContent).toContain("$0.02");
    expect(region.textContent).toContain("LLM 调用");
    expect(region.textContent).toContain("工具调用");
    expect(region.textContent).toContain("数据源超时");
    expect(document.querySelectorAll('[data-slot="trace-waterfall-bar"]')).toHaveLength(3);
  });

  it("时间刻度以整秒标注并绘制 now 竖线", () => {
    render(<TraceWaterfall root={ROOT} now={1200} />);
    expect(screen.getByText("0s")).toBeTruthy();
    expect(document.querySelectorAll('[data-slot="trace-waterfall-now"]').length).toBeGreaterThan(
      0,
    );
  });

  it("展开跨度查看模型与输入输出", async () => {
    const user = userEvent.setup();
    render(<TraceWaterfall root={ROOT} defaultOpenId="llm" />);

    const row = screen.getByRole("button", { name: /llm\.generate/ });
    expect(row.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getAllByText("gpt-5").length).toBeGreaterThan(0);
    expect(screen.getByText(/总结这 14 份记录/)).toBeTruthy();

    await user.click(row);
    expect(row.getAttribute("aria-expanded")).toBe("false");
  });

  it("标出最慢跨度", () => {
    render(<TraceWaterfall root={ROOT} now={1200} />);
    expect(screen.getAllByText("最慢").length).toBeGreaterThan(0);
  });

  it("折叠子代理隐藏子行并显示数量徽标", async () => {
    const user = userEvent.setup();
    render(<TraceWaterfall root={ROOT} now={1200} />);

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
    render(<TraceWaterfall root={ROOT} live now={1200} />);
    expect(screen.getByText("实时")).toBeTruthy();
    expect(document.querySelectorAll('[data-slot="trace-waterfall-now"]').length).toBeGreaterThan(
      0,
    );
  });

  it("费用列按行显示成本", () => {
    render(<TraceWaterfall root={ROOT} now={1200} />);
    const region = screen.getByRole("region", { name: /运行追踪/ });
    expect(region.textContent).toContain("费用");
    // llm.generate 花费 $0.02，其余行无成本显示占位符
    expect(screen.getAllByText("—").length).toBeGreaterThan(0);
  });
});

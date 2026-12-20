import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TokenFlow } from "../../index.js";

afterEach(cleanup);

describe("TokenFlow", () => {
  it("支持切换 Tokens 与费用视图，并点击节点查看来源与去向详情", () => {
    render(
      <TokenFlow
        title="退款问答流向"
        sources={[
          { id: "sys", label: "系统提示", kind: "system" },
          { id: "tool", label: "工具返回", kind: "tool" },
        ]}
        models={[{ id: "m1", label: "Claude Sonnet", price: 6 }]}
        outcomes={[
          { id: "ok", label: "已交付回复", tone: "delivered" },
          { id: "ret", label: "重试消耗", tone: "retried" },
        ]}
        links={[
          { from: "sys", to: "m1", tokens: 20_000, cost: 0.12 },
          { from: "tool", to: "m1", tokens: 80_000, cost: 0.48 },
          { from: "m1", to: "ok", tokens: 75_000, cost: 0.45 },
          { from: "m1", to: "ret", tokens: 25_000, cost: 0.15 },
        ]}
        previous={{ tokens: 120_000, cost: 0.72 }}
      />,
    );

    expect(screen.getByText("100K tokens")).toBeDefined();
    fireEvent.click(screen.getByRole("radio", { name: "$" }));
    expect(screen.getByText("$0.60")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /Claude Sonnet/ }));
    expect(screen.getByText("Claude Sonnet 详情")).toBeDefined();
  });
});

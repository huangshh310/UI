import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TokenFlow, type TokenFlowData, type TokenFlowUnit } from "../../index.js";

const SAMPLE_DATA: TokenFlowData = {
  sources: [
    { id: "sys", label: "系统提示", kind: "system" },
    { id: "tool", label: "工具返回", kind: "tool" },
  ],
  models: [{ id: "m1", label: "Sonnet", price: 6 }],
  outcomes: [
    { id: "ok", label: "已交付回复", tone: "delivered" },
    { id: "ret", label: "重试消耗", tone: "retried" },
  ],
  links: [
    { from: "sys", to: "m1", tokens: 20_000, cost: 0.12 },
    { from: "tool", to: "m1", tokens: 80_000, cost: 0.48 },
    { from: "m1", to: "ok", tokens: 75_000, cost: 0.45 },
    { from: "m1", to: "ret", tokens: 25_000, cost: 0.15 },
  ],
  previous: { tokens: 120_000, cost: 0.72 },
};

afterEach(cleanup);

describe("TokenFlow", () => {
  it("无数据时进入空态，标题栏与单位切换器保持可见", () => {
    const { container } = render(<TokenFlow title="退款问答流向" />);
    expect(container.querySelector('[data-slot="token-flow"]')?.getAttribute("data-status")).toBe(
      "empty",
    );
    expect(screen.getByText("退款问答流向")).toBeTruthy();
    expect(screen.getByText("暂无 Token 流向数据")).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Tokens" })).toBeTruthy();
  });

  it("支持加载态、错误态重试与自定义 labels", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender, container } = render(
      <TokenFlow title="流向分析" status="loading" labels={{ loading: "正在聚合流向" }} />,
    );
    expect(container.querySelector('[data-slot="token-flow"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByText("正在聚合流向")).toBeTruthy();

    rerender(
      <TokenFlow
        title="流向分析"
        status="error"
        error="流向聚合失败"
        onRetry={onRetry}
        labels={{ retry: "重新加载" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("流向聚合失败")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持切换 Tokens 与费用视图，并点击节点查看来源与去向详情", async () => {
    const user = userEvent.setup();
    const onUnitChange = vi.fn<(unit: TokenFlowUnit) => void>();
    const onSelectedNodeIdChange = vi.fn<(id: string | null) => void>();

    render(
      <TokenFlow
        title="退款问答流向"
        data={SAMPLE_DATA}
        onUnitChange={onUnitChange}
        onSelectedNodeIdChange={onSelectedNodeIdChange}
      />,
    );

    expect(screen.getByText("100K tokens")).toBeTruthy();
    await user.click(screen.getByRole("radio", { name: "$" }));
    expect(onUnitChange).toHaveBeenCalledWith("cost");
    expect(screen.getByText("$0.60")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /Sonnet/ }));
    expect(onSelectedNodeIdChange).toHaveBeenCalledWith("m1");
    expect(screen.getByText("Sonnet 详情")).toBeTruthy();
  });

  it("支持受控 unit 与 selectedNodeId、adapter 转换与 formatValue 覆盖", async () => {
    const user = userEvent.setup();
    interface RawFlowPayload {
      inputs: { key: string; name: string }[];
      routers: { key: string; name: string }[];
      results: { key: string; name: string }[];
      edges: { src: string; dst: string; tok: number; usd: number }[];
    }
    const payload: RawFlowPayload = {
      inputs: [{ key: "u", name: "User prompt" }],
      routers: [{ key: "r", name: "Router Pro" }],
      results: [{ key: "d", name: "Delivered" }],
      edges: [
        { src: "u", dst: "r", tok: 12_000, usd: 0.24 },
        { src: "r", dst: "d", tok: 12_000, usd: 0.24 },
      ],
    };

    function Controlled() {
      const [unit, setUnit] = useState<TokenFlowUnit>("cost");
      const [selectedNodeId, setSelectedNodeId] = useState<string | null>("r");
      return (
        <TokenFlow
          title="Flow telemetry"
          unit={unit}
          onUnitChange={setUnit}
          selectedNodeId={selectedNodeId}
          onSelectedNodeIdChange={setSelectedNodeId}
          data={payload}
          adapter={(src) => ({
            sources: src.inputs.map((i) => ({ id: i.key, label: i.name, kind: "user" })),
            models: src.routers.map((r) => ({ id: r.key, label: r.name })),
            outcomes: src.results.map((o) => ({ id: o.key, label: o.name, tone: "delivered" })),
            links: src.edges.map((e) => ({ from: e.src, to: e.dst, tokens: e.tok, cost: e.usd })),
          })}
          formatValue={(v, u) => (u === "cost" ? `¥${v.toFixed(2)}` : `${v}`)}
          labels={{ nodeDetailTitle: (name) => `${name} detail`, closeDetail: "Close node" }}
        />
      );
    }

    render(<Controlled />);
    expect(screen.getByText("Router Pro detail")).toBeTruthy();
    expect(screen.getByText("¥0.24")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Close node" }));
    expect(screen.queryByText("Router Pro detail")).toBeNull();
  });
});

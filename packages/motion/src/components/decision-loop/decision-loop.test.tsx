/** DecisionLoop 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DecisionLoop, type DecisionLoopData } from "../../index.js";

afterEach(cleanup);

const DATA: DecisionLoopData = {
  events: [
    { id: "1", title: "Billing", decision: { choice: "refund", scores: { refund: 0.85 } } },
    { id: "2", title: "Duplicate", decision: { choice: "refund", scores: { refund: 0.97 } } },
  ],
  actions: [{ id: "refund", label: "Refund" }],
};

describe("DecisionLoop", () => {
  it("阈值包含等号，未通过后跳过后续规则并重新路由", async () => {
    const user = userEvent.setup();
    const routes: string[] = [];
    const seen: string[] = [];
    render(
      <DecisionLoop
        autoPlay={false}
        data={DATA}
        rules={[
          { id: "first", code: "first", test: (e) => e.id === "1" },
          {
            id: "last",
            code: "last",
            test: (e) => {
              seen.push(e.id);
              return true;
            },
          },
        ]}
        onRoute={(e, id) => routes.push(e.id + id)}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("→ Refund");
    await user.click(screen.getByRole("button", { name: "Raise" }));
    expect(screen.getByRole("status").textContent).toContain("→ Human review");
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("status").textContent).toContain("Duplicate");
    expect(seen).not.toContain("2");
    expect(routes).toEqual(["1refund", "1review", "2review"]);
  });

  it("阈值边界保留焦点，模型信息可关闭", async () => {
    const user = userEvent.setup();
    render(
      <DecisionLoop
        data={{
          ...DATA,
          model: { name: "Router", id: "rt", details: [{ label: "Region", value: "EU" }] },
        }}
        autoPlay={false}
        defaultThreshold={0.95}
      />,
    );
    const raise = screen.getByRole("button", { name: "Raise" });
    await user.click(raise);
    expect(document.activeElement).toBe(raise);
    await user.click(screen.getByRole("button", { name: /Router/ }));
    expect(screen.getByText("Region")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByText("Region")).toBeNull();
  });

  it("受控阈值与当前事件：交互只回调，由外部决定是否采纳", async () => {
    const user = userEvent.setup();
    const thresholds: number[] = [];
    const indexes: number[] = [];
    render(
      <DecisionLoop
        data={DATA}
        autoPlay={false}
        threshold={0.85}
        onThresholdChange={(value) => thresholds.push(value)}
        activeIndex={1}
        onActiveIndexChange={(index) => indexes.push(index)}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("Duplicate");
    await user.click(screen.getByRole("button", { name: "Raise" }));
    expect(thresholds).toEqual([0.9]);
    expect(screen.getByText("0.85")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(indexes).toEqual([0]);
    expect(screen.getByRole("status").textContent).toContain("Duplicate");
  });

  it("通过 adapter 转换自有数据，文案与计数格式可覆盖", () => {
    interface Inbox {
      tickets: { key: string; subject: string; intent: string; p: number }[];
    }
    render(
      <DecisionLoop
        autoPlay={false}
        data={{ tickets: [{ key: "t1", subject: "重复扣费", intent: "refund", p: 0.9 }] }}
        adapter={(source: Inbox): DecisionLoopData => ({
          events: source.tickets.map((t) => ({
            id: t.key,
            title: t.subject,
            decision: { choice: t.intent, scores: { [t.intent]: t.p } },
          })),
          actions: [{ id: "refund", label: "退款", count: 3 }],
        })}
        review={{ count: 2 }}
        formatValue={(value) => `${value} 次`}
        labels={{
          review: "人工复核",
          rules: "规则",
          routing: (e, c, _s, t) => `${e}：${c} → ${t}`,
        }}
      />,
    );
    expect(screen.getByRole("status").textContent).toBe("重复扣费：退款 → 退款");
    expect(screen.getByText("规则")).toBeTruthy();
    expect(screen.getByText("人工复核")).toBeTruthy();
    expect(screen.getByText("3 次")).toBeTruthy();
  });

  it("无事件时展示空态，加载与错误态可重试", async () => {
    const user = userEvent.setup();
    let retried = 0;
    const view = render(<DecisionLoop data={{ events: [], actions: [] }} />);
    expect(screen.getByText("Waiting for events")).toBeTruthy();
    view.rerender(<DecisionLoop status="loading" />);
    expect(view.container.querySelector('[aria-busy="true"]')).not.toBeNull();
    view.rerender(<DecisionLoop status="error" error="队列不可用" onRetry={() => retried++} />);
    expect(screen.getByRole("alert").textContent).toContain("队列不可用");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(retried).toBe(1);
  });
});

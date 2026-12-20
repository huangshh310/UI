/* oxlint-disable unicorn/no-thenable -- DMN 规则的公开字段名固定为 then */
/**
 * DecisionTable 的键盘与明细卡片行为测试（含受控 openRule）。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DecisionTable,
  type DecisionInput,
  type DecisionOutput,
  type DecisionRequest,
  type DecisionRule,
  type DecisionTableData,
} from "../../index.js";

afterEach(cleanup);

const inputs: DecisionInput[] = [
  { id: "amount", label: "Amount", type: "number", format: (value) => `$${value}` },
  { id: "tier", label: "Tier", type: "string" },
  { id: "domestic", label: "Domestic", type: "boolean" },
  { id: "days", label: "Days", type: "number", format: (value) => `${value} days` },
];
const outputs: DecisionOutput[] = [
  { id: "decision", label: "Decision" },
  { id: "next", label: "Next step" },
];
const request: DecisionRequest = {
  id: "req-keyboard",
  name: "Ada Lovelace",
  values: { amount: 500, tier: "Platinum", domestic: true, days: 30 },
};

describe("DecisionTable 交互", () => {
  it("透传原生属性与 ref，且不把组件私有属性渲染到 DOM", async () => {
    let node: HTMLElement | null = null;
    const rules: DecisionRule[] = [
      { id: "ok", when: {}, then: { decision: "Approve", next: "Refund" } },
    ];
    render(
      <DecisionTable
        ref={(element) => {
          node = element;
        }}
        id="refund-table"
        aria-label="Custom decision label"
        name="Refund approval"
        data={{ inputs, outputs, rules, request }}
        pace={0}
      />,
    );
    await screen.findByRole("row", { name: "Rule 1, matched" });
    const root = screen.getByLabelText("Custom decision label");
    expect(root.id).toBe("refund-table");
    expect(node).toBe(root);
    expect(root.hasAttribute("data")).toBe(false);
    expect(root.hasAttribute("pace")).toBe(false);
    expect(root.hasAttribute("name")).toBe(false);
  });

  it("键盘在规则间移动、打开明细卡片并可用 Esc 关闭", async () => {
    const user = userEvent.setup();
    const rules: DecisionRule[] = [
      {
        id: "large",
        when: { amount: "> 1000" },
        then: { decision: "Review", next: "Reply" },
        note: "Large refunds need a manager",
      },
      {
        id: "loyal",
        when: { tier: '"Gold", "Platinum"', days: "<= 30" },
        then: { decision: { text: "Approve", tone: "ok" }, next: "Refund" },
      },
      {
        id: "otherwise",
        when: {},
        then: { decision: "Reject", next: "Reply" },
      },
    ];
    render(
      <DecisionTable name="Refund approval" data={{ inputs, outputs, rules, request }} pace={0} />,
    );
    await screen.findByRole("row", { name: "Rule 2, matched" });
    const rows = [1, 2, 3].map((number) =>
      screen.getByRole("row", { name: new RegExp(`^Rule ${number}`) }),
    );
    await user.tab();
    expect(document.activeElement).toBe(rows[0]);
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(rows[1]);
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(rows[2]);
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(rows[0]);

    await user.keyboard("{Enter}");
    const card = await screen.findByRole("tooltip");
    expect(within(card).getByText("Rule 1")).toBeTruthy();
    expect(within(card).getByText("Doesn't match")).toBeTruthy();
    expect(within(card).getByText("Large refunds need a manager")).toBeTruthy();
    expect(rows[0]!.getAttribute("aria-describedby")).toBe(card.id);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(document.activeElement).toBe(rows[0]);

    await user.keyboard("{ArrowDown}");
    await user.keyboard(" ");
    const second = await screen.findByRole("tooltip");
    expect(second.textContent).toContain("Matches");
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("tooltip").textContent).toContain("Rule 3");
    expect(document.activeElement).toBe(rows[2]);
  });

  it("支持受控 openRule 与明细卡片点击外部关闭", async () => {
    const user = userEvent.setup();
    const onOpenRuleChange = vi.fn<(index: number | null) => void>();
    const rules: DecisionRule[] = [
      {
        id: "missing",
        when: { amount: "> 100", tier: '"Gold"', domestic: "false", days: "> 14" },
        then: { decision: "Reject", next: "Reply" },
        note: "Check age and tier",
      },
    ];
    const detailRequest: DecisionRequest = {
      id: "req-detail",
      name: "Mary Jackson",
      values: { amount: 240, tier: "Gold", domestic: true },
    };
    const view = render(
      <DecisionTable
        name="Detailed review"
        data={{ inputs, outputs, rules, request: detailRequest }}
        openRule={0}
        onOpenRuleChange={onOpenRuleChange}
        pace={0}
      />,
    );
    expect(await screen.findByRole("tooltip")).toBeTruthy();
    await user.click(document.body);
    expect(onOpenRuleChange).toHaveBeenCalledWith(null);

    view.rerender(
      <DecisionTable
        name="Detailed review"
        data={{ inputs, outputs, rules, request: detailRequest }}
        openRule={null}
        onOpenRuleChange={onOpenRuleChange}
        pace={0}
      />,
    );
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("支持空态、加载态、错误态、重试回调、adapter 转换与 labels/formatValue 覆盖", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const view = render(<DecisionTable name="Risk gate" />);
    expect(screen.getByText("Risk gate")).toBeTruthy();
    expect(screen.getByText("暂无数据")).toBeTruthy();

    view.rerender(<DecisionTable name="Risk gate" status="loading" />);
    expect(screen.getByText("加载中")).toBeTruthy();

    view.rerender(
      <DecisionTable name="Risk gate" status="error" error="规则引擎不可用" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("规则引擎不可用")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    interface RawPolicy {
      cols: { key: string; name: string }[];
      entries: { key: string; cond: Record<string, string>; verdict: string }[];
      sample: { uid: string; owner: string; payload: Record<string, number> };
    }
    const raw: RawPolicy = {
      cols: [{ key: "risk", name: "风险分" }],
      entries: [{ key: "r1", cond: { risk: ">= 70" }, verdict: "拦截" }],
      sample: { uid: "s1", owner: "林川", payload: { risk: 85 } },
    };
    view.rerender(
      <DecisionTable
        name="风控决策"
        data={raw}
        pace={0}
        adapter={(src): DecisionTableData => ({
          inputs: src.cols.map((c) => ({ id: c.key, label: c.name, type: "number" })),
          outputs: [{ id: "result", label: "结论" }],
          rules: src.entries.map((e) => ({ id: e.key, when: e.cond, then: { result: e.verdict } })),
          request: { id: src.sample.uid, name: src.sample.owner, values: src.sample.payload },
        })}
        formatValue={(val) => `${String(val)} 分`}
        labels={{
          noteColumn: "备注",
          ruleCount: (c) => `${c} 条规则`,
          ruleMatched: (n) => `规则 ${n} 已命中`,
        }}
      />,
    );
    expect(await screen.findByRole("row", { name: "规则 1 已命中" })).toBeTruthy();
    expect(screen.getByText("85 分")).toBeTruthy();
    expect(screen.getByText("1 条规则")).toBeTruthy();
    expect(screen.getByText("备注")).toBeTruthy();
  });
});

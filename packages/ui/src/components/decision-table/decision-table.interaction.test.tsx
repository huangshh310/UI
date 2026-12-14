/* oxlint-disable unicorn/no-thenable -- DMN 规则的公开字段名固定为 then */
/**
 * DecisionTable 的键盘与明细卡片行为测试。仅从包公开入口导入。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import {
  DecisionTable,
  type DecisionInput,
  type DecisionOutput,
  type DecisionRequest,
  type DecisionRule,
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
        inputs={inputs}
        outputs={outputs}
        rules={rules}
        request={request}
        pace={0}
      />,
    );
    await screen.findByRole("row", { name: "Rule 1, matched" });
    const root = screen.getByLabelText("Custom decision label");
    expect(root.id).toBe("refund-table");
    expect(node).toBe(root);
    expect(root.hasAttribute("inputs")).toBe(false);
    expect(root.hasAttribute("rules")).toBe(false);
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
      <DecisionTable
        name="Refund approval"
        inputs={inputs}
        outputs={outputs}
        rules={rules}
        request={request}
        pace={0}
      />,
    );
    await screen.findByRole("row", { name: "Rule 2, matched" });
    const rows = [1, 2, 3].map((number) =>
      screen.getByRole("row", { name: new RegExp(`^Rule ${number}`) }),
    );
    await user.tab();
    expect(document.activeElement).toBe(rows[0]);
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(rows[1]);
    expect(rows[1]!.getAttribute("tabindex")).toBe("0");
    expect(rows[0]!.getAttribute("tabindex")).toBe("-1");
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(rows[2]);
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(rows[0]);

    await user.keyboard("{Enter}");
    const card = await screen.findByRole("tooltip");
    expect(within(card).getByText("Rule 1")).toBeTruthy();
    expect(within(card).getByText("Doesn't match")).toBeTruthy();
    expect(within(card).getByText("Large refunds need a manager")).toBeTruthy();
    expect(within(card).getByText("Amount")).toBeTruthy();
    expect(within(card).getByText("$500")).toBeTruthy();
    expect(within(card).getByText("> 1000")).toBeTruthy();
    expect(rows[0]!.getAttribute("aria-describedby")).toBe(card.id);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(document.activeElement).toBe(rows[0]);

    await user.keyboard("{ArrowDown}");
    await user.keyboard(" ");
    const second = await screen.findByRole("tooltip");
    expect(second.textContent).toContain("Matches");
    expect(second.textContent).toContain("Platinum");
    expect(second.textContent).toContain("≤ 30");
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("tooltip").textContent).toContain("Rule 3");
    expect(document.activeElement).toBe(rows[2]);
  });

  it("明细卡片展示每项条件的请求值与真/假/未知结果，点击外部关闭", async () => {
    const user = userEvent.setup();
    const rules: DecisionRule[] = [
      {
        id: "missing",
        when: {
          amount: "> 100",
          tier: '"Gold"',
          domestic: "false",
          days: "> 14",
        },
        then: { decision: "Reject", next: "Reply" },
        note: "Check age and tier",
      },
    ];
    const detailRequest: DecisionRequest = {
      id: "req-detail",
      name: "Mary Jackson",
      values: { amount: 240, tier: "Gold", domestic: true },
    };
    render(
      <DecisionTable
        name="Detailed review"
        inputs={inputs}
        outputs={outputs}
        rules={rules}
        request={detailRequest}
        pace={0}
      />,
    );
    const row = await screen.findByRole("row", { name: "Rule 1, did not match" });
    expect(within(row).getAllByLabelText("true")).toHaveLength(2);
    expect(within(row).getByLabelText("false")).toBeTruthy();
    expect(within(row).queryByLabelText("unknown")).toBeNull();
    await user.click(row);
    const card = await screen.findByRole("tooltip");
    expect(within(card).getByText("Check age and tier")).toBeTruthy();
    expect(within(card).getByText("$240")).toBeTruthy();
    expect(within(card).getAllByLabelText("true")).toHaveLength(2);
    expect(within(card).getByLabelText("false")).toBeTruthy();
    expect(within(card).getByLabelText("unknown")).toBeTruthy();
    expect(within(card).getByText("Days")).toBeTruthy();
    expect(within(card).getByText("> 14")).toBeTruthy();
    await user.click(row);
    expect(screen.queryByRole("tooltip")).toBeNull();

    await user.click(row);
    expect(await screen.findByRole("tooltip")).toBeTruthy();
    await user.click(document.body);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

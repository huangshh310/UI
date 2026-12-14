/* oxlint-disable unicorn/no-thenable -- DMN 规则的公开字段名固定为 then */
/**
 * DecisionTable 的行为规约：DMN 条件求值、命中策略、逐行检查、回调、历史与空数据。
 * 所有测试仅从包公开入口导入，不模拟模块。
 */
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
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
const rule = (
  id: string,
  when: DecisionRule["when"],
  decision: string,
  note?: string,
): DecisionRule => ({
  id,
  when,
  then: { decision, next: "Reply" },
  ...(note ? { note } : {}),
});

const ada: DecisionRequest = {
  id: "req-ada",
  name: "Ada Lovelace",
  source: "Gmail",
  detail: "Order #1001",
  values: { amount: 500, tier: "Platinum", domestic: true, days: 30 },
};

describe("DecisionTable", () => {
  it("按 DMN 语法求值区间、比较、逗号列表、字符串、布尔与通配条件", async () => {
    const decided: string[][] = [];
    const rules: DecisionRule[] = [
      rule(
        "preferred",
        {
          amount: "[50..500]",
          tier: '"Gold", "Platinum"',
          domestic: "true",
          days: "<= 30",
        },
        "Approve",
      ),
    ];
    render(
      <DecisionTable
        name="Refund approval"
        inputs={inputs}
        outputs={outputs}
        rules={rules}
        hitPolicy="F"
        request={ada}
        pace={0}
        onDecide={(ids) => decided.push(ids)}
      />,
    );
    const matched = await screen.findByRole("row", { name: "Rule 1, matched" });
    expect(within(matched).getByText("[50..500]")).toBeTruthy();
    expect(within(matched).getByText("Gold")).toBeTruthy();
    expect(within(matched).getByText("Platinum")).toBeTruthy();
    expect(within(matched).getAllByLabelText("true")).toHaveLength(4);
    expect(screen.getByText("$500")).toBeTruthy();
    expect(screen.getByText("30 days")).toBeTruthy();
    expect(screen.getByRole("columnheader", { name: "Hit policy First" })).toBeTruthy();
    await waitFor(() => expect(decided).toEqual([["preferred"]]));
  });

  it("缺失请求值得到 unknown，通配条件对缺失值仍然成立", async () => {
    const rules: DecisionRule[] = [
      rule("too-old", { days: "> 14" }, "Reject"),
      rule("fallback", {}, "Review"),
    ];
    const request: DecisionRequest = {
      id: "req-missing-days",
      name: "Grace Hopper",
      values: { amount: 90, tier: "Basic", domestic: false },
    };
    render(
      <DecisionTable
        name="Late refunds"
        inputs={inputs}
        outputs={outputs}
        rules={rules}
        request={request}
        pace={0}
      />,
    );
    const missed = await screen.findByRole("row", { name: "Rule 1, did not match" });
    expect(within(missed).getByLabelText("unknown")).toBeTruthy();
    expect(within(missed).getAllByLabelText("true")).toHaveLength(3);
    expect(screen.getByRole("row", { name: "Rule 2, matched" })).toBeTruthy();
  });

  it("支持数值区间开闭边界、否定条件、布尔假值与多比较项", async () => {
    const rules: DecisionRule[] = [
      rule("range", { amount: "(100..500]" }, "In range"),
      rule("negated", { tier: 'not("Basic")', domestic: "false" }, "Known tier"),
      rule("alternatives", { days: "< 5, > 60" }, "Outside window"),
      rule("wildcard", { tier: "-", days: "61" }, "Exact days"),
    ];
    const request: DecisionRequest = {
      id: "req-boundaries",
      name: "Joan Clarke",
      values: { amount: 100, tier: "Silver", domestic: false, days: 61 },
    };
    render(
      <DecisionTable
        name="Boundary checks"
        inputs={inputs}
        outputs={outputs}
        rules={rules}
        hitPolicy="U"
        request={request}
        pace={0}
      />,
    );
    expect(await screen.findByRole("row", { name: "Rule 1, did not match" })).toBeTruthy();
    expect(screen.getByRole("row", { name: "Rule 2, matched" })).toBeTruthy();
    expect(screen.getByRole("row", { name: "Rule 3, matched" })).toBeTruthy();
    expect(screen.getByRole("row", { name: "Rule 4, matched" })).toBeTruthy();
  });

  it("F 命中首条后跳过其余，U/P/A/C 检查全部规则并回传每次命中", async () => {
    const narrowInputs: DecisionInput[] = [{ id: "score", label: "Score", type: "number" }];
    const narrowOutputs: DecisionOutput[] = [{ id: "decision", label: "Decision" }];
    const rules: DecisionRule[] = [
      { id: "high", when: { score: ">= 80" }, then: { decision: { text: "High", tone: "ok" } } },
      { id: "mid", when: { score: "> 50" }, then: { decision: { text: "Medium", tone: "warn" } } },
      { id: "low", when: { score: ">= 10" }, then: { decision: "Low" } },
    ];
    const request: DecisionRequest = {
      id: "req-score",
      name: "Alan Turing",
      values: { score: 90 },
    };
    const expectations = {
      F: { label: "First", ids: ["high"], states: ["hit", "skip", "skip"] },
      U: { label: "Unique", ids: ["high", "mid", "low"], states: ["hit", "hit", "hit"] },
      P: { label: "Priority", ids: ["high", "mid", "low"], states: ["hit", "hit", "hit"] },
      A: { label: "Any", ids: ["high", "mid", "low"], states: ["hit", "hit", "hit"] },
      C: { label: "Collect", ids: ["high", "mid", "low"], states: ["hit", "hit", "hit"] },
    } as const;
    for (const hitPolicy of ["F", "U", "P", "A", "C"] as const) {
      const expected = expectations[hitPolicy];
      const decided: string[][] = [];
      const view = render(
        <DecisionTable
          name="Scoring"
          inputs={narrowInputs}
          outputs={narrowOutputs}
          rules={rules}
          hitPolicy={hitPolicy}
          request={request}
          pace={0}
          onDecide={(ids) => decided.push(ids)}
        />,
      );
      expect(
        screen.getByRole("columnheader", { name: `Hit policy ${expected.label}` }),
      ).toBeTruthy();
      await waitFor(() => expect(decided).toEqual([expected.ids]));
      [1, 2, 3].forEach((number, index) => {
        const name =
          expected.states[index] === "hit" ? `Rule ${number}, matched` : `Rule ${number}`;
        const row = screen.getByRole("row", { name });
        expect(row.getAttribute("data-state")).toBe(expected.states[index]);
      });
      view.unmount();
    }
  });

  it("逐行检查并播报进度，无规则命中回传空数组，同一请求 id 不重复检查", async () => {
    const narrowInputs: DecisionInput[] = [
      { id: "score", label: "Score", type: "number" },
      { id: "vip", label: "VIP", type: "boolean" },
    ];
    const narrowOutputs: DecisionOutput[] = [{ id: "decision", label: "Decision" }];
    const rules: DecisionRule[] = [
      { id: "vip", when: { score: "> 80", vip: "true" }, then: { decision: "Priority" } },
      { id: "pass", when: { score: ">= 50" }, then: { decision: "Pass" } },
    ];
    const decided: string[][] = [];
    const first: DecisionRequest = {
      id: "req-1",
      name: "Katherine Johnson",
      values: { score: 60, vip: false },
    };
    const props = {
      name: "Eligibility",
      inputs: narrowInputs,
      outputs: narrowOutputs,
      rules,
      hitPolicy: "F" as const,
      pace: 50,
      onDecide: (ids: string[]) => decided.push(ids),
    };
    const view = render(<DecisionTable {...props} request={first} />);
    const status = screen.getByRole("status");
    expect(status.textContent).toContain("Checking rule 1 of 2");
    expect(screen.getByRole("row", { name: "Rule 1" }).getAttribute("data-state")).toBe("now");
    const liveValues = view.container.querySelectorAll("[data-live]");
    expect(liveValues).toHaveLength(1);
    expect(liveValues[0]!.textContent).toContain("Score");
    await waitFor(() => expect(status.textContent).toContain("Rule 2 matched"));
    expect(view.container.querySelectorAll("[data-live]")).toHaveLength(0);
    expect(decided).toEqual([["pass"]]);
    expect(screen.getByRole("row", { name: "Rule 1, did not match" })).toBeTruthy();
    expect(screen.getByRole("row", { name: "Rule 2, matched" })).toBeTruthy();

    view.rerender(
      <DecisionTable {...props} request={{ ...first, values: { score: 10, vip: true } }} />,
    );
    expect(status.textContent).not.toContain("Checking");
    expect(screen.getByRole("row", { name: "Rule 2, matched" })).toBeTruthy();
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 80);
    });
    expect(decided).toEqual([["pass"]]);

    const second: DecisionRequest = { ...first, id: "req-2", values: { score: 10, vip: true } };
    view.rerender(<DecisionTable {...props} request={second} />);
    await waitFor(() => expect(status.textContent).toContain("No rule matched"));
    expect(screen.getByRole("row", { name: "Rule 1, did not match" })).toBeTruthy();
    expect(screen.getByRole("row", { name: "Rule 2, did not match" })).toBeTruthy();
    expect(decided).toEqual([["pass"], []]);
  });

  it("历史人脸调用 onPick，受控请求更新后重新检查并标记当前请求", async () => {
    const user = userEvent.setup();
    const picked: string[] = [];
    const decided: string[][] = [];
    const rules: DecisionRule[] = [rule("yes", { tier: '"Platinum"' }, "Approve")];
    const grace: DecisionRequest = {
      id: "req-grace",
      name: "Grace Hopper",
      photo: "/avatars/grace.jpg",
      values: { amount: 200, tier: "Gold", domestic: true, days: 10 },
    };
    const props = {
      name: "Controlled history",
      inputs,
      outputs,
      rules,
      pace: 0,
      history: [ada, grace],
      onPick: (id: string) => picked.push(id),
      onDecide: (ids: string[]) => decided.push(ids),
    };
    const view = render(<DecisionTable {...props} request={ada} />);
    await waitFor(() => expect(decided).toEqual([["yes"]]));
    await user.click(screen.getByRole("button", { name: "Check Grace Hopper again" }));
    expect(picked).toEqual(["req-grace"]);
    expect(screen.getByText("Ada Lovelace")).toBeTruthy();
    expect(screen.getByRole("row", { name: "Rule 1, matched" })).toBeTruthy();

    view.rerender(<DecisionTable {...props} request={grace} />);
    await waitFor(() => expect(decided).toHaveLength(2));
    expect(decided[1]).toEqual([]);
    expect(screen.getByRole("row", { name: "Rule 1, did not match" })).toBeTruthy();
  });

  it("无历史请求时不显示 Recent，空规则表显示空态并完成一次空决策", async () => {
    const decided: string[][] = [];
    const request: DecisionRequest = { id: "req-empty", name: "Empty table", values: {} };
    const view = render(
      <DecisionTable
        name="Empty table"
        inputs={inputs}
        outputs={outputs}
        rules={[]}
        request={request}
        pace={0}
        onDecide={(ids) => decided.push(ids)}
      />,
    );
    await waitFor(() => expect(decided).toEqual([[]]));
    expect(screen.getAllByText("No rules").length).toBeGreaterThan(0);
    expect(screen.getByText("Add a rule to decide this request.")).toBeTruthy();
    expect(screen.queryByText("Recent")).toBeNull();
    view.rerender(
      <DecisionTable
        name="Minimal table"
        inputs={[]}
        outputs={outputs}
        rules={[rule("catch-all", {}, "Review")]}
        request={request}
        pace={0}
      />,
    );
    const matched = await screen.findByRole("row", { name: "Rule 1, matched" });
    expect(within(matched).getByText("Review")).toBeTruthy();
  });
});

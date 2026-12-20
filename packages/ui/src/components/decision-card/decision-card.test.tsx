import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DecisionCard, type DecisionAnswer, type DecisionCardItem } from "../../index.js";

afterEach(cleanup);
const noop = () => {};
const decisions: DecisionCardItem[] = [
  {
    id: "queue",
    question: "Pick a queue",
    options: [
      { id: "a", title: "A" },
      { id: "b", title: "B", recommended: true },
    ],
  },
  {
    id: "design",
    question: "Pick a layout",
    kind: "pick",
    options: [
      { id: "rows", title: "List" },
      { id: "tiles", title: "Tiles", preview: <span>Preview</span> },
    ],
  },
  {
    id: "send",
    question: "Send it?",
    kind: "approval",
    facts: [{ label: "To", value: "Support" }],
  },
];

describe("DecisionCard", () => {
  it("按数字选择后聚焦下一项，文本框保留数字，审批结束后移除卡片", async () => {
    const user = userEvent.setup();
    const answers: [string, DecisionAnswer][] = [];
    render(<DecisionCard data={decisions} onDecide={(id, a) => answers.push([id, a])} />);
    screen.getByRole("option", { name: /B/ }).focus();
    await user.keyboard("1");
    expect(document.activeElement?.textContent).toContain("List");
    await user.keyboard("{ArrowRight}{ArrowDown}2 columns{Enter}");
    expect(screen.getByText("Support")).toBeTruthy();
    await user.keyboard("{End}{Enter}");
    expect(answers).toEqual([
      ["queue", { option: "a" }],
      ["design", { text: "2 columns" }],
      ["send", "decline"],
    ]);
    expect(screen.queryByRole("listbox")).toBeNull();
  });
  it("稍后处理和外部唤起都保持焦点，翻页保留各自草稿", async () => {
    const user = userEvent.setup();
    const later: string[] = [];
    const { rerender } = render(
      <DecisionCard data={decisions} reveal={0} onDecide={noop} onLater={(id) => later.push(id)} />,
    );
    await user.click(screen.getByRole("textbox"));
    await user.keyboard("new queue{Escape}");
    expect(later).toEqual(["queue"]);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Show" }));
    rerender(<DecisionCard data={decisions} reveal={1} onDecide={noop} />);
    expect(document.activeElement?.textContent).toContain("B");
    const next = screen.getByRole("button", { name: "Next decision" });
    await user.click(next);
    expect(document.activeElement).toBe(next);
    await user.click(screen.getByRole("button", { name: "Previous decision" }));
    expect(screen.getByDisplayValue("new queue")).toBeTruthy();
  });
  it("外部移除正在处理的问题时焦点转到剩下的选项", () => {
    const { rerender } = render(<DecisionCard data={decisions} onDecide={noop} />);
    screen.getByRole("option", { name: /B/ }).focus();
    rerender(<DecisionCard data={decisions.slice(1)} onDecide={noop} />);
    expect(document.activeElement).toBe(screen.getByRole("option", { name: "List" }));
  });
  it("通过 adapter 转换接口数据；未提供 onDecide 时只读展示问题而不渲染作答入口", () => {
    interface Ticket {
      key: string;
      prompt: string;
    }
    render(
      <DecisionCard
        data={[{ key: "t1", prompt: "Ship tonight?" }]}
        adapter={(rows: Ticket[]) => rows.map((row) => ({ id: row.key, question: row.prompt }))}
      />,
    );
    expect(screen.getByText("Ship tonight?")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("listbox")).toBeNull();
  });
  it("空、加载与错误态使用数据状态契约，文案可经 labels 覆盖并可重试", async () => {
    const user = userEvent.setup();
    let retried = 0;
    const { rerender } = render(<DecisionCard data={[]} labels={{ empty: "All clear" }} />);
    expect(screen.getByText("All clear")).toBeTruthy();
    rerender(<DecisionCard status="loading" />);
    const card = document.querySelector('[data-slot="decision-card"]');
    expect(card?.getAttribute("aria-busy")).toBe("true");
    rerender(<DecisionCard status="error" error="Agent offline" onRetry={() => (retried += 1)} />);
    expect(screen.getByRole("alert").textContent).toContain("Agent offline");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(retried).toBe(1);
  });
  it("当前问题、折叠与已作答集合支持受控", async () => {
    const user = userEvent.setup();
    const pages: string[] = [];
    const folds: boolean[] = [];
    const answeredSets: (readonly string[])[] = [];
    render(
      <DecisionCard
        data={decisions}
        activeId="design"
        onActiveIdChange={(id) => pages.push(id)}
        folded={false}
        onFoldedChange={(next) => folds.push(next)}
        answered={[]}
        onAnsweredChange={(ids) => answeredSets.push(ids)}
        onDecide={noop}
        labels={{ of: (i, n) => `${i}/${n}` }}
      />,
    );
    expect(screen.getByText("Pick a layout")).toBeTruthy();
    expect(screen.getByText("2/3")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Next decision" }));
    expect(pages).toEqual(["send"]);
    expect(screen.getByText("Pick a layout")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Later" }));
    expect(folds).toEqual([true]);
    expect(screen.queryByRole("button", { name: "Show" })).toBeNull();
    await user.click(screen.getByRole("option", { name: "List" }));
    expect(answeredSets).toEqual([["design"]]);
    expect(screen.getByText("Pick a layout")).toBeTruthy();
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DecisionCard, type Decision, type DecisionAnswer } from "../../index.js";

afterEach(cleanup);
const decisions: Decision[] = [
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
    render(<DecisionCard decisions={decisions} onDecide={(id, a) => answers.push([id, a])} />);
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
      <DecisionCard decisions={decisions} reveal={0} onLater={(id) => later.push(id)} />,
    );
    await user.click(screen.getByRole("textbox"));
    await user.keyboard("new queue{Escape}");
    expect(later).toEqual(["queue"]);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Show" }));
    rerender(<DecisionCard decisions={decisions} reveal={1} />);
    expect(document.activeElement?.textContent).toContain("B");
    const next = screen.getByRole("button", { name: "Next decision" });
    await user.click(next);
    expect(document.activeElement).toBe(next);
    await user.click(screen.getByRole("button", { name: "Previous decision" }));
    expect(screen.getByDisplayValue("new queue")).toBeTruthy();
  });
  it("外部移除正在处理的问题时焦点转到剩下的选项", () => {
    const { rerender } = render(<DecisionCard decisions={decisions} />);
    screen.getByRole("option", { name: /B/ }).focus();
    rerender(<DecisionCard decisions={decisions.slice(1)} />);
    expect(document.activeElement).toBe(screen.getByRole("option", { name: "List" }));
  });
});

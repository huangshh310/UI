import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TokenBudget, type BudgetModel, type BudgetRun } from "../../index.js";

const MODELS: BudgetModel[] = [
  { id: "opus", name: "Opus 5.5" },
  { id: "gpt5", name: "GPT-5" },
];

const RUNS: BudgetRun[] = [
  { id: "r1", tokens: 120_000, model: "gpt5", label: "运行 #101" },
  { id: "r2", tokens: 290_000, model: "opus", label: "运行 #102" },
];

afterEach(cleanup);

describe("TokenBudget", () => {
  it("统计平均消耗、超限次数，并支持选中柱条查看详情与动作回调", () => {
    const onAction = vi.fn<() => void>();
    render(
      <TokenBudget
        title="研究代理 Token"
        runs={RUNS}
        limit={250_000}
        models={MODELS}
        onAction={onAction}
      />,
    );

    expect(screen.getByText("205k")).toBeDefined();
    expect(screen.getByText("1 次超限")).toBeDefined();

    const overBar = screen.getByRole("button", { name: /运行 #102.*超出预算上限/ });
    fireEvent.click(overBar);
    expect(screen.getByText(/超出 40k/)).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "查看" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});

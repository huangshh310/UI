import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CostWaterfall, type CostStep } from "../../index.js";

const steps: CostStep[] = [
  {
    id: "team",
    name: "Team",
    kind: "agent",
    status: "done",
    cost: 1,
    children: [
      {
        id: "agent",
        name: "Research",
        kind: "agent",
        status: "done",
        children: [
          {
            id: "llm",
            name: "Compare",
            kind: "llm",
            status: "done",
            cost: 4,
            tokensIn: 4200,
            tokensOut: 300,
            input: "Compare plans",
            output: "Annual",
          },
        ],
      },
    ],
  },
  { id: "refund", name: "Credit", kind: "tool", status: "done", cost: -2 },
];
afterEach(cleanup);
describe("CostWaterfall", () => {
  it("计入自身和下级费用，退款回退，定位最贵调用并展开两层祖先", async () => {
    const user = userEvent.setup();
    render(
      <CostWaterfall
        steps={steps}
        defaultCollapsed={["team", "agent"]}
        formatCost={(x) => `€${x}`}
      />,
    );
    expect(screen.getByText("€3")).toBeTruthy();
    expect(screen.getByRole("treeitem", { name: /Team.*€5.*4.5k/ })).toBeTruthy();
    expect(screen.queryByRole("treeitem", { name: /Compare/ })).toBeNull();
    await user.click(screen.getByRole("button", { name: /Compare/ }));
    const row = screen.getByRole("treeitem", { name: /Compare/ });
    expect(document.activeElement).toBe(row);
    expect(row.getAttribute("aria-level")).toBe("3");
    expect(screen.getByText("Compare plans")).toBeTruthy();
    await user.keyboard("{Escape}{ArrowLeft}{ArrowLeft}");
    expect(screen.queryByText("Compare plans")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: /Research/ }));
    expect(document.activeElement?.getAttribute("aria-expanded")).toBe("false");
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: /Credit/ }));
  });
  it("受控切换需等待上层回传，切换后保留详情和总费用", async () => {
    const user = userEvent.setup(),
      onModeChange = vi.fn<(mode: "cost" | "tokens") => void>();
    const { rerender } = render(
      <CostWaterfall steps={steps} mode="cost" onModeChange={onModeChange} />,
    );
    const tokens = screen.getByRole("button", { name: "Tokens" });
    await user.click(screen.getByRole("treeitem", { name: /Compare/ }));
    await user.click(tokens);
    expect(onModeChange).toHaveBeenCalledWith("tokens");
    expect(tokens.getAttribute("aria-pressed")).toBe("false");
    rerender(<CostWaterfall steps={steps} mode="tokens" />);
    expect(tokens.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("Annual")).toBeTruthy();
    expect(
      within(screen.getByRole("treeitem", { name: /Credit/ })).getByText("-$2.00"),
    ).toBeTruthy();
  });
  it("零费用的失败工具仍可查看错误，不显示最贵步骤按钮", async () => {
    const user = userEvent.setup();
    render(
      <CostWaterfall
        steps={[{ id: "x", kind: "tool", status: "failed", name: "Load", error: "Timed out" }]}
      />,
    );
    expect(screen.queryByRole("button", { name: /Load/ })).toBeNull();
    await user.click(screen.getByRole("treeitem", { name: /Load/ }));
    expect(screen.getByText("Timed out")).toBeTruthy();
  });
});

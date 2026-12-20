/** ModelUsage 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ModelUsage, type UsageCompany } from "../../index.js";

afterEach(cleanup);

const COMPANIES: UsageCompany[] = [
  {
    id: "anthropic",
    name: "Anthropic",
    color: "var(--ui-destructive)",
    models: [
      {
        id: "sonnet",
        name: "Claude Sonnet",
        usage: { tokens: 2_180_000, cost: 16, requests: 900 },
        tasks: { search: { tokens: 500_000 }, code: { tokens: 1_680_000 } },
      },
    ],
  },
  {
    id: "openai",
    name: "OpenAI",
    color: "var(--ui-context-tools)",
    models: [
      {
        id: "gpt",
        name: "GPT-5.5",
        usage: { tokens: 1_520_000, cost: 14, requests: 700 },
        tasks: { search: { tokens: 900_000 }, code: { tokens: 620_000 } },
      },
    ],
  },
];

describe("ModelUsage", () => {
  it("切换统计维度并悬停厂商柱联动展示浮卡与任务分布", async () => {
    const user = userEvent.setup();
    render(
      <ModelUsage
        companies={COMPANIES}
        previous={{ tokens: 2_680_000, cost: 32, requests: 1_200 }}
        since="较上周"
      />,
    );

    const card = screen.getByRole("article", { name: "模型用量统计" });
    expect(within(card).getByText("3.70M")).toBeTruthy();

    await user.hover(within(card).getByRole("button", { name: /Anthropic/ }));
    expect(within(card).getByText("Claude Sonnet")).toBeTruthy();
    expect(within(card).getByText("任务分布")).toBeTruthy();
    expect(within(card).getAllByText("Anthropic").length).toBeGreaterThanOrEqual(2);

    await user.click(within(card).getByRole("button", { name: "费用" }));
    expect(within(card).getByText("$30")).toBeTruthy();
  });
});

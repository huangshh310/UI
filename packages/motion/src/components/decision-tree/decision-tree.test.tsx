import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DecisionTree, type DecisionTreeItem } from "../../index.js";

afterEach(cleanup);

const d: DecisionTreeItem = {
  id: "a",
  question: "Merge?",
  agent: "Agent",
  options: [
    { label: "Keep", pick: true, effects: [[{ text: "Risk", note: "Will duplicate" }]] },
    {
      label: "Merge",
      next: { question: "Into which?", options: [{ label: "First" }, { label: "Last" }] },
    },
  ],
};

interface ApprovalQueueResponse {
  tickets: {
    ticketId: string;
    owner: string;
    prompt: string;
    level: "high" | "medium" | "low";
    choices: { name: string; summary: string }[];
  }[];
}

describe("DecisionTree", () => {
  it("依次查看注释、选择子分支，处理后切换下一项", async () => {
    const user = userEvent.setup();
    const chosen: string[] = [];
    render(
      <DecisionTree
        data={[d, { ...d, id: "b", question: "Again?" }]}
        onChoose={(_, choice) => {
          if ("option" in choice) chosen.push(choice.option.label);
        }}
      />,
    );
    await user.tab();
    await user.keyboard("f");
    expect(screen.getByRole("tooltip").textContent).toContain("Will duplicate");
    await user.keyboard("{Escape}2");
    expect(screen.getByText("Into which?")).toBeTruthy();
    await user.keyboard("2");
    expect(chosen).toEqual(["Last"]);
    expect(await screen.findByText("Again?")).toBeTruthy();
  });

  it("预览和展开子分支都保留原问题，可取消并直接选择子项", async () => {
    const user = userEvent.setup();
    const paths: (readonly number[])[] = [];
    render(
      <DecisionTree
        data={[d]}
        onChoose={(_, choice) => {
          if ("option" in choice && choice.path) paths.push(choice.path);
        }}
      />,
    );
    const branch = screen.getByRole("button", { name: "Merge" });
    await user.click(branch);
    expect(screen.getByText("Merge?")).toBeTruthy();
    expect(branch.getAttribute("aria-pressed")).toBe("true");
    await user.keyboard("{Escape}");
    expect(branch.getAttribute("aria-pressed")).toBe("false");
    await user.click(screen.getByRole("button", { name: "Last" }));
    expect(paths).toEqual([[1, 1]]);
  });

  it("自定义异步指令可重试，保留答复", async () => {
    const user = userEvent.setup();
    let calls = 0;
    render(
      <DecisionTree
        data={[d]}
        onChoose={async (_, choice) => {
          calls++;
          if (calls === 1) throw new Error("Offline");
          return "other" in choice ? "Received " + choice.other : "";
        }}
      />,
    );
    await user.click(screen.getByRole("button", { name: /自定义指令/ }));
    await user.keyboard("Wait{Enter}");
    expect(await screen.findByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(await screen.findByText("Received Wait")).toBeTruthy();
  });

  it("未提供 onChoose 时不渲染自定义指令入口且不模拟提交成功", async () => {
    const user = userEvent.setup();
    render(<DecisionTree data={[d]} />);
    expect(screen.queryByRole("button", { name: /自定义指令/ })).toBeNull();
    await user.click(screen.getByRole("button", { name: /Keep/ }));
    expect(screen.getByText("Merge?")).toBeTruthy();
    expect(screen.queryByText(/已发送/)).toBeNull();
  });

  it("支持受控 activeId 翻页与 onActiveIdChange 回调", async () => {
    const user = userEvent.setup();
    const onActiveIdChange = vi.fn<(id: string) => void>();
    const items: DecisionTreeItem[] = [d, { ...d, id: "b", question: "Second?" }];

    const { rerender } = render(
      <DecisionTree data={items} activeId="a" onActiveIdChange={onActiveIdChange} />,
    );
    expect(screen.getByText("Merge?")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "下一项决策" }));
    expect(onActiveIdChange).toHaveBeenCalledWith("b");
    expect(screen.getByText("Merge?")).toBeTruthy();

    rerender(<DecisionTree data={items} activeId="b" onActiveIdChange={onActiveIdChange} />);
    expect(screen.getByText("Second?")).toBeTruthy();
  });

  it("支持 adapter 转换自有审批队列并覆盖 labels，支持空/加载/错误态与 onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const response: ApprovalQueueResponse = {
      tickets: [
        {
          ticketId: "t-1",
          owner: "Release Bot",
          prompt: "Rollback deploy #482?",
          level: "high",
          choices: [{ name: "Rollback now", summary: "Restores #481 in 30s" }],
        },
      ],
    };

    const { rerender } = render(
      <DecisionTree
        title="Approvals"
        data={response}
        adapter={(res: ApprovalQueueResponse) =>
          res.tickets.map((t) => ({
            id: t.ticketId,
            agent: t.owner,
            question: t.prompt,
            risk: t.level,
            options: t.choices.map((c) => ({ label: c.name, effects: [c.summary], pick: true })),
          }))
        }
        labels={{ riskHigh: "High risk", agentPick: "Recommended" }}
      />,
    );
    expect(screen.getByText("High risk")).toBeTruthy();
    expect(screen.getByText("Recommended")).toBeTruthy();
    expect(screen.getByText("Rollback deploy #482?")).toBeTruthy();

    rerender(<DecisionTree title="Approvals" labels={{ empty: "全部审批已完成" }} />);
    expect(screen.getByText("Approvals")).toBeTruthy();
    expect(screen.getByText("全部审批已完成")).toBeTruthy();

    rerender(<DecisionTree title="Approvals" status="loading" />);
    expect(
      screen
        .getByText("Approvals")
        .closest("[data-slot='decision-tree']")
        ?.getAttribute("aria-busy"),
    ).toBe("true");

    rerender(
      <DecisionTree title="Approvals" status="error" error="队列拉取失败" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("队列拉取失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

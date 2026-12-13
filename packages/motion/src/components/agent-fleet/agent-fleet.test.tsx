import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentFleet, type FleetAgent, type FleetAction } from "../../index.js";

afterEach(cleanup);
const copy: FleetAgent = {
  id: "copy",
  name: "文案",
  task: "确认标题",
  cost: 1,
  status: "waiting",
  ask: "保留副标题？",
  steps: [
    { title: "起草", status: "done", took: 12000 },
    { title: "确认", status: "waiting" },
  ],
};
const build: FleetAgent = {
  id: "build",
  name: "构建",
  task: "签名",
  status: "failed",
  error: "证书已过期",
  cost: 3,
};
const agents: FleetAgent[] = [
  {
    id: "page",
    name: "页面",
    task: "上线",
    status: "running",
    cost: 4,
    started: 0,
    children: [
      { id: "editor", name: "编辑", task: "校对", status: "running", cost: 2, children: [copy] },
    ],
  },
  { id: "release", name: "发布", task: "更新", status: "running", cost: 5, children: [build] },
];

describe("AgentFleet", () => {
  it("递归汇总每项自身费用、运行数及等待数，时长使用传入的时钟", () => {
    render(<AgentFleet agents={agents} now={63000} formatCost={(value) => `${value} 元`} />);
    const totals = screen.getByRole("status");
    expect(totals.textContent).toContain("3 个子智能体");
    expect(totals.textContent).toContain("3 个运行中");
    expect(totals.textContent).toContain("15 元");
    const first = screen.getByRole("button", { name: /页面/ });
    expect(first.textContent).toContain("1 个待确认");
    expect(first.textContent).toContain("7 元");
    expect(first.textContent).toContain("1m 03s");
    const tree = screen.getByRole("tree", { name: /页面/ });
    expect(tree.id).toBe(first.getAttribute("aria-controls"));
    expect(within(tree).getByText("2 元")).toBeTruthy();
    expect(within(tree).queryByText("答复")).toBeNull();
  });
  it("受控模式保留当前分支，支持全收起与列表清空", async () => {
    const user = userEvent.setup();
    const changes: (string | null)[] = [];
    const view = render(
      <AgentFleet agents={agents} open="release" onOpenChange={(id) => changes.push(id)} />,
    );
    await user.click(screen.getByRole("button", { name: /发布/ }));
    await user.keyboard("{Home}{Enter}");
    expect(changes).toEqual([null, "page"]);
    expect(screen.getByRole("tree", { name: /发布/ })).toBeTruthy();
    view.rerender(<AgentFleet agents={[]} open={null} />);
    expect(screen.queryByRole("tree")).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("0 个主智能体");
  });
  it.each([
    ["page", copy, "批准", "approve"],
    ["page", copy, "拒绝", "reject"],
    ["release", build, "重试", "retry"],
    ["release", build, "忽略", "dismiss"],
  ] as const)("%s 的子卡片通过 %s 传回 %s", async (id, agent, label, action) => {
    const user = userEvent.setup();
    const selected: FleetAgent[] = [];
    const results: [FleetAgent, FleetAction][] = [];
    render(
      <AgentFleet
        agents={agents}
        defaultOpen={id}
        onSelect={(a) => selected.push(a)}
        onResolve={(a, result) => results.push([a, result])}
      />,
    );
    await user.click(screen.getByRole("button", { name: new RegExp(agent.name) }));
    const dialog = screen.getByRole("dialog", { name: new RegExp(agent.name) });
    expect(dialog.textContent).toContain(agent.ask ?? agent.error);
    expect(within(dialog).queryByText(/1\/2/) !== null).toBe(Boolean(agent.steps));
    await user.click(within(dialog).getByRole("button", { name: label }));
    expect(selected).toEqual([agent]);
    expect(results).toEqual([[agent, action]]);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

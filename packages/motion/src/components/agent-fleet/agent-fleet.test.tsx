import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentFleet, type AgentFleetData, type FleetAction, type FleetAgent } from "../../index.js";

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

interface RawFleetResponse {
  groups: {
    key: string;
    label: string;
    goal: string;
    state: FleetAgent["status"];
    spend: number;
    workers?: {
      key: string;
      label: string;
      goal: string;
      state: FleetAgent["status"];
      spend: number;
    }[];
  }[];
}

describe("AgentFleet", () => {
  it("递归汇总费用、运行数与等待数，并支持 formatValue 与时钟", () => {
    render(<AgentFleet data={agents} now={63000} formatValue={(value) => `${value} 元`} />);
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

  it("支持通过 adapter 转换自有数据结构", () => {
    const raw: RawFleetResponse = {
      groups: [
        {
          key: "ops",
          label: "运维主控",
          goal: "执行巡检",
          state: "running",
          spend: 1.5,
          workers: [
            { key: "db", label: "数据库检查", goal: "慢查询巡检", state: "done", spend: 0.5 },
          ],
        },
      ],
    };
    const adapter = (source: RawFleetResponse): AgentFleetData =>
      source.groups.map((group) => ({
        id: group.key,
        name: group.label,
        task: group.goal,
        status: group.state,
        cost: group.spend,
        children: group.workers?.map((worker) => ({
          id: worker.key,
          name: worker.label,
          task: worker.goal,
          status: worker.state,
          cost: worker.spend,
        })),
      }));

    render(<AgentFleet data={raw} adapter={adapter} />);
    expect(screen.getByRole("button", { name: /运维主控/ })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("$2.00");
    expect(screen.getByText("数据库检查")).toBeTruthy();
  });

  it("缺失数据时进入空态，加载态与错误态保持标题可见并触发重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<AgentFleet title="研发编队" labels={{ empty: "暂无编队记录" }} />);
    expect(screen.getByText("研发编队")).toBeTruthy();
    expect(screen.getByText("暂无编队记录")).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();

    rerender(<AgentFleet title="研发编队" status="loading" />);
    const article = screen.getByRole("article", { name: "研发编队" });
    expect(article.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("研发编队")).toBeTruthy();

    rerender(<AgentFleet title="研发编队" status="error" error="调度接口异常" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("调度接口异常");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("受控与非受控模式均可切换分支，并支持列表清空进入空态", async () => {
    const user = userEvent.setup();
    const changes: (string | null)[] = [];
    const view = render(
      <AgentFleet data={agents} open="release" onOpenChange={(id) => changes.push(id)} />,
    );
    await user.click(screen.getByRole("button", { name: /发布/ }));
    await user.keyboard("{Home}{Enter}");
    expect(changes).toEqual([null, "page"]);
    expect(screen.getByRole("tree", { name: /发布/ })).toBeTruthy();
    view.rerender(<AgentFleet data={[]} open={null} />);
    expect(screen.queryByRole("tree")).toBeNull();
    expect(screen.getByText("暂无智能体数据")).toBeTruthy();
  });

  it("支持通过 labels 覆盖状态、统计与操作按钮文案", async () => {
    const user = userEvent.setup();
    const onResolve = vi.fn<(agent: FleetAgent, action: FleetAction) => void>();
    render(
      <AgentFleet
        data={agents}
        defaultOpen="page"
        onResolve={onResolve}
        labels={{
          title: "Agent Groups",
          statusRunning: "Active",
          summaryCounts: (leads, sub) => `${leads} leads / ${sub} workers`,
          approve: "Confirm",
        }}
      />,
    );
    expect(screen.getByText("Agent Groups")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("2 leads / 3 workers");
    await user.click(screen.getByRole("button", { name: /文案/ }));
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(onResolve).toHaveBeenCalledWith(copy, "approve");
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
        data={agents}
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

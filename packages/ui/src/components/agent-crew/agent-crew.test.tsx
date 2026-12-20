import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentCrew, type AgentCrewData, type CrewAction, type CrewAgent } from "../../index.js";

afterEach(cleanup);

const search: CrewAgent = {
  id: "search",
  name: "检索",
  status: "waiting",
  context: 1.2,
  activity: "允许访问？",
};

const root: CrewAgent = {
  id: "lead",
  name: "负责人",
  status: "active",
  activity: "分派工作",
  context: Number.NaN,
  cost: 0.42,
  contextLimit: 200_000,
  children: [
    {
      id: "dev",
      name: "研发",
      status: "paused",
      activity: "等待确认",
      context: -1,
      children: [search],
    },
    { id: "docs", name: "文档", status: "failed", activity: "无法写入", context: 0.82 },
  ],
};

interface RawCrewResponse {
  leader: { key: string; title: string; state: CrewAgent["status"]; note: string };
  members: { key: string; title: string; state: CrewAgent["status"]; note: string }[];
}

describe("AgentCrew", () => {
  it("嵌套成员参与计数，上下文限制在有效范围", () => {
    render(<AgentCrew data={{ root }} />);
    expect(screen.getByRole("treeitem", { name: /负责人.*0/ })).toBeTruthy();
    expect(screen.getByRole("treeitem", { name: /研发.*0%/ })).toBeTruthy();
    expect(screen.getByRole("treeitem", { name: /检索.*100%/ })).toBeTruthy();
    expect(screen.getByText("共 4 名")).toBeTruthy();
    expect(screen.getByText("1 名工作中")).toBeTruthy();
  });

  it("通过 adapter 转换自有接口数据结构", () => {
    const raw: RawCrewResponse = {
      leader: { key: "l1", title: "总控", state: "active", note: "编排子任务" },
      members: [{ key: "m1", title: "校验器", state: "done", note: "已校验完成" }],
    };
    render(
      <AgentCrew
        title="发布编排"
        data={raw}
        adapter={(source: RawCrewResponse): AgentCrewData => ({
          root: {
            id: source.leader.key,
            name: source.leader.title,
            status: source.leader.state,
            activity: source.leader.note,
            children: source.members.map((m) => ({
              id: m.key,
              name: m.title,
              status: m.state,
              activity: m.note,
            })),
          },
        })}
      />,
    );
    expect(screen.getByRole("treeitem", { name: /总控/ })).toBeTruthy();
    expect(screen.getByRole("treeitem", { name: /校验器/ })).toBeTruthy();
    expect(screen.getByText("共 2 名")).toBeTruthy();
  });

  it("缺失数据时进入空态，加载态与错误态保持标题可见并支持重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const view = render(<AgentCrew title="发布编排" labels={{ empty: "暂无运行中的团队" }} />);
    expect(screen.getByText("发布编排")).toBeTruthy();
    expect(screen.getByText("暂无运行中的团队")).toBeTruthy();

    view.rerender(<AgentCrew title="发布编排" status="loading" />);
    const container = screen.getByText("发布编排").closest('[data-slot="agent-crew"]');
    expect(container?.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("加载中")).toBeTruthy();

    view.rerender(
      <AgentCrew title="发布编排" status="error" error="调度服务不可用" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("调度服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("单一 Tab 入口，方向键跨层移动，移除当前节点后恢复入口", async () => {
    const user = userEvent.setup();
    const view = render(<AgentCrew data={{ root }} />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: /负责人/ }));
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: /检索/ }));
    await user.keyboard("{Home}{End}");
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: /文档/ }));
    view.rerender(<AgentCrew data={{ root: { ...root, children: [] } }} />);
    expect(screen.getByRole("treeitem").tabIndex).toBe(0);
  });

  it("跳过初始交接，跨分支的新交接只播报一次", () => {
    const initial = [{ id: "first", from: "lead", to: "dev", label: "开始" }];
    const view = render(<AgentCrew data={{ root, handoffs: initial }} />);
    expect(screen.getByRole("status").textContent).toBe("");
    const next = { id: "next", from: "search", to: "docs", label: "资料已整理" };
    view.rerender(<AgentCrew data={{ root, handoffs: [...initial, next] }} />);
    expect(screen.getByRole("status").textContent).toContain("检索 交给 文档：资料已整理");
    view.rerender(<AgentCrew data={{ root, handoffs: [{ ...next, label: "重复记录" }] }} />);
    expect(screen.getByRole("status").textContent).not.toContain("重复记录");
  });

  it("点击卡片触发 onSelect；未提供 onSteer 不渲染操作按钮，提供后回调指令载荷并支持文案覆盖", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(agent: CrewAgent) => void>();
    const onSteer = vi.fn<(agent: CrewAgent, action: CrewAction, message?: string) => void>();

    const view = render(<AgentCrew data={{ root }} onSelect={onSelect} />);
    await user.click(screen.getByRole("treeitem", { name: /负责人/ }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ id: "lead" }));
    expect(screen.queryByRole("button", { name: "暂停" })).toBeNull();

    await user.keyboard("{Escape}");
    view.rerender(
      <AgentCrew
        data={{ root }}
        onSteer={onSteer}
        formatCost={(n) => `¥${n.toFixed(1)}`}
        labels={{ actionPause: "挂起", cost: "成本" }}
      />,
    );
    await user.click(screen.getByRole("treeitem", { name: /负责人/ }));
    expect(screen.getByText("成本")).toBeTruthy();
    expect(screen.getByText("¥0.4")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "挂起" }));
    expect(onSteer).toHaveBeenCalledWith(
      expect.objectContaining({ id: "lead" }),
      "pause",
      undefined,
    );
  });

  it("项目切换支持非受控与受控模式", async () => {
    const user = userEvent.setup();
    const projects = [
      { id: "p1", name: "结算修复" },
      { id: "p2", name: "数据迁移" },
    ];
    const onProjectChange = vi.fn<(id: string) => void>();

    const view = render(
      <AgentCrew
        data={{ root }}
        projects={projects}
        defaultProject="p1"
        onProjectChange={onProjectChange}
      />,
    );
    await user.click(screen.getByRole("combobox", { name: "切换项目：结算修复" }));
    await user.click(await screen.findByRole("option", { name: "数据迁移" }));
    expect(onProjectChange).toHaveBeenCalledWith("p2");
    expect(screen.getByRole("combobox", { name: "切换项目：数据迁移" })).toBeTruthy();

    view.rerender(
      <AgentCrew
        data={{ root }}
        projects={projects}
        project="p1"
        onProjectChange={onProjectChange}
      />,
    );
    await user.click(screen.getByRole("combobox", { name: "切换项目：结算修复" }));
    await user.click(await screen.findByRole("option", { name: "数据迁移" }));
    expect(screen.getByRole("combobox", { name: "切换项目：结算修复" })).toBeTruthy();
  });
});

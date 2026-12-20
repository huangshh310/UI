import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentRoadmap, type AgentRoadmapItem } from "../../index.js";

afterEach(cleanup);
const agent = { id: "dev", name: "开发助手" };
const lanes: AgentRoadmapItem[] = [
  {
    id: "move",
    name: "迁移仓库",
    agent,
    start: "2026-03-02",
    target: "2026-05-15",
    projected: "2026-06-26",
    progress: 0.78,
    history: [0.2, 0.6, 0.78],
  },
  {
    id: "review",
    name: "审查变更",
    agent,
    start: "2026-05-04",
    target: "2026-07-03",
    progress: 0.55,
    needs: { text: "等待批准", action: "审阅" },
    after: "move",
  },
  {
    id: "report",
    name: "交付报告",
    agent,
    start: "2026-05-03",
    target: "2026-06-05",
    projected: "2026-06-03",
    progress: 1,
  },
];
const button = (name: RegExp) => screen.getByRole("button", { name });

describe("AgentRoadmap", () => {
  it("通过键盘切换详情，Tab 进入待办操作，Escape 归还焦点", async () => {
    const user = userEvent.setup();
    const opened: string[] = [];
    const actions: string[] = [];
    render(
      <AgentRoadmap
        data={lanes}
        today="2026-06-09"
        onOpen={(lane) => opened.push(lane.id)}
        onAction={(lane) => actions.push(lane.id)}
      />,
    );
    await user.tab();
    expect(document.activeElement).toBe(button(/迁移仓库.*78%.*开发助手.*5月15日.*6 周/));
    await user.keyboard("{Enter}");
    expect(opened).toEqual(["move"]);
    expect(screen.getByRole("group", { name: "迁移仓库" }).textContent).toContain("6月26日");
    await user.keyboard("{ArrowDown}{Tab}");
    expect(document.activeElement).toBe(button(/审阅/));
    await user.keyboard("{Enter}{Escape}");
    expect(actions).toEqual(["review"]);
    expect(document.activeElement).toBe(button(/审查变更/));
    expect(screen.queryByText("等待批准")).toBeNull();
    await user.keyboard("{End} ");
    expect(screen.getByText("实际完成")).toBeTruthy();
    await user.keyboard("{Home}");
    expect(button(/迁移仓库/).getAttribute("aria-expanded")).toBe("true");
    await user.keyboard(" ");
    expect(screen.queryByText("预计完成")).toBeNull();
  });

  it("外部点击关闭详情，提前完成与一周延期分别显示，不将已完成项计为待处理", async () => {
    const user = userEvent.setup();
    const late = { ...lanes[0]!, projected: "2026-05-22" };
    render(<AgentRoadmap title="发布进度" today="2026-05-10" data={[late, lanes[2]!]} />);
    await user.click(button(/迁移仓库.*有风险.*7 天/));
    const card = screen.getByRole("group", { name: "迁移仓库" });
    expect(within(card).getByText("5月22日")).toBeTruthy();
    await user.click(document.body);
    expect(button(/迁移仓库/).getAttribute("aria-expanded")).toBe("false");
    await user.click(button(/交付报告.*已完成/));
    expect(screen.getByText("6月3日")).toBeTruthy();
  });

  it("按明确的日期范围筛选，保留跨月的单日任务和空状态", () => {
    const daily = {
      ...lanes[0]!,
      start: "2028-02-29",
      target: "2028-02-29",
      projected: "2028-02-29",
      progress: 0,
    };
    const { rerender } = render(
      <AgentRoadmap
        data={[daily, lanes[1]!]}
        from="2028-02-28"
        to="2028-03-01"
        today="2028-03-01"
      />,
    );
    expect(button(/迁移仓库.*2月29日/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /审查变更/ })).toBeNull();
    rerender(<AgentRoadmap data={[]} />);
    expect(screen.getByText("暂无排期")).toBeTruthy();
  });

  it("未提供 onAction 时详情不渲染待办按钮", async () => {
    const user = userEvent.setup();
    render(<AgentRoadmap data={lanes} today="2026-06-09" />);
    await user.click(button(/审查变更/));
    expect(screen.getByText("等待批准")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "审阅" })).toBeNull();
  });

  it("通过 adapter 转换自有排期结构，formatDate 与 labels 覆盖日期和文案", () => {
    interface Milestone {
      key: string;
      label: string;
      owner: string;
      begin: string;
      due: string;
      done: number;
    }
    render(
      <AgentRoadmap
        today="2026-06-09"
        data={
          [
            {
              key: "m",
              label: "Ship SDK",
              owner: "Bot",
              begin: "2026-06-01",
              due: "2026-06-20",
              done: 0.4,
            },
          ] satisfies Milestone[]
        }
        adapter={(rows: Milestone[]) =>
          rows.map((row) => ({
            id: row.key,
            name: row.label,
            agent: { id: row.owner, name: row.owner },
            start: row.begin,
            target: row.due,
            progress: row.done,
          }))
        }
        formatDate={(date) => date.toISOString().slice(5, 10)}
        labels={{
          health: {
            "on-track": "On track",
            "at-risk": "At risk",
            "off-track": "Off",
            waiting: "Wait",
            done: "Done",
          },
          completedPercent: (percent) => `${percent} done`,
          targetOn: (date) => `due ${date}`,
        }}
      />,
    );
    expect(button(/Ship SDK，On track，40% done，Bot，due 06-20/)).toBeTruthy();
  });

  it("加载与错误态保留标题，错误态可重试", async () => {
    const user = userEvent.setup();
    let retried = 0;
    const { rerender } = render(<AgentRoadmap title="发布进度" status="loading" data={lanes} />);
    expect(screen.getByText("发布进度")).toBeTruthy();
    expect(document.querySelector("[data-slot=agent-roadmap]")?.getAttribute("aria-busy")).toBe(
      "true",
    );
    rerender(
      <AgentRoadmap
        title="发布进度"
        status="error"
        error="排期服务不可用"
        onRetry={() => retried++}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("排期服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(retried).toBe(1);
  });
});

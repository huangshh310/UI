/** ProjectCard 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ProjectCard, type ProjectCardData, type ProjectTask } from "../../index.js";

afterEach(cleanup);

const TASKS: ProjectTask[] = [
  { id: "t1", label: "欢迎页设计", done: true, assignee: "林悦" },
  { id: "t2", label: "邀请成员流程", done: false, assignee: "周然" },
];

const PROJECT_DATA: ProjectCardData = {
  title: "新手引导重构",
  tasks: TASKS,
  status: "in-progress",
  due: "2026-10-24",
  members: [{ name: "林悦" }, { name: "周然" }],
};

interface LinearProjectPayload {
  name: string;
  stateKey: string;
  targetDate: string;
  owners: string[];
  milestones: { uid: string; title: string; finished: boolean; owner: string }[];
}

describe("ProjectCard", () => {
  it("支持展开勾选子任务、成员筛选、原位切换状态与打开项目回调", async () => {
    const user = userEvent.setup();
    const onProjectStatusChange = vi.fn<(id: string) => void>();
    const onOpenProject = vi.fn<(project: ProjectCardData) => void>();

    render(
      <ProjectCard
        data={PROJECT_DATA}
        defaultOpen
        trigger="click"
        onProjectStatusChange={onProjectStatusChange}
        onOpenProject={onOpenProject}
        labels={{ openAction: "进入项目" }}
      />,
    );

    const card = screen.getByRole("article", { name: "新手引导重构" });
    expect(within(card).getByText("剩余 1 项")).toBeTruthy();

    await user.click(within(card).getByRole("button", { name: "筛选 林悦" }));
    expect(within(card).getByText("林悦 · 已完成 1/1")).toBeTruthy();

    await user.click(within(card).getByRole("button", { name: "筛选 林悦" }));
    const secondTask = within(card).getByRole("button", { name: /邀请成员流程/ });
    await user.click(secondTask);
    expect(within(card).getByText("负责人：周然")).toBeTruthy();
    await user.unhover(secondTask);
    expect(within(card).getByText("全部完成")).toBeTruthy();

    await user.click(within(card).getByRole("button", { name: "进行中" }));
    await user.click(within(card).getByRole("button", { name: "已完成" }));
    expect(onProjectStatusChange).toHaveBeenCalledWith("done");

    await user.click(within(card).getByRole("button", { name: "进入项目" }));
    expect(onOpenProject).toHaveBeenCalledTimes(1);
    expect(onOpenProject.mock.calls[0]?.[0].title).toBe("新手引导重构");
  });

  it("未提供 onOpenProject 时不渲染底部行动按钮", () => {
    render(<ProjectCard data={PROJECT_DATA} defaultOpen trigger="click" />);
    expect(screen.queryByRole("button", { name: "打开项目" })).toBeNull();
  });

  it("通过 adapter 转换自有接口结构并支持 formatDate 与 labels 覆盖", () => {
    const payload: LinearProjectPayload = {
      name: "Edge Gateway v3",
      stateKey: "in-review",
      targetDate: "2026-11-18T00:00:00Z",
      owners: ["Alice", "Bob"],
      milestones: [
        { uid: "m1", title: "Canary rollout", finished: true, owner: "Alice" },
        { uid: "m2", title: "Latency SLA check", finished: false, owner: "Bob" },
      ],
    };

    render(
      <ProjectCard
        data={payload}
        adapter={(src: LinearProjectPayload) => ({
          title: src.name,
          status: src.stateKey,
          due: src.targetDate,
          members: src.owners.map((name) => ({ name })),
          tasks: src.milestones.map((m) => ({
            id: m.uid,
            label: m.title,
            done: m.finished,
            assignee: m.owner,
          })),
        })}
        defaultOpen
        trigger="click"
        formatDate={(d) => `${d.getUTCFullYear()}/${d.getUTCMonth() + 1}/${d.getUTCDate()}`}
        labels={{
          duePrefix: (due) => `Due ${due}`,
          remainingTasks: (count) => `${count} left`,
        }}
      />,
    );

    const card = screen.getByRole("article", { name: "Edge Gateway v3" });
    expect(within(card).getByText("Due 2026/11/18")).toBeTruthy();
    expect(within(card).getByText("1 left")).toBeTruthy();
  });

  it("支持受控展开与受控项目状态", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const onStatusChange = vi.fn<(id: string) => void>();

    render(
      <ProjectCard
        data={PROJECT_DATA}
        open={true}
        onOpenChange={onOpenChange}
        projectStatus="todo"
        onProjectStatusChange={onStatusChange}
        trigger="click"
      />,
    );

    const card = screen.getByRole("article", { name: "新手引导重构" });
    await user.click(within(card).getByRole("button", { name: "新手引导重构" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    expect(card.getAttribute("data-open")).toBe("true");

    await user.click(within(card).getByRole("button", { name: "待开始" }));
    await user.click(within(card).getByRole("button", { name: "评审中" }));
    expect(onStatusChange).toHaveBeenCalledWith("in-review");
    expect(within(card).getByRole("button", { name: "待开始" })).toBeTruthy();
  });

  it("支持空态、加载态与错误态及 onRetry，标题框架保持可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <ProjectCard title="季度规划" labels={{ empty: "暂未绑定项目" }} />,
    );
    const card = screen.getByRole("article", { name: "季度规划" });
    expect(within(card).getByText("暂未绑定项目")).toBeTruthy();

    rerender(<ProjectCard title="季度规划" status="loading" />);
    expect(card.getAttribute("aria-busy")).toBe("true");

    rerender(
      <ProjectCard title="季度规划" status="error" error="项目看板同步失败" onRetry={onRetry} />,
    );
    expect(within(card).getByRole("alert").textContent).toContain("项目看板同步失败");
    await user.click(within(card).getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

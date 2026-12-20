/** ProjectCard 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { ProjectCard, type ProjectTask } from "../../index.js";

afterEach(cleanup);

const TASKS: ProjectTask[] = [
  { id: "t1", label: "欢迎页设计", done: true, assignee: "林悦" },
  { id: "t2", label: "邀请成员流程", done: false, assignee: "周然" },
];

describe("ProjectCard", () => {
  it("支持展开勾选子任务、成员筛选与原位切换状态", async () => {
    const user = userEvent.setup();
    const statusChanges: string[] = [];

    render(
      <ProjectCard
        title="新手引导重构"
        tasks={TASKS}
        status="in-progress"
        due="10 月 24 日"
        members={[{ name: "林悦" }, { name: "周然" }]}
        defaultOpen
        trigger="click"
        onStatusChange={(id) => statusChanges.push(id)}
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
    expect(statusChanges).toEqual(["done"]);
  });
});

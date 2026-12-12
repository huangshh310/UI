import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentCrew, type CrewAgent } from "../../index.js";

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

describe("AgentCrew", () => {
  it("嵌套成员参与计数，上下文限制在有效范围", () => {
    render(<AgentCrew root={root} />);
    expect(screen.getByRole("treeitem", { name: /负责人.*0%/ })).toBeTruthy();
    expect(screen.getByRole("treeitem", { name: /研发.*0%/ })).toBeTruthy();
    expect(screen.getByRole("treeitem", { name: /检索.*100%/ })).toBeTruthy();
    expect(screen.getByText("共 4 名")).toBeTruthy();
    expect(screen.getByText("1 名工作中")).toBeTruthy();
  });
  it("单一 Tab 入口，方向键跨层移动，移除当前节点后恢复入口", async () => {
    const user = userEvent.setup();
    const view = render(<AgentCrew root={root} />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: /负责人/ }));
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: /检索/ }));
    await user.keyboard("{Home}{End}");
    expect(document.activeElement).toBe(screen.getByRole("treeitem", { name: /文档/ }));
    view.rerender(<AgentCrew root={{ ...root, children: [] }} />);
    expect(screen.getByRole("treeitem").tabIndex).toBe(0);
  });
  it("跳过初始交接，跨分支的新交接只播报一次", () => {
    const initial = [{ id: "first", from: "lead", to: "dev", label: "开始" }];
    const view = render(<AgentCrew root={root} handoffs={initial} />);
    expect(screen.getByRole("status").textContent).toBe("");
    const next = { id: "next", from: "search", to: "docs", label: "资料已整理" };
    view.rerender(<AgentCrew root={root} handoffs={[...initial, next]} />);
    expect(screen.getByRole("status").textContent).toContain("检索 交给 文档：资料已整理");
    view.rerender(<AgentCrew root={root} handoffs={[{ ...next, label: "重复记录" }]} />);
    expect(screen.getByRole("status").textContent).not.toContain("重复记录");
  });
});

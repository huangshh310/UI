import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentFinder, type FinderAgent } from "../../index.js";

afterEach(cleanup);
const file = {
  id: "search",
  name: "search.json",
  tool: "lookup",
  request: "hello",
  response: "world",
};
const child: FinderAgent = { id: "child", name: "检查", files: [file] };
const agents: FinderAgent[] = [
  { id: "a", name: "研发", children: [child] },
  { id: "b", name: "评审", files: [file] },
];
const option = (name: RegExp) => screen.getByRole("option", { name });

describe("AgentFinder", () => {
  it("按目录保存导航历史，从中途进入新目录会丢弃前进记录", async () => {
    const user = userEvent.setup();
    render(<AgentFinder data={agents} />);
    await user.dblClick(option(/研发/));
    await user.dblClick(option(/检查/));
    await user.click(screen.getByRole("button", { name: "后退" }));
    expect(option(/检查/)).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "后退" }));
    await user.dblClick(option(/评审/));
    expect(screen.getByRole("button", { name: "前进" }).hasAttribute("disabled")).toBe(true);
    expect(option(/search.json/)).toBeTruthy();
  });
  it("树形列表逐级展开，文档回调包含所属智能体", async () => {
    const user = userEvent.setup();
    const opened: FinderAgent[] = [];
    render(
      <AgentFinder
        data={agents}
        defaultView="list"
        onOpenFile={(_, agent) => opened.push(agent)}
      />,
    );
    await user.click(screen.getByRole("row", { name: /研发/ }));
    await user.keyboard("{ArrowRight}{ArrowDown}{ArrowRight}{ArrowDown}{Enter}");
    expect(opened).toEqual([child]);
    expect(screen.getByRole("dialog").textContent).toContain("world");
  });
  it("筛选只影响当前目录，数据刷新移除所在目录后回到可用父级", async () => {
    const user = userEvent.setup();
    const view = render(<AgentFinder data={agents} />);
    await user.dblClick(option(/研发/));
    await user.type(screen.getByRole("searchbox"), "search");
    expect(screen.queryByRole("option")).toBeNull();
    await user.clear(screen.getByRole("searchbox"));
    await user.dblClick(option(/检查/));
    view.rerender(<AgentFinder data={[{ ...agents[0]!, children: [] }, agents[1]!]} />);
    expect(screen.getByText("此文件夹为空")).toBeTruthy();
  });
  it("通过 adapter 把自有结构转换为智能体树", () => {
    interface RunRow {
      key: string;
      label: string;
    }
    render(
      <AgentFinder
        data={[{ key: "x", label: "部署" }]}
        adapter={(rows: RunRow[]) => rows.map((row) => ({ id: row.key, name: row.label }))}
      />,
    );
    expect(option(/部署/)).toBeTruthy();
  });
  it("无数据进入空态，加载与错误态保留工具栏并可重试", async () => {
    const user = userEvent.setup();
    const retries: number[] = [];
    const view = render(<AgentFinder data={[]} labels={{ empty: "还没有运行记录" }} />);
    expect(screen.getByText("还没有运行记录")).toBeTruthy();
    view.rerender(<AgentFinder status="loading" />);
    expect(screen.getByRole("searchbox")).toBeTruthy();
    expect(document.querySelector('[aria-busy="true"]')).toBeTruthy();
    view.rerender(
      <AgentFinder status="error" error="服务不可用" onRetry={() => retries.push(1)} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(retries).toEqual([1]);
  });
  it("视图与搜索支持受控模式，文案可经 labels 覆盖", async () => {
    const user = userEvent.setup();
    const views: string[] = [];
    const queries: string[] = [];
    render(
      <AgentFinder
        data={agents}
        view="icons"
        onViewChange={(next) => views.push(next)}
        query=""
        onQueryChange={(next) => queries.push(next)}
        labels={{ viewList: "List", search: "Search" }}
      />,
    );
    await user.click(screen.getByRole("radio", { name: "List" }));
    expect(views).toEqual(["list"]);
    expect(option(/研发/)).toBeTruthy();
    await user.type(screen.getByPlaceholderText("Search"), "x");
    expect(queries).toEqual(["x"]);
    expect(option(/评审/)).toBeTruthy();
  });
  it("提供 onAction 时按 Shift+F10 打开上下文菜单并触发暂停回调", async () => {
    const user = userEvent.setup();
    const called: string[] = [];
    render(
      <AgentFinder
        data={[{ id: "planner", name: "规划助手", status: "running" }]}
        onAction={(action, agent) => called.push(`${action}:${agent.id}`)}
      />,
    );
    const item = option(/规划助手/);
    await user.click(item);
    await user.keyboard("{Shift>}{F10}{/Shift}");
    await user.click(await screen.findByRole("menuitem", { name: "暂停" }));
    expect(called).toEqual(["pause:planner"]);
  });
});

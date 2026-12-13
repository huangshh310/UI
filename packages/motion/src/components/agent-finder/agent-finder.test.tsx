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
    render(<AgentFinder agents={agents} />);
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
        agents={agents}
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
    const view = render(<AgentFinder agents={agents} />);
    await user.dblClick(option(/研发/));
    await user.type(screen.getByRole("searchbox"), "search");
    expect(screen.queryByRole("option")).toBeNull();
    await user.clear(screen.getByRole("searchbox"));
    await user.dblClick(option(/检查/));
    view.rerender(<AgentFinder agents={[{ ...agents[0]!, children: [] }, agents[1]!]} />);
    expect(screen.getByText("此文件夹为空")).toBeTruthy();
  });
});

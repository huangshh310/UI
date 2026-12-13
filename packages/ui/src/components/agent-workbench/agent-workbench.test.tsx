import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentWorkbench, type WorkbenchStep } from "../../index.js";

afterEach(cleanup);
const base = {
  user: { name: "林晨", message: "安排会议" },
  agent: { id: "planner", name: "日程助手" },
  tools: [{ id: "calendar", name: "日历", scope: "查询日程" }],
  files: [{ id: "plan", name: "计划.pdf", meta: "3 页" }],
};
const steps: WorkbenchStep[] = [
  { id: "1", text: "读取请求", at: "user" },
  { id: "2", text: "检查附件", at: "files" },
  { id: "3", text: "查找空档", at: "calendar" },
  { id: "4", text: "预订会议", running: true, at: "calendar" },
];
const button = (name: RegExp) => screen.getByRole("button", { name });

describe("AgentWorkbench", () => {
  it("拒绝不安全的头像地址，优先显示自定义头像", () => {
    const { container, rerender } = render(
      <AgentWorkbench {...base} user={{ ...base.user, photo: "data:text/html,invalid" }} />,
    );
    expect(container.querySelector("img")).toBeNull();
    rerender(
      <AgentWorkbench
        {...base}
        user={{ ...base.user, photo: "/photo.jpg", avatar: <span>晨</span> }}
      />,
    );
    expect(screen.getByText("晨")).toBeTruthy();
    expect(container.querySelector("img")).toBeNull();
  });
  it("仅展示最近三步，完成后取消活动状态并在详情中保留本次调用", async () => {
    const user = userEvent.setup();
    const view = render(<AgentWorkbench {...base} steps={steps} />);
    const work = screen.getByRole("list", { name: "工作进度" });
    expect(
      within(work)
        .getAllByRole("listitem")
        .map((n) => n.textContent),
    ).toEqual(["预订会议", "查找空档", "检查附件"]);
    expect(screen.getByText("调用中")).toBeTruthy();
    view.rerender(<AgentWorkbench {...base} steps={steps} done />);
    expect(screen.queryByText("调用中")).toBeNull();
    expect(screen.getByText("已使用")).toBeTruthy();
    await user.click(button(/日历详情/));
    const card = await screen.findByRole("dialog");
    expect(card.textContent).toContain("查找空档");
    expect(card.textContent).toContain("预订会议");
  });
  it("键盘打开详情，Escape 归还焦点，切换卡片时仅保留一张，点击外部关闭", async () => {
    const user = userEvent.setup();
    render(<AgentWorkbench {...base} steps={steps} reading="plan" />);
    await user.tab();
    await user.keyboard("{Enter}");
    expect((await screen.findByRole("dialog")).textContent).toContain("已完成 3 步");
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(button(/日程助手详情/));
    await user.tab();
    await user.keyboard(" ");
    expect((await screen.findByRole("dialog")).textContent).toContain("读取中");
    await user.click(button(/日历详情/));
    expect(screen.getByRole("dialog").textContent).toContain("日历");
    await user.click(document.body);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("空状态与损坏头像降级；超出上限的文件和工具仍可从汇总中访问", async () => {
    const user = userEvent.setup();
    const items = Array.from({ length: 6 }, (_, i) => ({ id: `item${i}`, name: `资源 ${i}` }));
    const { container } = render(
      <AgentWorkbench
        {...base}
        user={{ ...base.user, photo: "/missing.jpg" }}
        tools={items}
        files={items}
      />,
    );
    fireEvent.error(container.querySelector("img")!);
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getByText("等待接收请求")).toBeTruthy();
    await user.click(button(/另有 3 个工具/));
    expect((await screen.findByRole("dialog")).textContent).toContain("资源 5");
    await user.click(button(/另有 2 个文件/));
    expect(screen.getByRole("dialog").textContent).toContain("资源 4");
  });
});

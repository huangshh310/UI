import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentWorkbench,
  type AgentWorkbenchData,
  type WorkbenchFile,
  type WorkbenchSelection,
  type WorkbenchStep,
  type WorkbenchTool,
} from "../../index.js";

afterEach(cleanup);
const base: AgentWorkbenchData = {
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
      <AgentWorkbench
        data={{ ...base, user: { ...base.user, photo: "data:text/html,invalid" } }}
      />,
    );
    expect(container.querySelector("img")).toBeNull();
    rerender(
      <AgentWorkbench
        data={{ ...base, user: { ...base.user, photo: "/photo.jpg", avatar: <span>晨</span> } }}
      />,
    );
    expect(screen.getByText("晨")).toBeTruthy();
    expect(container.querySelector("img")).toBeNull();
  });
  it("仅展示最近三步，完成后取消活动状态并在详情中保留本次调用", async () => {
    const user = userEvent.setup();
    const view = render(<AgentWorkbench data={{ ...base, steps }} />);
    const work = screen.getByRole("list", { name: "工作进度" });
    expect(
      within(work)
        .getAllByRole("listitem")
        .map((n) => n.textContent),
    ).toEqual(["预订会议", "查找空档", "检查附件"]);
    expect(screen.getByText("调用中")).toBeTruthy();
    view.rerender(<AgentWorkbench data={{ ...base, steps, done: true }} />);
    expect(screen.queryByText("调用中")).toBeNull();
    expect(screen.getByText("已使用")).toBeTruthy();
    await user.click(button(/日历详情/));
    const card = await screen.findByRole("dialog");
    expect(card.textContent).toContain("查找空档");
    expect(card.textContent).toContain("预订会议");
  });
  it("键盘打开详情，Escape 归还焦点，切换卡片时仅保留一张，点击外部关闭", async () => {
    const user = userEvent.setup();
    render(<AgentWorkbench data={{ ...base, steps, reading: "plan" }} />);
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
  it("无步骤与损坏头像降级；超出上限的文件和工具仍可从汇总中访问", async () => {
    const user = userEvent.setup();
    const items = Array.from({ length: 6 }, (_, i) => ({ id: `item${i}`, name: `资源 ${i}` }));
    const { container } = render(
      <AgentWorkbench
        data={{
          ...base,
          user: { ...base.user, photo: "/missing.jpg" },
          tools: items,
          files: items,
        }}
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
  it("adapter 把接口结构转换为工作台数据", () => {
    const run = { requester: "许宁", prompt: "汇总工单", bot: "客服助手" };
    render(
      <AgentWorkbench
        data={run}
        adapter={(source: typeof run) => ({
          user: { name: source.requester, message: source.prompt },
          agent: { id: "bot", name: source.bot },
        })}
      />,
    );
    expect(screen.getByText("许宁")).toBeTruthy();
    expect(screen.getByText("汇总工单")).toBeTruthy();
    expect(button(/客服助手详情/)).toBeTruthy();
  });
  it("无数据进入空态，加载态标记 aria-busy，错误态可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender, container } = render(<AgentWorkbench labels={{ empty: "还没有运行" }} />);
    expect(screen.getByText("还没有运行")).toBeTruthy();
    rerender(<AgentWorkbench status="loading" />);
    expect(
      container.querySelector('[data-slot="agent-workbench"]')?.getAttribute("aria-busy"),
    ).toBe("true");
    rerender(<AgentWorkbench status="error" error="运行记录拉取失败" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("运行记录拉取失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
  it("打开文件与工具的动作回调原始数据，未提供回调时不渲染入口", async () => {
    const user = userEvent.setup();
    const onOpenFile = vi.fn<(file: WorkbenchFile) => void>();
    const onOpenTool = vi.fn<(tool: WorkbenchTool) => void>();
    const { rerender } = render(<AgentWorkbench data={base} />);
    await user.click(button(/计划\.pdf详情/));
    expect(screen.queryByRole("button", { name: "打开文件" })).toBeNull();
    rerender(
      <AgentWorkbench
        data={base}
        onOpenFile={onOpenFile}
        onOpenTool={onOpenTool}
        labels={{ openTool: "进入日历" }}
      />,
    );
    await user.click(screen.getByRole("button", { name: "打开文件" }));
    expect(onOpenFile).toHaveBeenCalledWith(base.files![0]);
    await user.click(button(/日历详情/));
    await user.click(screen.getByRole("button", { name: "进入日历" }));
    expect(onOpenTool).toHaveBeenCalledWith(base.tools![0]);
  });
  it("labels 覆盖内部文案", () => {
    render(
      <AgentWorkbench
        data={base}
        labels={{ progress: "Progress", waiting: "Waiting", uploadedFiles: "Uploads" }}
      />,
    );
    expect(screen.getByRole("list", { name: "Progress" })).toBeTruthy();
    expect(screen.getByText("Waiting")).toBeTruthy();
    expect(screen.getByText("Uploads")).toBeTruthy();
  });
  it("受控详情卡：selected 决定打开的卡片，切换时回调标识", async () => {
    const user = userEvent.setup();
    const changes: WorkbenchSelection[] = [];
    function Controlled() {
      const [selected, setSelected] = useState<WorkbenchSelection>("tool:calendar");
      return (
        <AgentWorkbench
          data={base}
          selected={selected}
          onSelectedChange={(next) => {
            changes.push(next);
            setSelected(next);
          }}
        />
      );
    }
    render(<Controlled />);
    expect((await screen.findByRole("dialog")).textContent).toContain("查询日程");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(changes).toEqual([null]);
    await user.click(button(/日程助手详情/));
    expect(changes.at(-1)).toBe("agent");
  });
});

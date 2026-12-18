import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryGraph, type Memory, type MemoryTool } from "../../index.js";

afterEach(cleanup);
const agent = { id: "agent", name: "个人助手", subtitle: "准备就绪" };
const memories: Memory[] = [
  { id: "a", text: "周四发布", source: "周报", via: "wiki", uses: 0 },
  {
    id: "b",
    text: "周五发布",
    replaces: "a",
    artifact: { name: "会议纪要.pdf", href: "javascript:alert(1)" },
    learned: NaN,
  },
  { id: "c", text: "本周复盘", related: ["a"], disabled: true },
];
const tools: MemoryTool[] = [
  { id: "wiki", name: "知识库", calls: 0, access: "只读" },
  { id: "mail", name: "邮件", used: 0, disabled: true },
];
const graph = { agent, memories, tools, now: 3600000 };
const button = (name: RegExp) => screen.getByRole("button", { name });

describe("MemoryGraph", () => {
  it("同批学习和调用逐项播报，工具停用时不播报调用", () => {
    const { rerender } = render(<MemoryGraph {...graph} memories={[]} />);
    rerender(<MemoryGraph {...graph} using={["wiki", "mail"]} />);
    const message = screen.getByRole("status").textContent;
    expect(message).toContain("周四发布");
    expect(message).toContain("周五发布");
    expect(message).toContain("正在使用知识库");
    expect(message).not.toContain("邮件");
  });
  it("三组焦点按视觉顺序移动，关闭时返回卡片并报告选择", async () => {
    const user = userEvent.setup();
    const selections: (Memory | null)[] = [];
    render(<MemoryGraph {...graph} onSelect={(m) => selections.push(m)} />);
    await user.tab();
    expect(document.activeElement).toBe(button(/本周复盘/));
    await user.keyboard("{ArrowDown}{Enter}");
    expect((await screen.findByRole("dialog")).textContent).toContain("已过时");
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(button(/周四发布/));
    expect(selections).toEqual([memories[0], null]);
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(button(/周五发布/));
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(button(/个人助手/));
    await user.keyboard("{ArrowRight}{End}");
    expect(document.activeElement).toBe(button(/邮件/));
    await user.keyboard("{Home}");
    expect(document.activeElement).toBe(button(/知识库/));
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(button(/个人助手/));
  });
  it("禁用项不参与调用，开关只报告变更，空统计与零值分开显示", async () => {
    const events: unknown[][] = [];
    const props = {
      ...graph,
      using: ["mail"],
      recalling: ["c"],
      onToggle: (...args: unknown[]) => events.push(args),
    };
    const { rerender } = render(<MemoryGraph {...props} />);
    expect(button(/个人助手/).textContent).toContain("准备就绪");
    await userEvent.click(button(/邮件/));
    const toggle = await screen.findByRole("switch", { checked: false });
    await userEvent.click(toggle);
    expect(events).toEqual([["tool", "mail", true]]);
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    rerender(<MemoryGraph {...props} tools={tools.map((t) => ({ ...t, disabled: false }))} />);
    expect(button(/个人助手/).textContent).toContain("正在使用邮件");
    await userEvent.keyboard("{Escape}");
    await userEvent.click(button(/知识库/));
    expect((await screen.findByRole("dialog")).textContent).toContain("调用 0 次");
  });
  it("关联记忆和来源工具可以互相定位，忽略无效时间和危险链接", async () => {
    render(<MemoryGraph {...graph} />);
    await userEvent.click(button(/周五发布/));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).queryByRole("link")).toBeNull();
    expect(dialog.textContent).not.toMatch(/NaN|Invalid/);
    await userEvent.click(within(dialog).getByRole("button", { name: /周四发布/ }));
    const previous = await screen.findByRole("dialog", { name: /周四发布/ });
    expect(previous.textContent).toContain("使用 0 次");
    await userEvent.click(within(previous).getByRole("button", { name: /知识库/ }));
    const source = await screen.findByRole("dialog", { name: /知识库/ });
    expect(within(source).getByRole("button", { name: /周四发布/ })).toBeTruthy();
  });
  it("第七张卡片起保留前五张，折叠项也能打开、遗忘和关闭", async () => {
    const items = Array.from({ length: 8 }, (_, i) => ({ id: String(i), text: `记录 ${i + 1}` }));
    const forgotten: Memory[] = [];
    render(
      <MemoryGraph agent={agent} memories={items} tools={[]} onForget={(m) => forgotten.push(m)} />,
    );
    const group = screen.getByRole("list", { name: "记忆" });
    expect(within(group).getAllByRole("button")).toHaveLength(6);
    const more = button(/另有 3 条记忆/);
    await userEvent.click(more);
    await userEvent.click(await screen.findByRole("button", { name: /记录 8/ }));
    await userEvent.click(await screen.findByRole("button", { name: "遗忘" }));
    expect(forgotten).toEqual([items[7]]);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("添加只列出未连接工具，文件通过回调交给调用方", async () => {
    const connected: MemoryTool[] = [];
    const files: File[] = [];
    const next = { id: "calendar", name: "日历" };
    render(
      <MemoryGraph
        {...graph}
        catalog={[...tools, next]}
        onAddTool={(t) => connected.push(t)}
        onAddFiles={(f) => files.push(...f)}
      />,
    );
    await userEvent.click(button(/个人助手/));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).queryByText("邮件")).toBeNull();
    await userEvent.click(within(dialog).getByRole("button", { name: /日历/ }));
    expect(connected).toEqual([next]);
    await userEvent.click(button(/个人助手/));
    const file = new File(["正文"], "报告.txt");
    fireEvent.drop(await screen.findByRole("button", { name: /选择文件/ }), {
      dataTransfer: { files: [file] },
    });
    expect(files).toEqual([file]);
  });
  it("新记忆与替换关系更新后播报，可打开有效来源链接", async () => {
    const { rerender } = render(<MemoryGraph agent={agent} memories={[]} tools={[]} />);
    const item = {
      id: "m",
      text: "交付日期",
      via: "missing",
      artifact: { name: "计划", href: "https://example.org/plan" },
    };
    rerender(<MemoryGraph agent={agent} memories={[item]} tools={[]} />);
    expect(screen.getByRole("status").textContent).toContain("交付日期");
    await userEvent.click(button(/交付日期/));
    expect((await screen.findByRole("link")).getAttribute("href")).toBe(item.artifact.href);
  });
});

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryGraph, type Memory, type MemoryGraphData, type MemoryTool } from "../../index.js";

afterEach(cleanup);

const agent = { id: "agent", name: "个人助手", subtitle: "准备就绪" };
const memories: Memory[] = [
  { id: "a", text: "周四发布", source: "周报", via: "wiki", uses: 0 },
  {
    id: "b",
    text: "周五发布",
    replaces: "a",
    artifact: { name: "会议纪要.pdf", href: "javascript:alert(1)" },
    learned: Number.NaN,
  },
  { id: "c", text: "本周复盘", related: ["a"], disabled: true },
];
const tools: MemoryTool[] = [
  { id: "wiki", name: "知识库", calls: 0, access: "只读" },
  { id: "mail", name: "邮件", used: 0, disabled: true },
];
const graphData: MemoryGraphData = { agent, memories, tools };
const button = (name: RegExp) => screen.getByRole("button", { name });

interface SnapshotResponse {
  bot: { uid: string; title: string };
  facts: { key: string; content: string; toolKey?: string }[];
  connectors: { key: string; label: string; mode?: string }[];
}

describe("MemoryGraph", () => {
  it("同批学习和调用逐项播报，工具停用时不播报调用", () => {
    const { rerender } = render(
      <MemoryGraph data={{ agent, memories: [], tools }} now={3600000} />,
    );
    rerender(<MemoryGraph data={graphData} now={3600000} using={["wiki", "mail"]} />);
    const message = screen.getByRole("status").textContent;
    expect(message).toContain("周四发布");
    expect(message).toContain("周五发布");
    expect(message).toContain("正在使用知识库");
    expect(message).not.toContain("邮件");
  });

  it("通过 adapter 把自有接口结构转换为 MemoryGraphData", () => {
    const response: SnapshotResponse = {
      bot: { uid: "ops-bot", title: "运维助手" },
      facts: [{ key: "f1", content: "灰度窗口在周二", toolKey: "pager" }],
      connectors: [{ key: "pager", label: "告警平台", mode: "只读" }],
    };

    render(
      <MemoryGraph
        data={response}
        adapter={(source: SnapshotResponse) => ({
          agent: { id: source.bot.uid, name: source.bot.title },
          memories: source.facts.map((fact) => ({
            id: fact.key,
            text: fact.content,
            via: fact.toolKey,
          })),
          tools: source.connectors.map((tool) => ({
            id: tool.key,
            name: tool.label,
            access: tool.mode,
          })),
        })}
      />,
    );

    expect(screen.getByText("运维助手的记忆与工具")).toBeTruthy();
    expect(button(/灰度窗口在周二/)).toBeTruthy();
    expect(button(/告警平台/)).toBeTruthy();
  });

  it("三组焦点按视觉顺序移动，关闭时返回卡片并报告选择", async () => {
    const user = userEvent.setup();
    const selections: (Memory | null)[] = [];
    render(<MemoryGraph data={graphData} now={3600000} onSelect={(m) => selections.push(m)} />);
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

  it("支持受控 selectedMemoryId 与非受控 defaultSelectedMemoryId", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(memory: Memory | null) => void>();

    const { rerender } = render(
      <MemoryGraph data={graphData} now={3600000} selectedMemoryId="a" onSelect={onSelect} />,
    );
    expect((await screen.findByRole("dialog")).textContent).toContain("周四发布");

    await user.click(screen.getByRole("button", { name: "关闭" }));
    expect(onSelect).toHaveBeenCalledWith(null);
    // 受控值为 "a" 时弹窗保持打开，直到调用方更新 prop
    expect(screen.getByRole("dialog").textContent).toContain("周四发布");

    rerender(
      <MemoryGraph data={graphData} now={3600000} selectedMemoryId={null} onSelect={onSelect} />,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("禁用项不参与调用，开关只报告变更，空统计与零值分开显示", async () => {
    const events: unknown[][] = [];
    const onToggle = vi.fn<(kind: "memory" | "tool", id: string, enabled: boolean) => void>(
      (...args) => events.push(args),
    );
    const { rerender } = render(
      <MemoryGraph
        data={graphData}
        now={3600000}
        using={["mail"]}
        recalling={["c"]}
        onToggle={onToggle}
      />,
    );
    expect(button(/个人助手/).textContent).toContain("准备就绪");
    await userEvent.click(button(/邮件/));
    const toggle = await screen.findByRole("switch", { checked: false });
    await userEvent.click(toggle);
    expect(events).toEqual([["tool", "mail", true]]);
    expect(toggle.getAttribute("aria-checked")).toBe("false");
    rerender(
      <MemoryGraph
        data={{ agent, memories, tools: tools.map((t) => ({ ...t, disabled: false })) }}
        now={3600000}
        using={["mail"]}
        recalling={["c"]}
        onToggle={onToggle}
      />,
    );
    expect(button(/个人助手/).textContent).toContain("正在使用邮件");
    await userEvent.keyboard("{Escape}");
    await userEvent.click(button(/知识库/));
    expect((await screen.findByRole("dialog")).textContent).toContain("调用 0 次");
  });

  it("关联记忆和来源工具可以互相定位，忽略无效时间和危险链接", async () => {
    render(<MemoryGraph data={graphData} now={3600000} />);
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
      <MemoryGraph
        data={{ agent, memories: items, tools: [] }}
        onForget={(m) => forgotten.push(m)}
      />,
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
        data={graphData}
        now={3600000}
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

  it("支持空态、加载态、错误态与 labels 覆盖，标题保持可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <MemoryGraph title="知识图谱" labels={{ empty: "尚未加载智能体记忆" }} />,
    );
    expect(screen.getByText("知识图谱")).toBeTruthy();
    expect(screen.getByText("尚未加载智能体记忆")).toBeTruthy();

    rerender(<MemoryGraph title="知识图谱" status="loading" />);
    expect(screen.getByRole("region", { name: /知识图谱/ }).getAttribute("aria-busy")).toBe("true");

    rerender(
      <MemoryGraph
        title="知识图谱"
        status="error"
        error="记忆索引服务离线"
        onRetry={onRetry}
        labels={{ retry: "重新连接" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("记忆索引服务离线");
    await user.click(screen.getByRole("button", { name: "重新连接" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <MemoryGraph
        data={graphData}
        now={3600000}
        labels={{
          agentTitle: (name) => `${name} graph`,
          memoryCount: (n) => `${n} memories`,
          toolCount: (n) => `${n} tools`,
          memoriesHeading: "Memories",
          toolsHeading: "Tools",
        }}
      />,
    );
    expect(screen.getByText("个人助手 graph")).toBeTruthy();
    expect(screen.getByText("3 memories")).toBeTruthy();
    expect(screen.getByText("2 tools")).toBeTruthy();
    expect(screen.getByRole("list", { name: "Memories" })).toBeTruthy();
  });

  it("新记忆与替换关系更新后播报，可打开有效来源链接", async () => {
    const { rerender } = render(<MemoryGraph data={{ agent, memories: [], tools: [] }} />);
    const item = {
      id: "m",
      text: "交付日期",
      via: "missing",
      artifact: { name: "计划", href: "https://example.org/plan" },
    };
    rerender(<MemoryGraph data={{ agent, memories: [item], tools: [] }} />);
    expect(screen.getByRole("status").textContent).toContain("交付日期");
    await userEvent.click(button(/交付日期/));
    expect((await screen.findByRole("link")).getAttribute("href")).toBe(item.artifact.href);
  });
});

import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentCursors,
  acceptSuggestion,
  type AgentCursorsData,
  type DocBlock,
  type DocSuggestion,
} from "../../index.js";

afterEach(cleanup);

const agents = [
  { id: "a", name: "校对", cost: 0.15 },
  { id: "b", name: "编辑", cost: 0.05 },
];
const blocks: DocBlock[] = [
  { id: "txt", text: "下周发布首版" },
  { id: "other", text: "其他" },
];
const suggestions: DocSuggestion[] = [
  { id: "s1", agent: "a", block: "txt", at: 0, remove: 2, insert: "周一上午" },
  { id: "s2", agent: "b", block: "txt", at: 4, remove: 2, insert: "新版" },
  { id: "s3", agent: "b", block: "other", at: 1, insert: "它" },
];

interface RawCollabDoc {
  editors: { uid: string; label: string }[];
  paragraphs: { key: string; content: string }[];
  positions: Record<string, { paragraph: string; action: string }>;
}

describe("AgentCursors", () => {
  it("替换原文后只偏移同一段落中的后续建议，支持连续接受", () => {
    const next = acceptSuggestion(blocks, suggestions, "s1");
    expect(next.blocks[0]?.text).toBe("周一上午发布首版");
    expect(next.suggestions.map((s) => s.at)).toEqual([6, 1]);
    expect(acceptSuggestion(next.blocks, next.suggestions, "s2").blocks[0]?.text).toBe(
      "周一上午发布新版",
    );
    expect(blocks[0]?.text).toBe("下周发布首版");
  });

  it("表格内的建议准确写入目标单元格，保留其他单元格", () => {
    const table: DocBlock = { id: "table", kind: "table", rows: [blocks] };
    const next = acceptSuggestion([table], suggestions, "s2");
    expect(next.blocks[0]?.rows?.[0]?.[0]?.text).toBe("下周发布新版");
    expect(next.blocks[0]?.rows?.[0]?.[1]).toBe(blocks[1]);
  });

  it("重叠删除不误改相邻文本，找不到目标时保持建议", () => {
    const conflicting = { ...suggestions[0]!, id: "overlap", at: 1 };
    const result = acceptSuggestion(blocks, [...suggestions, conflicting], "s1");
    expect(result.suggestions.map((s) => s.id)).toEqual(["s2", "s3"]);
    expect(acceptSuggestion([], suggestions, "s1").suggestions).toEqual(suggestions);
  });

  it("通过 adapter 转换自有协作接口数据结构", () => {
    const raw: RawCollabDoc = {
      editors: [{ uid: "e1", label: "文案助手" }],
      paragraphs: [{ key: "p1", content: "新品发布会定档下周。" }],
      positions: { e1: { paragraph: "p1", action: "润色导语" } },
    };
    render(
      <AgentCursors
        title="发布会稿件"
        data={raw}
        adapter={(source: RawCollabDoc): AgentCursorsData => ({
          agents: source.editors.map((e) => ({ id: e.uid, name: e.label })),
          blocks: source.paragraphs.map((p) => ({ id: p.key, text: p.content })),
          cursors: Object.fromEntries(
            Object.entries(source.positions).map(([id, pos]) => [
              id,
              { block: pos.paragraph, doing: pos.action },
            ]),
          ),
        })}
      />,
    );
    expect(screen.getByText("发布会稿件")).toBeTruthy();
    expect(screen.getByText("新品发布会定档下周。")).toBeTruthy();
    expect(screen.getByRole("button", { name: /文案助手.*润色导语/ })).toBeTruthy();
  });

  it("缺省数据时进入空态，加载与错误态保持标题可见并支持重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const view = render(<AgentCursors title="发布简报" labels={{ empty: "暂无协作文档" }} />);
    expect(screen.getByText("发布简报")).toBeTruthy();
    expect(screen.getByText("暂无协作文档")).toBeTruthy();

    view.rerender(<AgentCursors title="发布简报" status="loading" />);
    const root = screen.getByText("发布简报").closest('[data-slot="agent-cursors"]');
    expect(root?.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("加载中")).toBeTruthy();

    view.rerender(
      <AgentCursors title="发布简报" status="error" error="协作通道已断开" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("协作通道已断开");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("跟随按键可取消，受控模式等待调用方更新，页签切换支持非受控与受控", async () => {
    const user = userEvent.setup();
    const changed: (string | null)[] = [];
    const onTabChange = vi.fn<(id: string) => void>();
    const data: AgentCursorsData = {
      agents,
      blocks,
      cursors: { a: { block: "txt", doing: "核对时间" } },
    };
    const tabs = [
      { id: "doc", label: "文档" },
      { id: "sheet", label: "表格" },
    ];
    const view = render(
      <AgentCursors
        data={data}
        tabs={tabs}
        defaultTab="doc"
        onTabChange={onTabChange}
        onFollowingChange={(id) => changed.push(id)}
      />,
    );
    const face = screen.getByRole("button", { name: /校对.*核对时间/ });
    await user.click(face);
    expect(face.getAttribute("aria-pressed")).toBe("true");
    await user.keyboard(" ");
    expect(changed).toEqual(["a", null]);

    await user.click(screen.getByRole("button", { name: "表格" }));
    expect(onTabChange).toHaveBeenCalledWith("sheet");
    expect(screen.getByRole("button", { name: "表格" }).getAttribute("aria-pressed")).toBe("true");

    view.rerender(
      <AgentCursors
        data={data}
        tabs={tabs}
        tab="doc"
        following="b"
        onTabChange={onTabChange}
        onFollowingChange={(id) => changed.push(id)}
      />,
    );
    await user.click(face);
    expect(face.getAttribute("aria-pressed")).toBe("false");
  });

  it("未提供建议动作回调时不渲染按钮，提供后触发回调并支持文案与费用格式覆盖", async () => {
    const user = userEvent.setup();
    const onAccept = vi.fn<(item: DocSuggestion) => void>();
    const onAcceptAll = vi.fn<() => void>();
    const data: AgentCursorsData = {
      agents,
      blocks,
      cursors: { a: { block: "txt", doing: "核对" } },
      suggestions,
    };

    const view = render(<AgentCursors data={data} formatCost={(n) => `¥${n.toFixed(2)}`} />);
    expect(screen.getByText("¥0.20")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "全部接受" })).toBeNull();

    view.rerender(
      <AgentCursors
        data={data}
        onAccept={onAccept}
        onAcceptAll={onAcceptAll}
        labels={{ acceptAll: "应用全部", accept: "采纳" }}
      />,
    );
    await user.click(screen.getByRole("button", { name: "应用全部" }));
    expect(onAcceptAll).toHaveBeenCalledTimes(1);

    await user.click(screen.getByLabelText(/校对 建议/));
    await user.click(screen.getByRole("button", { name: "采纳" }));
    expect(onAccept).toHaveBeenCalledWith(expect.objectContaining({ id: "s1" }));
  });
});

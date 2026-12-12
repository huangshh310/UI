import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentCursors, acceptSuggestion, type DocBlock, type DocSuggestion } from "../../index.js";

afterEach(cleanup);
const agents = [
  { id: "a", name: "校对" },
  { id: "b", name: "编辑" },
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
  it("跟随按键可取消，受控模式等待调用方更新", async () => {
    const user = userEvent.setup();
    const changed: (string | null)[] = [];
    const props = {
      agents,
      blocks,
      cursors: { a: { block: "txt", doing: "核对时间" } },
      onFollowingChange: (id: string | null) => changed.push(id),
    };
    const view = render(<AgentCursors {...props} />);
    const face = screen.getByRole("button", { name: /校对.*核对时间/ });
    await user.click(face);
    expect(face.getAttribute("aria-pressed")).toBe("true");
    await user.keyboard(" ");
    expect(changed).toEqual(["a", null]);
    view.rerender(<AgentCursors {...props} following="b" />);
    await user.click(face);
    expect(face.getAttribute("aria-pressed")).toBe("false");
  });
});

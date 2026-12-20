import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  InlineDiff,
  diffWords,
  type DiffSegment,
  type InlineDiffChoice,
  type InlineDiffHandle,
} from "../../index.js";

afterEach(cleanup);

const changes: DiffSegment[] = [
  { type: "change", remove: "今日", insert: "本周" },
  { type: "equal", text: "发布" },
  { type: "change", remove: "新版", insert: "" },
  { type: "equal", text: "报告" },
  { type: "change", remove: "", insert: "。" },
];

describe("diffWords", () => {
  it("相邻改写合并，标点和词间空白保持独立", () => {
    expect(diffWords("A very long note.", "A short note!")).toEqual([
      { type: "equal", text: "A " },
      { type: "change", remove: "very long", insert: "short" },
      { type: "equal", text: " note" },
      { type: "change", remove: ".", insert: "!" },
    ]);
  });
  it.each([
    ["", "新增"],
    ["删除", ""],
    ["", ""],
    ["原文", "原文"],
    ["明天发布报告。", "今天发布简报。"],
    [" a  b\nc", "\ta b\n c "],
    ["one one two one", "one two one two"],
    ["a\nb c", "a\n\nb c"],
  ])("可无损还原两侧文本 %s 和 %s", (a, b) => {
    const segments = diffWords(a, b);
    expect(segments.map((s) => (s.type === "equal" ? s.text : s.remove)).join("")).toBe(a);
    expect(segments.map((s) => (s.type === "equal" ? s.text : s.insert)).join("")).toBe(b);
  });
});

describe("InlineDiff", () => {
  it("键盘逐项审阅，草稿保留待审原文，最后聚焦撤销", async () => {
    const user = userEvent.setup();
    const drafts: string[] = [];
    const done: string[] = [];
    render(
      <InlineDiff
        changes={changes}
        onChange={(text) => drafts.push(text)}
        onDone={(text) => done.push(text)}
      />,
    );
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /替换：“今日” → “本周”/ }),
    );
    await user.keyboard("y");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /删除“新版”/ }));
    await user.keyboard("{Backspace}");
    expect(done).toEqual([]);
    await user.keyboard("{Enter}");
    expect(drafts).toEqual(["本周发布新版报告", "本周发布新版报告", "本周发布新版报告。"]);
    expect(done).toEqual(["本周发布新版报告。"]);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "撤销" }));
    await user.keyboard("{Enter}");
    expect(document.activeElement).toBe(screen.getByRole("button", { name: /插入“。”/ }));
    expect(drafts.at(-1)).toBe("本周发布新版报告");
  });

  it("箭头循环查看且保留焦点，浮层决定后批量撤销只恢复本批", async () => {
    const user = userEvent.setup();
    const drafts: string[] = [];
    render(<InlineDiff changes={changes} onChange={(text) => drafts.push(text)} />);
    const prev = screen.getByRole("button", { name: "上一条建议" });
    await user.click(prev);
    expect(document.activeElement).toBe(prev);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "采纳" })).toBeNull();
    await user.click(prev);
    await user.click(screen.getByRole("button", { name: "采纳" }));
    await user.click(screen.getByRole("button", { name: "全部采纳" }));
    await user.click(screen.getByRole("button", { name: "撤销" }));
    expect(drafts).toEqual(["今日发布新版报告。", "本周发布报告。", "今日发布新版报告。"]);
    expect(screen.getAllByRole("button", { name: /第 .* 条建议/ })).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "全部拒绝" }));
    expect(drafts.at(-1)).toBe("今日发布新版报告。");
  });

  it("连续调用句柄按建议编号处理，等值重渲染保留决定，替换文本清空历史", () => {
    const ref = createRef<InlineDiffHandle>();
    const drafts: string[] = [];
    const props = { ref, onChange: (text: string) => drafts.push(text) };
    const { rerender } = render(<InlineDiff {...props} changes={changes} />);
    act(() => {
      ref.current?.highlight(1);
      ref.current?.accept(1);
      ref.current?.reject(0);
      ref.current?.accept(0);
    });
    rerender(<InlineDiff {...props} changes={changes.map((s) => ({ ...s }))} />);
    act(() => ref.current?.acceptAll());
    expect(drafts).toEqual(["今日发布报告", "今日发布报告", "今日发布报告。"]);
    act(() => {
      ref.current?.undo();
      ref.current?.reset();
      ref.current?.rejectAll();
    });
    expect(drafts.at(-1)).toBe("今日发布新版报告");
    rerender(<InlineDiff {...props} original="原稿" suggested="定稿" />);
    expect(screen.getByRole("button", { name: /原稿/ })).toBeTruthy();
    act(() => ref.current?.undo());
    expect(drafts.at(-1)).toBe("今日发布新版报告");
  });

  it("相同文本没有可撤销操作，也不自动提交", () => {
    const results: string[] = [];
    render(<InlineDiff original="正文" suggested="正文" onDone={(t) => results.push(t)} />);
    expect(screen.getByText("正文")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    expect(results).toEqual([]);
  });

  it("受控 choices：决定只经 onChoicesChange 回传，渲染以 choices 为准", async () => {
    const user = userEvent.setup();
    const onChoicesChange = vi.fn<(choices: InlineDiffChoice[]) => void>();
    const { rerender } = render(
      <InlineDiff changes={changes} choices={[]} onChoicesChange={onChoicesChange} />,
    );
    await user.click(screen.getByRole("button", { name: "全部采纳" }));
    expect(onChoicesChange).toHaveBeenLastCalledWith(["accepted", "accepted", "accepted"]);
    // 父组件未更新 choices 时仍保持三条待审
    expect(screen.getAllByRole("button", { name: /第 .* 条建议/ })).toHaveLength(3);

    rerender(
      <InlineDiff
        changes={changes}
        choices={["accepted", "rejected", null]}
        onChoicesChange={onChoicesChange}
      />,
    );
    expect(screen.getAllByRole("button", { name: /第 .* 条建议/ })).toHaveLength(1);
    expect(screen.getByText("本周")).toBeTruthy();
  });

  it("defaultChoices 作为非受控初始决定", () => {
    render(<InlineDiff changes={changes} defaultChoices={["rejected", "accepted", "accepted"]} />);
    expect(screen.queryAllByRole("button", { name: /第 .* 条建议/ })).toHaveLength(0);
    expect(screen.getByRole("button", { name: "撤销" })).toBeTruthy();
  });

  it("labels 覆盖操作与建议的可访问名称", async () => {
    const user = userEvent.setup();
    render(
      <InlineDiff
        changes={changes}
        labels={{
          acceptAll: "Accept all",
          describeDelete: (removed) => `Delete "${removed}"`,
          suggestion: (index, total, description) => `${index + 1}/${total} ${description}`,
        }}
      />,
    );
    expect(screen.getByRole("button", { name: '2/3 Delete "新版"' })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Accept all" }));
    expect(screen.getByText("已审阅全部修改")).toBeTruthy();
  });

  it("disabled / readOnly 不提供审阅入口，句柄命令也不生效；error 以 alert 播报", () => {
    const ref = createRef<InlineDiffHandle>();
    const onChange = vi.fn<(text: string) => void>();
    const { container, rerender } = render(
      <InlineDiff ref={ref} changes={changes} disabled onChange={onChange} error="请先处理建议" />,
    );
    expect(screen.queryByRole("button")).toBeNull();
    act(() => ref.current?.acceptAll());
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toBe("请先处理建议");
    expect(
      container.querySelector('[data-slot="inline-diff"]')?.getAttribute("aria-disabled"),
    ).toBe("true");

    rerender(<InlineDiff ref={ref} changes={changes} readOnly onChange={onChange} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("新版").tagName).toBe("DEL");
  });
});

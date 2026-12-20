/**
 * Suggestion 行为规约：复合拼装、用户数据渲染、adapter 转换、分类筛选受控/非受控、
 * 数据状态（空/加载/错误与重试）与 labels 覆盖。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Suggestion, Suggestions, type SuggestionItem } from "../../index.js";

afterEach(cleanup);

const ITEMS: SuggestionItem[] = [
  { id: "1", category: "架构", label: "审查状态机边界", prompt: "请审查对话流状态机的边界条件" },
  { id: "2", category: "视觉", label: "优化浅色对比度", prompt: "请核对浅色主题的文字对比度" },
];

describe("Suggestions", () => {
  it("支持复合子部件 Suggestion 拼装并在点击时回传完整建议词", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(prompt: string) => void>();

    render(
      <Suggestions>
        <Suggestion suggestion="解释这段架构决策的权衡" badge="⌘1" onSelect={onSelect}>
          解释架构权衡
        </Suggestion>
        <Suggestion suggestion="补充边界测试" variant="signal" onSelect={onSelect} />
      </Suggestions>,
    );

    await user.click(screen.getByRole("button", { name: /解释架构权衡/ }));
    expect(onSelect).toHaveBeenCalledWith("解释这段架构决策的权衡");
    await user.click(screen.getByRole("button", { name: "补充边界测试" }));
    expect(onSelect).toHaveBeenLastCalledWith("补充边界测试");
  });

  it("pills 形态渲染 data 并回传 prompt 与原始条目", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(prompt: string, item?: SuggestionItem) => void>();
    render(<Suggestions data={ITEMS} onSelect={onSelect} />);

    await user.click(screen.getByRole("button", { name: "审查状态机边界" }));
    expect(onSelect).toHaveBeenCalledWith(
      "请审查对话流状态机的边界条件",
      expect.objectContaining({ id: "1" }),
    );
  });

  it("variant=cards 非受控分类筛选并回传条目 prompt", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(prompt: string, item?: SuggestionItem) => void>();
    const onCategoryChange = vi.fn<(category: string | null) => void>();
    render(
      <Suggestions
        variant="cards"
        data={ITEMS}
        onSelect={onSelect}
        onCategoryChange={onCategoryChange}
      />,
    );

    await user.click(screen.getByRole("button", { name: "视觉" }));
    expect(onCategoryChange).toHaveBeenCalledWith("视觉");
    expect(screen.queryByText("审查状态机边界")).toBeNull();

    await user.click(screen.getByRole("button", { name: /优化浅色对比度/ }));
    expect(onSelect).toHaveBeenCalledWith(
      "请核对浅色主题的文字对比度",
      expect.objectContaining({ id: "2" }),
    );

    await user.click(screen.getByRole("button", { name: "全部" }));
    expect(onCategoryChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByText("审查状态机边界")).toBeTruthy();
  });

  it("受控 category 由外部决定筛选结果，labels.allCategory 覆盖「全部」", async () => {
    const user = userEvent.setup();
    const onCategoryChange = vi.fn<(category: string | null) => void>();
    render(
      <Suggestions
        variant="cards"
        data={ITEMS}
        category="架构"
        onCategoryChange={onCategoryChange}
        labels={{ allCategory: "All" }}
      />,
    );

    expect(screen.queryByText("优化浅色对比度")).toBeNull();
    await user.click(screen.getByRole("button", { name: "视觉" }));
    expect(onCategoryChange).toHaveBeenCalledWith("视觉");
    expect(screen.queryByText("优化浅色对比度")).toBeNull();
    expect(screen.getByRole("button", { name: "All" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("variant=list 经 adapter 转换后端结构", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(prompt: string, item?: SuggestionItem) => void>();
    const source = { followUps: [{ key: "f1", title: "列出受影响的测试文件", query: "请列出" }] };

    render(
      <Suggestions
        variant="list"
        data={source}
        adapter={(res) =>
          res.followUps.map((f) => ({ id: f.key, label: f.title, prompt: f.query }))
        }
        onSelect={onSelect}
      />,
    );

    const list = document.querySelector('[data-slot="suggestions"]');
    expect(list?.getAttribute("data-variant")).toBe("list");
    await user.click(screen.getByRole("button", { name: /列出受影响的测试文件/ }));
    expect(onSelect).toHaveBeenCalledWith("请列出", expect.objectContaining({ id: "f1" }));
  });

  it("缺少数据时渲染空态而非内置样例，empty 文案可覆盖", () => {
    render(<Suggestions variant="cards" labels={{ empty: "没有可用建议" }} />);
    expect(screen.getByText("没有可用建议")).toBeTruthy();
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("加载态标记 aria-busy，错误态 role=alert 且可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<Suggestions data={ITEMS} status="loading" />);
    expect(document.querySelector('[data-slot="suggestions"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(<Suggestions data={ITEMS} status="error" error="网络异常" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("网络异常");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

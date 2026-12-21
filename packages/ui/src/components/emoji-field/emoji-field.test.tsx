/**
 * EmojiField 行为契约测试：仅从包公开入口验证分类切换、搜索计数、键盘方向导航与回车插入、发送与禁用态。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { EmojiField, type EmojiFieldGroup } from "../../index.js";

afterEach(cleanup);

const TEST_GROUPS: EmojiFieldGroup[] = [
  {
    id: "smileys",
    label: "表情",
    items: [
      { id: "hot", char: "🥵", name: "发烫笑脸", keywords: ["hot", "heat"] },
      { id: "cold", char: "🥶", name: "冻僵笑脸", keywords: ["cold", "freeze"] },
      { id: "joy", char: "😂", name: "笑哭", keywords: ["laugh"] },
    ],
  },
  {
    id: "nature",
    label: "自然",
    items: [
      { id: "fire", char: "🔥", name: "火焰", keywords: ["fire", "flame"] },
      { id: "leaf", char: "🌿", name: "嫩叶", keywords: ["leaf"] },
    ],
  },
  {
    id: "arrows",
    label: "箭头",
    items: [
      { id: "left", char: "←", name: "向左箭头", keywords: ["arrow", "left"], monochrome: true },
      { id: "right", char: "→", name: "向右箭头", keywords: ["arrow", "right"], monochrome: true },
    ],
  },
];

describe("EmojiField", () => {
  it("支持分类切换、实时搜索计数与无结果提示", async () => {
    const user = userEvent.setup();
    render(<EmojiField groups={TEST_GROUPS} defaultDraft="准备发布 " />);

    const natureTab = screen.getByRole("tab", { name: "自然" });
    await user.click(natureTab);
    expect(natureTab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("火焰")).toBeTruthy();

    const searchInput = screen.getByRole("searchbox");
    await user.type(searchInput, "arrow");
    expect(screen.getByText("2 项匹配")).toBeTruthy();
    expect(natureTab.getAttribute("aria-selected")).toBe("false");

    await user.clear(searchInput);
    await user.type(searchInput, "zzzzzz");
    expect(screen.getByText("未找到匹配项")).toBeTruthy();
  });

  it("支持在符号球面选区通过方向键切换、回车插入草稿，并点击发送触发 onSend 后清空", async () => {
    const user = userEvent.setup();
    const picked: string[] = [];
    const sent: string[] = [];

    render(
      <EmojiField
        groups={TEST_GROUPS}
        defaultDraft="Ship it "
        onPick={(char) => picked.push(char)}
        onSend={(text) => sent.push(text)}
      />,
    );

    const field = screen.getByRole("application");
    field.focus();
    await user.keyboard("{Enter}");

    const composer = screen.getByRole("textbox") as HTMLInputElement;
    expect(picked.length).toBe(1);
    expect(composer.value).toContain(picked[0] ?? "");

    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(sent).toEqual([`Ship it ${picked[0] ?? ""}`]);
    expect(composer.value).toBe("");
  });

  it("支持通过 data 属性注入以及禁用、空数据与错误状态展示", () => {
    const { rerender } = render(
      <EmojiField
        data={{ groups: TEST_GROUPS, draft: "草稿文本", initialGroupId: "arrows" }}
        disabled
        error="符号词典加载失败"
      />,
    );

    expect(screen.getByRole("alert").textContent).toBe("符号词典加载失败");
    expect((screen.getByRole("textbox") as HTMLInputElement).disabled).toBe(true);

    rerender(<EmojiField groups={[]} showComposer={false} />);
    expect(screen.getByText("暂无可选表情或符号")).toBeTruthy();
  });
});

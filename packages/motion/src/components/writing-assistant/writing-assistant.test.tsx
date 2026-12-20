/** WritingAssistant 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WritingAssistant, type WritingAssistantData } from "../../index.js";

afterEach(cleanup);

const SUGGESTIONS_DATA: WritingAssistantData = {
  messages: [],
  suggestions: ["润色这封邮件", "精简内容篇幅"],
};

const CONVERSATION_DATA: WritingAssistantData = {
  messages: [
    { id: "m1", role: "user", text: "请精简这段发布说明" },
    { id: "m2", role: "assistant", text: "已压缩至三项核心更新并保留行动项。" },
  ],
};

interface ThreadApiResponse {
  turns: { uid: string; from: "human" | "bot"; body: string }[];
  prompts?: string[];
}

const card = () => screen.getByRole("article", { name: "写作助手" });

describe("WritingAssistant", () => {
  it("渲染建议与对话数据，并仅在提供对应回调时渲染发送、听写与重置入口", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn<(msg: string) => void>();
    const onReset = vi.fn<() => void>();
    const onDictatingChange = vi.fn<(next: boolean) => void>();

    const { rerender } = render(
      <WritingAssistant
        data={SUGGESTIONS_DATA}
        onSend={onSend}
        onDictatingChange={onDictatingChange}
      />,
    );

    const dictateBtn = within(card()).getByRole("button", { name: "语音听写" });
    await user.click(dictateBtn);
    expect(onDictatingChange).toHaveBeenCalledWith(true);

    await user.click(within(card()).getByRole("button", { name: "润色这封邮件" }));
    expect(onSend).toHaveBeenCalledWith("润色这封邮件");

    rerender(<WritingAssistant data={CONVERSATION_DATA} onReset={onReset} />);
    expect(within(card()).getByText("已压缩至三项核心更新并保留行动项。")).toBeTruthy();
    expect(within(card()).queryByRole("button", { name: "语音听写" })).toBeNull();

    await user.click(within(card()).getByRole("button", { name: "新建对话" }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("未提供 onReset 与 onSend 时不渲染新建对话与发送按钮", async () => {
    const user = userEvent.setup();
    render(<WritingAssistant data={CONVERSATION_DATA} />);

    expect(within(card()).queryByRole("button", { name: "新建对话" })).toBeNull();
    await user.type(within(card()).getByLabelText("输入写作指令"), "你好");
    expect(within(card()).queryByRole("button", { name: "发送消息" })).toBeNull();
  });

  it("支持通过 adapter 转换自有对话结构并覆盖 labels", () => {
    const api: ThreadApiResponse = {
      turns: [
        { uid: "t1", from: "human", body: "Tighten this intro" },
        { uid: "t2", from: "bot", body: "Shortened to two direct sentences." },
      ],
    };

    render(
      <WritingAssistant
        name="Copy Copilot"
        data={api}
        adapter={(src: ThreadApiResponse) => ({
          messages: src.turns.map((t) => ({
            id: t.uid,
            role: t.from === "human" ? "user" : "assistant",
            text: t.body,
          })),
          suggestions: src.prompts,
        })}
        writing
        labels={{ writing: "Drafting..." }}
      />,
    );

    const panel = screen.getByRole("article", { name: "Copy Copilot" });
    expect(within(panel).getByText("Shortened to two direct sentences.")).toBeTruthy();
    expect(within(panel).getByText("Drafting...")).toBeTruthy();
  });

  it("缺失数据时进入空态，并支持加载态、错误态与 onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<WritingAssistant labels={{ empty: "暂无对话记录" }} />);

    expect(within(card()).getByText("暂无对话记录")).toBeTruthy();

    rerender(<WritingAssistant status="loading" />);
    expect(card().getAttribute("aria-busy")).toBe("true");
    expect(within(card()).getByText("写作助手")).toBeTruthy();

    rerender(<WritingAssistant status="error" error="写作模型连接失败" onRetry={onRetry} />);
    expect(within(card()).getByRole("alert").textContent).toContain("写作模型连接失败");
    await user.click(within(card()).getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("草稿输入与听写状态同时支持非受控与受控模式", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(val: string) => void>();
    const onSend = vi.fn<(msg: string) => void>();
    const onDictatingChange = vi.fn<(next: boolean) => void>();

    const { rerender } = render(
      <WritingAssistant
        data={SUGGESTIONS_DATA}
        defaultValue="初稿"
        onValueChange={onValueChange}
        onSend={onSend}
        dictating={false}
        onDictatingChange={onDictatingChange}
      />,
    );

    await user.click(within(card()).getByRole("button", { name: "发送消息" }));
    expect(onSend).toHaveBeenCalledWith("初稿");

    await user.click(within(card()).getByRole("button", { name: "语音听写" }));
    expect(onDictatingChange).toHaveBeenCalledWith(true);
    expect(
      within(card()).getByRole("button", { name: "语音听写" }).getAttribute("aria-pressed"),
    ).toBe("false");

    rerender(
      <WritingAssistant
        data={SUGGESTIONS_DATA}
        value="受控文本"
        onValueChange={onValueChange}
        onSend={onSend}
      />,
    );
    await user.click(within(card()).getByRole("button", { name: "发送消息" }));
    expect(onSend).toHaveBeenLastCalledWith("受控文本");
    expect(within(card()).getByLabelText("输入写作指令")).toHaveProperty("value", "受控文本");
  });
});

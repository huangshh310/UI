/**
 * Message 行为规约：验证角色对齐语义、元信息头、分支版本切换、复制与反馈动作、原位编辑重发以及异常重试态。
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Message,
  MessageAction,
  MessageActions,
  MessageBranch,
  MessageBranchContent,
  MessageBranchSelector,
  MessageContent,
  MessageEditForm,
  MessageReceipt,
  MessageStreamingText,
} from "../../index.js";

afterEach(cleanup);

const getStreamingText = () => screen.getByTestId("streaming-text");

describe("Message", () => {
  it("MessageBranch 在多个候选回复间切换并同步页码与回调", async () => {
    const user = userEvent.setup();
    const onBranchChange = vi.fn<(branch: number) => void>();

    render(
      <Message from="assistant" author="Matt AI" model="Matt Pro 4" timestamp="14:22">
        <MessageBranch onBranchChange={onBranchChange}>
          <MessageBranchContent>
            <div key="v1">候选版本一：极简无框画布</div>
            <div key="v2">候选版本二：统一轨迹线语法</div>
          </MessageBranchContent>
          <MessageActions>
            <MessageBranchSelector />
          </MessageActions>
        </MessageBranch>
      </Message>,
    );

    expect(screen.getByText("Matt AI")).toBeTruthy();
    expect(screen.getByText("Matt Pro 4")).toBeTruthy();
    expect(screen.getByText("候选版本一：极简无框画布")).toBeTruthy();
    expect(screen.queryByText("候选版本二：统一轨迹线语法")).toBeNull();
    expect(screen.getByText("1 / 2")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "下一分支版本" }));
    expect(onBranchChange).toHaveBeenCalledWith(1);
    expect(screen.getByText("候选版本二：统一轨迹线语法")).toBeTruthy();
    expect(screen.getByText("2 / 2")).toBeTruthy();
  });

  it("status=error 时展示错误横幅并响应重试，status=stopped 时标记已停止", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <Message from="assistant" status="error" errorMessage="上游模型连接超时" onRetry={onRetry}>
        <MessageContent>半截输出</MessageContent>
      </Message>,
    );

    expect(screen.getByText("上游模型连接超时")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试生成" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <Message from="assistant" status="stopped" variant="compact">
        <MessageContent>用户主动中断的段落</MessageContent>
      </Message>,
    );
    expect(screen.getByText("已停止生成")).toBeTruthy();
    expect(document.querySelector('[data-slot="message"]')?.getAttribute("data-variant")).toBe(
      "compact",
    );
  });

  it("MessageAction 支持复制状态切换与点赞 aria-pressed，MessageEditForm 支持修改保存与 Esc 取消", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn<(v: string) => void>();
    const onCancel = vi.fn<() => void>();

    render(
      <div>
        <Message from="assistant">
          <MessageContent>正文内容</MessageContent>
          <MessageActions>
            <MessageAction label="复制回复" copyText="正文内容">
              复制
            </MessageAction>
            <MessageAction label="赞同回复" active>
              赞
            </MessageAction>
          </MessageActions>
        </Message>
        <MessageEditForm defaultValue="原始提问" onSave={onSave} onCancel={onCancel} />
      </div>,
    );

    expect(screen.getByRole("button", { name: "赞同回复" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    await user.click(screen.getByRole("button", { name: "复制回复" }));
    expect(screen.getByRole("button", { name: "已复制" })).toBeTruthy();

    const editor = screen.getByRole("textbox", { name: "编辑消息内容" });
    await user.clear(editor);
    await user.type(editor, "补充了约束的新提问");
    await user.click(screen.getByRole("button", { name: "保存并重发" }));
    expect(onSave).toHaveBeenCalledWith("补充了约束的新提问");

    editor.focus();
    await user.keyboard("{Escape}");
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

describe("MessageStreamingText", () => {
  it("按 interval 逐步推进已显示字符直到完整文本", () => {
    vi.useFakeTimers();
    try {
      render(<MessageStreamingText text="你好世界" charsPerTick={2} interval={50} />);
      expect(getStreamingText().textContent).toBe("");
      act(() => vi.advanceTimersByTime(50));
      expect(getStreamingText().textContent).toBe("你好");
      act(() => vi.advanceTimersByTime(50));
      expect(getStreamingText().textContent).toBe("你好世界");
    } finally {
      vi.useRealTimers();
    }
  });

  it("prefers-reduced-motion 时一次性全量显示", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("reduce"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
      onchange: null,
      dispatchEvent: () => false,
    }));
    vi.useFakeTimers();
    try {
      render(<MessageStreamingText text="直接全量的文本" />);
      expect(screen.getByTestId("streaming-text").textContent).toBe("直接全量的文本");
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });

  it("text 前缀增长时从当前位置续写不重置，非前缀变化时重置", () => {
    vi.useFakeTimers();
    try {
      const { rerender } = render(
        <MessageStreamingText text="流式" charsPerTick={1} interval={40} />,
      );
      act(() => vi.advanceTimersByTime(80));
      expect(screen.getByTestId("streaming-text").textContent).toBe("流式");

      // 前缀增长（流式续写）：继续追加而不是从头重置
      rerender(<MessageStreamingText text="流式输出中" charsPerTick={1} interval={40} />);
      expect(screen.getByTestId("streaming-text").textContent).toBe("流式");
      act(() => vi.advanceTimersByTime(40));
      expect(screen.getByTestId("streaming-text").textContent).toBe("流式输");

      // 非前缀变化：重置重新打字
      rerender(<MessageStreamingText text="完全不同的文本" charsPerTick={2} interval={40} />);
      expect(screen.getByTestId("streaming-text").textContent).toBe("");
      act(() => vi.advanceTimersByTime(40));
      expect(screen.getByTestId("streaming-text").textContent).toBe("完全");
    } finally {
      vi.useRealTimers();
    }
  });

  it("完整显示后触发一次 onComplete", () => {
    vi.useFakeTimers();
    try {
      const onComplete = vi.fn<() => void>();
      render(
        <MessageStreamingText text="完成" charsPerTick={2} interval={30} onComplete={onComplete} />,
      );
      act(() => vi.advanceTimersByTime(30));
      expect(onComplete).toHaveBeenCalledTimes(1);
      // 已完成状态下时间继续流逝不重复触发
      act(() => vi.advanceTimersByTime(300));
      expect(onComplete).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("MessageReceipt", () => {
  it("按状态渲染发送中/已送达/已读文案并组合时间与已编辑标记", () => {
    const { rerender } = render(
      <Message from="user">
        <MessageContent>第一条</MessageContent>
        <MessageReceipt status="sending" />
      </Message>,
    );
    expect(screen.getByText("发送中…")).toBeTruthy();

    rerender(
      <Message from="user">
        <MessageContent>第一条</MessageContent>
        <MessageReceipt status="sent" time="14:20" />
      </Message>,
    );
    expect(screen.getByText(/已送达/)).toBeTruthy();
    expect(screen.getByText(/14:20/)).toBeTruthy();

    rerender(
      <Message from="user">
        <MessageContent>第一条</MessageContent>
        <MessageReceipt status="read" time="14:22" edited />
      </Message>,
    );
    expect(screen.getByText(/已读/)).toBeTruthy();
    expect(screen.getByText(/14:22/)).toBeTruthy();
    expect(screen.getByText(/已编辑/)).toBeTruthy();
    // 用户消息回执行右对齐跟随
    const receipt = document.querySelector('[data-slot="message-receipt"]') as HTMLElement;
    expect(receipt.className).toContain("justify-end");
  });

  it("assistant 消息不提供 time 时仅渲染状态词", () => {
    render(
      <Message from="assistant">
        <MessageContent>回复</MessageContent>
        <MessageReceipt status="read" />
      </Message>,
    );
    expect(screen.getByText("已读")).toBeTruthy();
  });

  it("labels 覆盖状态、重试、编辑、分支与回执文案，未覆盖项保留默认", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const onSave = vi.fn<(text: string) => void>();
    const { rerender } = render(
      <Message
        from="assistant"
        status="error"
        onRetry={onRetry}
        labels={{ error: "Generation failed", retry: "Retry" }}
      >
        <MessageContent>回复</MessageContent>
      </Message>,
    );
    expect(screen.getByRole("alert").textContent).toContain("Generation failed");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <Message from="assistant" status="error">
        <MessageContent>回复</MessageContent>
      </Message>,
    );
    // 未提供 onRetry 时不渲染重试入口
    expect(screen.queryByRole("button", { name: "重试生成" })).toBeNull();

    rerender(
      <Message
        from="user"
        labels={{
          save: "Save",
          cancel: "Cancel",
          editField: "Edit message",
          receipt: { read: "Seen" },
          edited: "edited",
        }}
      >
        <MessageEditForm defaultValue="你好" onSave={onSave} onCancel={() => {}} />
        <MessageReceipt status="read" edited />
      </Message>,
    );
    expect(screen.getByRole("textbox", { name: "Edit message" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledWith("你好");
    expect(screen.getByText("Seen")).toBeTruthy();
    expect(screen.getByText(/edited/)).toBeTruthy();
  });

  it("分支切换按钮使用 labels 中的无障碍名称", () => {
    render(
      <Message from="assistant" labels={{ previousBranch: "Previous", nextBranch: "Next" }}>
        <MessageBranch>
          <MessageBranchContent>
            <span>A</span>
            <span>B</span>
          </MessageBranchContent>
          <MessageBranchSelector />
        </MessageBranch>
      </Message>,
    );
    expect(screen.getByRole("button", { name: "Previous" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
  });
});

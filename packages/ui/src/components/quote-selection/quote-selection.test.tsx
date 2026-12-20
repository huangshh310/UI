/**
 * QuoteSelection 的行为规约：划词浮条的显隐与边界、引用 chip 的截断与交互。
 *
 * 测试接缝：包的公开入口（../../index.js）。
 * 只覆盖组件自己做出的行为决定；真实浏览器中的选区矩形、滚动跟随与
 * 高亮渲染效果由展示站的端到端测试检查。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { QuoteChip, QuoteSelectionBar, quotePreviewText, useQuoteSelection } from "../../index.js";
import type { QuoteSelection } from "../../index.js";

afterEach(() => {
  cleanup();
  window.getSelection()?.removeAllRanges();
  vi.unstubAllGlobals();
});

/** 在容器内的文本节点上制造一段真实选区（jsdom 支持 Selection/Range，只是没有布局矩形） */
const selectText = (node: Node, start: number, end: number) => {
  const selection = window.getSelection();
  const range = document.createRange();
  range.setStart(node, start);
  range.setEnd(node, end);
  selection?.removeAllRanges();
  selection?.addRange(range);
  return range;
};

const LONG_TEXT = "交互行为只来自一个交互底座是跨框架共享内核最重要的设计约束";

/** 集成测试装置：一条可划词的 assistant 消息 + hook 驱动的浮条 */
const Harness = ({
  onQuote,
  maxTextLength,
}: {
  onQuote?: (quote: QuoteSelection) => void;
  maxTextLength?: number;
}) => {
  const quote = useQuoteSelection({ onQuote, maxTextLength });
  return (
    <div>
      <div data-testid="transcript" {...quote.containerProps}>
        <p data-testid="message">{LONG_TEXT}</p>
      </div>
      {quote.bar && (
        <QuoteSelectionBar
          left={quote.bar.left}
          top={quote.bar.top}
          placement={quote.bar.placement}
          onQuote={quote.commit}
        />
      )}
    </div>
  );
};

/** 在 message 文本上划出指定区间并触发 mouseup，返回选中文本 */
const selectInHarness = async (
  start: number,
  end: number,
  pointer: { clientX: number; clientY: number },
) => {
  const message = screen.getByTestId("message").firstChild;
  if (!message) throw new Error("message 没有文本节点");
  selectText(message, start, end);
  fireEvent.mouseUp(screen.getByTestId("transcript"), pointer);
  // 实现用 requestAnimationFrame 等浏览器定稿选区后再读取
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
  return window.getSelection()?.toString() ?? "";
};

describe("useQuoteSelection + QuoteSelectionBar", () => {
  it("划词选中消息文本后浮条出现，按钮键盘可达", async () => {
    render(<Harness />);
    expect(screen.queryByRole("button", { name: /引用/ })).toBeNull();

    const selected = await selectInHarness(0, 6, { clientX: 200, clientY: 100 });
    expect(selected).toBe("交互行为只来");

    const button = screen.getByRole("button", { name: /引用/ });
    expect(button).toBeTruthy();
    expect(document.querySelector('[data-slot="quote-selection-bar"]')).toBeTruthy();
  });

  it("点击浮条按钮触发 onQuote，引用文本与选中文本一致，随后浮条消失且选区清空", async () => {
    const onQuote = vi.fn<(quote: QuoteSelection) => void>();
    render(<Harness onQuote={onQuote} />);
    await selectInHarness(0, 6, { clientX: 200, clientY: 100 });

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /引用/ }));

    expect(onQuote).toHaveBeenCalledTimes(1);
    expect(onQuote.mock.calls[0]?.[0]?.text).toBe("交互行为只来");
    expect(screen.queryByRole("button", { name: /引用/ })).toBeNull();
    expect(window.getSelection()?.isCollapsed ?? true).toBe(true);
  });

  it("引用文本超过 maxTextLength 时截断并标记", async () => {
    const onQuote = vi.fn<(quote: QuoteSelection) => void>();
    render(<Harness onQuote={onQuote} maxTextLength={8} />);
    await selectInHarness(0, 20, { clientX: 200, clientY: 100 });

    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /引用/ }));
    const quote = onQuote.mock.calls[0]?.[0];
    expect(quote?.text.length).toBe(8);
    expect(quote?.truncated).toBe(true);
  });

  it("折叠选区（光标）不显示浮条", async () => {
    render(<Harness />);
    const message = screen.getByTestId("message").firstChild;
    if (!message) throw new Error("no text");
    selectText(message, 3, 3);
    fireEvent.mouseUp(screen.getByTestId("transcript"), { clientX: 100, clientY: 50 });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    expect(screen.queryByRole("button", { name: /引用/ })).toBeNull();
  });

  it("选区锚在容器之外时不显示浮条", async () => {
    render(
      <div>
        <Harness />
        <p data-testid="outside">容器外的文本内容</p>
      </div>,
    );
    const outside = screen.getByTestId("outside").firstChild;
    if (!outside) throw new Error("no text");
    selectText(outside, 0, 4);
    fireEvent.mouseUp(document.body, { clientX: 100, clientY: 50 });
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    expect(screen.queryByRole("button", { name: /引用/ })).toBeNull();
  });

  it("容器内按下鼠标（开始新一次选择）时浮条消失", async () => {
    render(<Harness />);
    await selectInHarness(0, 6, { clientX: 200, clientY: 100 });
    expect(screen.getByRole("button", { name: /引用/ })).toBeTruthy();

    fireEvent.mouseDown(screen.getByTestId("transcript"));
    expect(screen.queryByRole("button", { name: /引用/ })).toBeNull();
  });

  it("浮条外点击使其消失", async () => {
    render(<Harness />);
    await selectInHarness(0, 6, { clientX: 200, clientY: 100 });
    expect(screen.getByRole("button", { name: /引用/ })).toBeTruthy();

    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("button", { name: /引用/ })).toBeNull();
  });

  it("容器滚动时浮条消失（定位矩形随滚动失效）", async () => {
    render(<Harness />);
    await selectInHarness(0, 6, { clientX: 200, clientY: 100 });
    expect(screen.getByRole("button", { name: /引用/ })).toBeTruthy();

    fireEvent.scroll(screen.getByTestId("transcript"));
    expect(screen.queryByRole("button", { name: /引用/ })).toBeNull();
  });

  it("Escape 关闭浮条但不清除用户的文本选区", async () => {
    render(<Harness />);
    await selectInHarness(0, 6, { clientX: 200, clientY: 100 });
    expect(screen.getByRole("button", { name: /引用/ })).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("button", { name: /引用/ })).toBeNull();
    expect((window.getSelection()?.toString() ?? "").length).toBeGreaterThan(0);
  });

  it("选区内容变化后浮条消失", async () => {
    render(<Harness />);
    await selectInHarness(0, 6, { clientX: 200, clientY: 100 });
    expect(screen.getByRole("button", { name: /引用/ })).toBeTruthy();

    const message = screen.getByTestId("message").firstChild;
    if (!message) throw new Error("no text");
    // 用户继续拖拽改变了选区文本；jsdom 不会为程序化选区派发 selectionchange，
    // 手动补发以模拟真实浏览器的行为
    act(() => {
      selectText(message, 0, 10);
      document.dispatchEvent(new Event("selectionchange"));
    });
    expect(screen.queryByRole("button", { name: /引用/ })).toBeNull();
  });

  it("点击浮条按钮本身不会先被外部点击监听 dismiss 掉", async () => {
    const onQuote = vi.fn<(quote: QuoteSelection) => void>();
    render(<Harness onQuote={onQuote} />);
    await selectInHarness(0, 6, { clientX: 200, clientY: 100 });

    // 真实浏览器中 click 之前会先触发 pointerdown；模拟完整事件序列
    fireEvent.pointerDown(screen.getByRole("button", { name: /引用/ }));
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: /引用/ }));
    expect(onQuote).toHaveBeenCalledTimes(1);
  });
});

describe("quotePreviewText", () => {
  it("折叠连续空白为单个空格", () => {
    expect(quotePreviewText("第一行\n\n  第二行\t第三列", 80)).toBe("第一行 第二行 第三列");
  });

  it("超出 maxLength 时截断并追加省略号", () => {
    expect(quotePreviewText("一二三四五六七八九十", 5)).toBe("一二三四…");
  });

  it("长度恰好等于 maxLength 时不追加省略号", () => {
    expect(quotePreviewText("一二三四五", 5)).toBe("一二三四五");
  });
});

describe("QuoteChip", () => {
  it("渲染截断预览文本，点击触发 onLocate", async () => {
    const onLocate = vi.fn<() => void>();
    render(
      <QuoteChip
        quote={{ text: "交互行为只来自一个交互底座", truncated: false }}
        maxPreviewLength={8}
        onLocate={onLocate}
      />,
    );
    const chip = screen.getByRole("button", { name: /跳到原文/ });
    // maxLength=8 → 前 7 个字符 + 省略号
    expect(chip.textContent).toContain("交互行为只来自…");

    const user = userEvent.setup();
    await user.click(chip);
    expect(onLocate).toHaveBeenCalledTimes(1);
  });

  it("提供 onRemove 时渲染独立移除按钮，点击不触发 onLocate", async () => {
    const onLocate = vi.fn<() => void>();
    const onRemove = vi.fn<() => void>();
    render(
      <QuoteChip
        quote={{ text: "一段引用文本", truncated: false }}
        onLocate={onLocate}
        onRemove={onRemove}
      />,
    );
    const removeButton = screen.getByRole("button", { name: /移除引用/ });

    const user = userEvent.setup();
    await user.click(removeButton);
    expect(onRemove).toHaveBeenCalledTimes(1);
    expect(onLocate).not.toHaveBeenCalled();
  });

  it("移除按钮点击不冒泡到定位按钮", async () => {
    const onLocate = vi.fn<() => void>();
    render(
      <QuoteChip
        quote={{ text: "一段引用文本", truncated: false }}
        onLocate={onLocate}
        onRemove={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /移除引用/ }));
    expect(onLocate).not.toHaveBeenCalled();
  });

  it("未提供 onLocate 时预览为纯文本，不渲染定位按钮", () => {
    render(<QuoteChip quote={{ text: "只读引用", truncated: false }} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("只读引用")).toBeTruthy();
  });

  it("labels 覆盖定位与移除按钮名称", () => {
    render(
      <QuoteChip
        quote={{ text: "quoted", truncated: false }}
        onLocate={() => {}}
        onRemove={() => {}}
        labels={{ locate: (preview) => `Jump to ${preview}`, remove: "Remove quote" }}
      />,
    );
    expect(screen.getByRole("button", { name: "Jump to quoted" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Remove quote" })).toBeTruthy();
  });
});

describe("QuoteSelectionBar", () => {
  it("labels 覆盖按钮文字与 toolbar 名称；未提供 onQuote 时不渲染按钮", () => {
    const onQuote = vi.fn<() => void>();
    const { rerender } = render(
      <QuoteSelectionBar
        left={0}
        top={0}
        onQuote={onQuote}
        labels={{ quote: "Add to Chat", toolbar: "Quote actions" }}
      />,
    );
    expect(screen.getByRole("toolbar", { name: "Quote actions" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Add to Chat" }));
    expect(onQuote).toHaveBeenCalledTimes(1);

    rerender(<QuoteSelectionBar left={0} top={0} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

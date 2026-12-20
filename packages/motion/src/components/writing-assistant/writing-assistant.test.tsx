import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { WritingAssistant } from "../../index.js";

afterEach(cleanup);

describe("WritingAssistant", () => {
  it("点击建议芯片进入对话流、支持语音听写按钮切换以及重置新建对话", async () => {
    render(<WritingAssistant />);

    const dictateBtn = screen.getByRole("button", { name: "语音听写" });
    fireEvent.click(dictateBtn);
    expect(dictateBtn.getAttribute("aria-pressed")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "润色这封邮件" }));
    expect(await screen.findByText(/已修正两处措辞/)).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "新建对话" }));
    expect(screen.getByText("今天想写点什么？")).toBeDefined();
  });
});

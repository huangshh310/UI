import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FeedbackMemory, type MemoryRule } from "../../index.js";

const rules: MemoryRule[] = [
  { id: "voice", text: "Use first names", used: 12 },
  { id: "size", text: "Keep replies short", state: "new" },
];
const feedback = [
  { id: "a", text: "Too long", rule: "size" },
  { id: "b", text: "Say hello to Eva", rule: "voice" },
  { id: "c", text: "One paragraph please", rule: "size" },
];

afterEach(cleanup);
describe("FeedbackMemory", () => {
  it("限制可见反馈时，仍按完整历史计算规则证据，键盘可保留新规则", async () => {
    const user = userEvent.setup();
    render(<FeedbackMemory feedback={feedback} rules={rules} limit={2} />);
    const notes = screen.getByRole("list", { name: "Your feedback" });
    expect(within(notes).queryByText(/Too long/)).toBeNull();
    expect(screen.getByText("+1 earlier")).toBeTruthy();
    expect(screen.getByText("2 corrections")).toBeTruthy();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByText("Not used yet")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("2 rules kept");
    expect(screen.queryByRole("button", { name: "Forget" })).toBeNull();
  });
  it("忘记规则时保留关联原文，区分未采纳和仍在学习", async () => {
    const user = userEvent.setup();
    render(<FeedbackMemory feedback={[...feedback, { id: "d", text: "Be kind" }]} rules={rules} />);
    await user.click(screen.getByRole("button", { name: "Forget" }));
    expect(screen.queryByText("Keep replies short")).toBeNull();
    expect(screen.getAllByText(/not kept/)).toHaveLength(2);
    expect(screen.getByText(/still learning from it/)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toMatch(/Learning from 1 correction/);
    expect(screen.getByText("Used 12×")).toBeTruthy();
  });
  it("由调用方决定是否采纳，更新规则后使用新状态和最新用量", async () => {
    const user = userEvent.setup();
    const onKeep = vi.fn<(id: string) => void>(),
      onForget = vi.fn<(id: string) => void>();
    const { rerender } = render(
      <FeedbackMemory feedback={feedback} rules={rules} onKeep={onKeep} onForget={onForget} />,
    );
    await user.click(screen.getByRole("button", { name: "Keep" }));
    await user.click(screen.getByRole("button", { name: "Forget" }));
    expect(onKeep).toHaveBeenCalledWith("size");
    expect(onForget).toHaveBeenCalledWith("size");
    expect(screen.getByRole("status").textContent).toMatch(/1 new to review/);
    rerender(
      <FeedbackMemory
        feedback={feedback}
        rules={[{ id: "size", text: "Keep replies short", state: "kept", used: 2 }]}
        limit={0}
      />,
    );
    expect(screen.getByText("Used 2×")).toBeTruthy();
    expect(screen.getByText("+3 earlier")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

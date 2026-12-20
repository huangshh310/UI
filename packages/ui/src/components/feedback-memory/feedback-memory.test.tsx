/** FeedbackMemory 的行为规约。测试接缝：@matt-ui/ui 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FeedbackMemory, type FeedbackMemoryData, type MemoryRule } from "../../index.js";

const rules: MemoryRule[] = [
  { id: "voice", text: "Use first names", used: 12 },
  { id: "size", text: "Keep replies short", state: "new" },
];
const feedback = [
  { id: "a", text: "Too long", rule: "size" },
  { id: "b", text: "Say hello to Eva", rule: "voice" },
  { id: "c", text: "One paragraph please", rule: "size" },
];
const memory: FeedbackMemoryData = { feedback, rules };
const agent = { id: "writer", name: "Writer" };

afterEach(cleanup);
describe("FeedbackMemory", () => {
  it("限制可见反馈时仍按完整历史计算规则证据，读屏摘要包含待审核数", () => {
    render(<FeedbackMemory data={memory} agent={agent} limit={2} />);
    const notes = screen.getByRole("list", { name: "Your feedback" });
    expect(within(notes).queryByText(/Too long/)).toBeNull();
    expect(screen.getByText("+1 earlier")).toBeTruthy();
    expect(screen.getByRole("list", { name: "What Writer learned" })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("1 rule kept, 1 new to review");
    expect(screen.getByText("Used 12×")).toBeTruthy();
  });

  it("保留与忘记只回传规则 id；未提供回调时不渲染对应按钮", async () => {
    const user = userEvent.setup();
    const onKeep = vi.fn<(id: string) => void>();
    const onForget = vi.fn<(id: string) => void>();
    const { rerender } = render(
      <FeedbackMemory data={memory} onKeep={onKeep} onForget={onForget} />,
    );
    await user.click(screen.getByRole("button", { name: "Keep" }));
    await user.click(screen.getByRole("button", { name: "Forget" }));
    expect(onKeep).toHaveBeenCalledWith("size");
    expect(onForget).toHaveBeenCalledWith("size");
    expect(screen.getByText("Keep replies short")).toBeTruthy();

    rerender(<FeedbackMemory data={memory} onKeep={onKeep} />);
    expect(screen.queryByRole("button", { name: "Forget" })).toBeNull();
    rerender(<FeedbackMemory data={memory} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("New")).toBeTruthy();
  });

  it("规则被移除后关联反馈标为未采纳，未关联的反馈仍在学习", () => {
    render(
      <FeedbackMemory
        data={{ feedback: [...feedback, { id: "d", text: "Be kind" }], rules: [rules[0]!] }}
      />,
    );
    expect(screen.getAllByText(/not kept/)).toHaveLength(2);
    expect(screen.getByText(/still learning from it/)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toMatch(/Learning from 1 correction/);
  });

  it("通过 adapter 把自有接口数据转换为组件数据模型", () => {
    interface ApiMemory {
      notes: { key: string; body: string; ruleKey?: string }[];
      lessons: { key: string; summary: string; pending: boolean }[];
    }
    const response: ApiMemory = {
      notes: [{ key: "n1", body: "Shorter please", ruleKey: "l1" }],
      lessons: [{ key: "l1", summary: "Write short replies", pending: false }],
    };
    render(
      <FeedbackMemory
        data={response}
        adapter={(source: ApiMemory) => ({
          feedback: source.notes.map((n) => ({ id: n.key, text: n.body, rule: n.ruleKey })),
          rules: source.lessons.map((l) => ({
            id: l.key,
            text: l.summary,
            state: l.pending ? ("new" as const) : ("kept" as const),
          })),
        })}
      />,
    );
    expect(screen.getByText("Write short replies")).toBeTruthy();
    expect(screen.getByText(/became the rule: Write short replies/)).toBeTruthy();
  });

  it("空、加载、错误态由 status 驱动，错误态可重试，文案可经 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<FeedbackMemory labels={{ empty: "还没有反馈" }} />);
    expect(screen.getByText("还没有反馈")).toBeTruthy();

    rerender(<FeedbackMemory status="loading" data={memory} />);
    expect(screen.getByRole("region", { name: "Feedback memory" }).getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.queryByText("Keep replies short")).toBeNull();

    rerender(<FeedbackMemory status="error" error="服务不可用" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("服务不可用");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    rerender(
      <FeedbackMemory
        data={memory}
        agent={agent}
        onKeep={() => {}}
        labels={{
          title: "反馈记忆",
          keep: "保留",
          learnedHeading: (name) => `${name ?? "智能体"} 学到的规则`,
        }}
      />,
    );
    expect(screen.getByRole("region", { name: "反馈记忆" })).toBeTruthy();
    expect(screen.getByRole("list", { name: "Writer 学到的规则" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "保留" })).toBeTruthy();
  });
});

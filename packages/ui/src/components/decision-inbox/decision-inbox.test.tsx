import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DecisionInbox } from "../../index.js";
import type { DecisionInboxAnswers, DecisionInboxItem } from "../../index.js";

afterEach(cleanup);

const DECISIONS: DecisionInboxItem[] = [
  {
    id: "onboarding",
    question: "把新新手引导推送给全部用户？",
    agent: "增长助手",
    ago: "2 分钟前",
    context: "实验组激活率 +8%",
    options: [
      { id: "rollout", label: "全量上线", tone: "primary" },
      { id: "keep", label: "继续观察" },
    ],
  },
  {
    id: "figma",
    question: "为设计团队续费 Figma？",
    agent: "财务助手",
    ago: "12 分钟前",
    context: "12 席 · $1,800 / 年 · 5 天后续费",
    allowCustom: true,
    options: [
      { id: "renew", label: "续费", tone: "primary" },
      { id: "adjust", label: "调整席位" },
    ],
  },
];

describe("DecisionInbox", () => {
  it("渲染等待计数、问题、元信息与快捷答案", () => {
    render(<DecisionInbox data={DECISIONS} onDecide={() => {}} />);

    expect(screen.getByRole("region", { name: /^待你决定/ })).toBeTruthy();
    expect(screen.getByText("2 条等待你的输入")).toBeTruthy();
    expect(screen.getByText("把新新手引导推送给全部用户？")).toBeTruthy();
    expect(screen.getByText("增长助手 · 2 分钟前 · 实验组激活率 +8%")).toBeTruthy();
    expect(screen.getByRole("button", { name: "全量上线" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "调整席位" })).toBeTruthy();
  });

  it("点击答案后触发回调并闪现绿色确认，计数递减", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn<(decisionId: string, optionId: string) => void>();

    render(<DecisionInbox data={DECISIONS} onDecide={onDecide} />);
    await user.click(screen.getByRole("button", { name: "全量上线" }));

    expect(onDecide).toHaveBeenCalledWith("onboarding", "rollout");
    expect(screen.getByText("✓ 全量上线")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "继续观察" })).toBeNull();
    expect(screen.getByText("1 条等待你的输入")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("已选择：全量上线");
  });

  it("确认期间可撤回，撤回后行恢复为待答状态", async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn<(decisionId: string) => void>();

    render(<DecisionInbox data={DECISIONS} onDecide={() => {}} onUndo={onUndo} />);
    await user.click(screen.getByRole("button", { name: "全量上线" }));
    await user.click(screen.getByRole("button", { name: "撤回" }));

    expect(onUndo).toHaveBeenCalledWith("onboarding");
    expect(screen.getByRole("button", { name: "全量上线" })).toBeTruthy();
    expect(screen.getByText("2 条等待你的输入")).toBeTruthy();
    expect(screen.queryByText("✓ 全量上线")).toBeNull();
  });

  it("折叠完成后行从列表移除，全部答完进入空态", async () => {
    const user = userEvent.setup();
    render(<DecisionInbox data={DECISIONS} onDecide={() => {}} />);

    await user.click(screen.getByRole("button", { name: "全量上线" }));
    await waitFor(() => expect(screen.queryByText("把新新手引导推送给全部用户？")).toBeNull(), {
      timeout: 2500,
    });
    expect(screen.getByText("1 条等待你的输入")).toBeTruthy();
    expect(screen.getByText("为设计团队续费 Figma？")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "续费" }));
    await waitFor(() => expect(screen.getByText("全部处理完")).toBeTruthy(), { timeout: 2500 });
    expect(screen.getByText("没有待处理的决策")).toBeTruthy();
  });

  it("自定义回答入口展开输入框并回传文本", async () => {
    const user = userEvent.setup();
    const onCustomAnswer = vi.fn<(decisionId: string, text: string) => void>();

    render(<DecisionInbox data={DECISIONS} onCustomAnswer={onCustomAnswer} />);
    await user.click(screen.getByRole("button", { name: "自定义回答…" }));
    await user.type(screen.getByRole("textbox", { name: "自定义回答" }), "先砍到 8 席");
    await user.click(screen.getByRole("button", { name: "确定" }));

    expect(onCustomAnswer).toHaveBeenCalledWith("figma", "先砍到 8 席");
    expect(screen.getByText("✓ 自定义：先砍到 8 席")).toBeTruthy();
  });

  it("未提供业务回调时只读展示，不渲染答案、自定义回答与撤回入口", () => {
    render(<DecisionInbox data={DECISIONS} />);
    expect(screen.getByText("为设计团队续费 Figma？")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("通过 adapter 转换接口数据，文案可经 labels 覆盖", () => {
    interface Ticket {
      key: string;
      ask: string;
    }
    render(
      <DecisionInbox
        data={[{ key: "t1", ask: "Ship tonight?" }]}
        adapter={(rows: Ticket[]) =>
          rows.map((row) => ({
            id: row.key,
            question: row.ask,
            options: [{ id: "yes", label: "Yes" }],
          }))
        }
        onDecide={() => {}}
        labels={{ title: "Inbox", waiting: (count) => `${count} waiting` }}
      />,
    );
    expect(screen.getByRole("region", { name: /^Inbox/ })).toBeTruthy();
    expect(screen.getByText("1 waiting")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Yes" })).toBeTruthy();
  });

  it("空、加载与错误态保持计数行可见，错误态可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<DecisionInbox data={[]} labels={{ empty: "Inbox zero" }} />);
    expect(screen.getByText("Inbox zero")).toBeTruthy();
    expect(screen.getByText("没有待处理的决策")).toBeTruthy();

    rerender(<DecisionInbox status="loading" />);
    expect(screen.getByRole("region").getAttribute("aria-busy")).toBe("true");

    rerender(<DecisionInbox status="error" error="队列服务不可用" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("队列服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("回答集合支持受控：变更经 onAnswersChange 回传，传入空集合即重置", async () => {
    const user = userEvent.setup();
    const onAnswersChange = vi.fn<(answers: DecisionInboxAnswers) => void>();
    const { rerender } = render(
      <DecisionInbox
        data={DECISIONS}
        answers={{ onboarding: { optionId: "keep", label: "继续观察", phase: "confirming" } }}
        onAnswersChange={onAnswersChange}
        onDecide={() => {}}
      />,
    );
    expect(screen.getByText("✓ 继续观察")).toBeTruthy();
    expect(screen.getByText("1 条等待你的输入")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "续费" }));
    expect(onAnswersChange).toHaveBeenCalledWith({
      onboarding: { optionId: "keep", label: "继续观察", phase: "confirming" },
      figma: { optionId: "renew", label: "续费", phase: "confirming" },
    });
    expect(screen.getByRole("button", { name: "续费" })).toBeTruthy();

    rerender(
      <DecisionInbox
        data={DECISIONS}
        answers={{}}
        onAnswersChange={onAnswersChange}
        onDecide={() => {}}
      />,
    );
    expect(screen.getByText("2 条等待你的输入")).toBeTruthy();
  });
});

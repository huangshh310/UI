import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PromptHistory, type PromptTurn } from "../../index.js";

afterEach(cleanup);

const BRANCHED_TURNS: PromptTurn[] = [
  {
    id: "t1",
    prompt: "起草新版发布公告邮件",
    status: "done",
    files: ["launch-email.docx"],
    cost: 0.03,
    model: "Claude Opus 5.5",
  },
  {
    id: "t2",
    parent: "t1",
    prompt: "语气调整为更偏技术产品风格",
    status: "done",
    files: ["launch-email.docx", "changelog.md"],
    cost: 0.04,
    model: "Claude Opus 5.5",
  },
  {
    id: "t3",
    parent: "t2",
    prompt: "补充性能基准测试对比表",
    status: "stopped",
    cost: 0.01,
  },
  {
    id: "t4",
    parent: "t1",
    prompt: "语气改得更轻松活泼，增加首图建议",
    status: "done",
    files: ["launch-email.docx", "Email header.fig"],
    cost: 0.03,
    model: "GPT-5.5",
  },
  {
    id: "t5",
    parent: "t4",
    prompt: "精简开头段落并突出试用入口",
    status: "failed",
    cost: 0.02,
    model: "GPT-5.5",
  },
];

describe("PromptHistory", () => {
  it("渲染 Git 轨道、版本徽标、汇总统计，并支持行内编辑分支与切换回旧分支", () => {
    const edits: { id: string; text: string }[] = [];
    const opened: string[] = [];

    const { container } = render(
      <PromptHistory
        chat="发布公告邮件"
        turns={BRANCHED_TURNS}
        head="t5"
        onEdit={(turn, text) => edits.push({ id: turn.id, text })}
        onOpen={(turn) => opened.push(turn.id)}
      />,
    );

    expect(screen.getByText("Prompt History")).toBeTruthy();
    expect(screen.getByText("发布公告邮件")).toBeTruthy();
    expect(screen.getByText(/5 条提示/)).toBeTruthy();
    expect(screen.getByText(/2 个版本/)).toBeTruthy();
    expect(screen.getByText(/\$0\.13/)).toBeTruthy();
    expect(screen.getByText("v2")).toBeTruthy();
    expect(screen.getByText("失败")).toBeTruthy();

    const headRow = container.querySelector('[data-id="t5"]');
    expect(headRow?.getAttribute("aria-current")).toBe("step");
    expect(headRow?.getAttribute("data-live")).toBe("true");

    const oldBranchBtn = container.querySelector(
      '[data-id="t2"] button[data-slot="prompt-history-pill"]',
    );
    expect(oldBranchBtn).toBeTruthy();
    fireEvent.click(oldBranchBtn!);
    expect(opened).toEqual(["t3"]);

    const liveBtn = container.querySelector(
      '[data-id="t4"] button[data-slot="prompt-history-pill"]',
    );
    fireEvent.click(liveBtn!);
    const input = screen.getByLabelText("编辑提示词") as HTMLInputElement;
    const submitBtn = screen.getByLabelText("作为新版本发送") as HTMLButtonElement;
    expect(submitBtn.disabled).toBe(true);

    fireEvent.change(input, { target: { value: "改为极简克制风格并附上发布日程" } });
    expect(submitBtn.disabled).toBe(false);
    fireEvent.submit(input.closest("form")!);
    expect(edits).toEqual([{ id: "t4", text: "改为极简克制风格并附上发布日程" }]);
  });

  it("支持键盘方向键导航、Esc 退出编辑，以及 Classic 风格与空态渲染", () => {
    const { container, rerender } = render(
      <PromptHistory
        surface="classic"
        turns={BRANCHED_TURNS}
        head="t5"
        onEdit={() => {}}
        onOpen={() => {}}
      />,
    );

    const root = container.querySelector('[data-slot="prompt-history"]');
    expect(root?.getAttribute("data-surface")).toBe("classic");

    const headPill = container.querySelector(
      '[data-id="t5"] button[data-slot="prompt-history-pill"]',
    ) as HTMLButtonElement;
    const firstPill = container.querySelector(
      '[data-id="t1"] button[data-slot="prompt-history-pill"]',
    ) as HTMLButtonElement;
    headPill.focus();
    fireEvent.keyDown(headPill, { key: "Home" });
    expect(document.activeElement).toBe(firstPill);

    fireEvent.click(firstPill);
    const input = screen.getByLabelText("编辑提示词");
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByLabelText("编辑提示词")).toBeNull();

    rerender(<PromptHistory turns={[]} />);
    expect(screen.getByText("暂无提示词历史")).toBeTruthy();
  });

  it("支持扩展能力：分支筛选、关键词搜索、同父版本词级 Diff 对比、收藏与失败重试", () => {
    const retried: string[] = [];
    const pinned: string[] = [];

    const { container } = render(
      <PromptHistory
        turns={BRANCHED_TURNS}
        head="t5"
        searchable
        filterable
        comparable
        pinnedIds={["t4"]}
        onTogglePin={(turn) => pinned.push(turn.id)}
        onRetry={(turn) => retried.push(turn.id)}
        onOpen={() => {}}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "当前分支" }));
    expect(container.querySelector('[data-id="t2"]')).toBeNull();
    expect(container.querySelector('[data-id="t4"]')).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "全部" }));
    const searchInput = screen.getByLabelText("搜索提示词或文件");
    fireEvent.change(searchInput, { target: { value: "Email header.fig" } });
    expect(container.querySelectorAll('[data-slot="prompt-history-row"]').length).toBe(1);
    fireEvent.change(searchInput, { target: { value: "" } });

    fireEvent.click(screen.getByRole("button", { name: "对比版本" }));
    expect(screen.getByText("版本对比")).toBeTruthy();

    const retryBtn = container.querySelector('[data-id="t5"] [aria-label="重试该提示词"]');
    expect(retryBtn).toBeTruthy();
    fireEvent.click(retryBtn!);
    expect(retried).toEqual(["t5"]);

    fireEvent.click(screen.getAllByLabelText(/收藏/)[0]!);
    expect(pinned.length).toBe(1);
  });
});

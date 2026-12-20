/** SelfReviewLoop 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SelfReviewLoop, type SelfReviewLoopItem } from "../../index.js";

const ROUNDS: SelfReviewLoopItem[] = [
  { id: "r1", draft: "首稿 182 字", critique: "标题缺少价格信息", score: 58, phase: "done" },
  { id: "r2", draft: "二稿压缩为 120 字", critique: "语气过于正式", score: 74, phase: "done" },
  {
    id: "r3",
    draft: "三稿补充行动按钮",
    critique: "表达清晰且符合品牌语气",
    score: 91,
    phase: "done",
  },
];

interface CriticLog {
  attempts: {
    key: string;
    summary: string;
    feedback?: string;
    grade?: number;
    running?: boolean;
  }[];
}

afterEach(cleanup);

describe("SelfReviewLoop", () => {
  it("渲染各轮评语、增量得分并在达到阈值后显示通过状态", () => {
    render(<SelfReviewLoop data={ROUNDS} threshold={85} maxRounds={5} task="定价 v2 发布邮件" />);
    expect(screen.getByText("第 3 轮通过")).toBeDefined();
    expect(screen.getByText("+16")).toBeDefined();
    expect(screen.getByText("+17")).toBeDefined();
    expect(screen.getAllByText("91").length).toBeGreaterThanOrEqual(2);
  });

  it("通过 adapter 转换自有接口数据，进行中的轮次显示阶段文案", () => {
    const log: CriticLog = {
      attempts: [
        { key: "a", summary: "初稿", feedback: "缺少示例", grade: 60 },
        { key: "b", summary: "修订中", running: true },
      ],
    };
    render(
      <SelfReviewLoop
        data={log}
        adapter={(source: CriticLog) =>
          source.attempts.map((row) => ({
            id: row.key,
            draft: row.summary,
            critique: row.feedback,
            score: row.grade,
            phase: row.running ? "writing" : "done",
          }))
        }
      />,
    );
    expect(screen.getByText("缺少示例")).toBeDefined();
    expect(screen.getByText("正在起草第 2 稿…")).toBeDefined();
    expect(screen.getByText("第 2 轮 · 起草中")).toBeDefined();
  });

  it("空数据进入空态，标题保持可见，空态文案可经 labels 覆盖", () => {
    render(<SelfReviewLoop data={[]} title="发布邮件自检" labels={{ empty: "尚未开始迭代" }} />);
    expect(screen.getByText("发布邮件自检")).toBeDefined();
    expect(screen.getByText("尚未开始迭代")).toBeDefined();
    expect(screen.queryByRole("list", { name: "迭代轮次" })).toBeNull();
  });

  it("加载态标记 aria-busy，错误态展示错误并回调重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { container, rerender } = render(<SelfReviewLoop status="loading" />);
    expect(
      container.querySelector('[data-slot="self-review-loop"]')?.getAttribute("aria-busy"),
    ).toBe("true");

    rerender(<SelfReviewLoop status="error" error="评审服务超时" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("评审服务超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("提供 onRoundSelect 时轮次可点击并回调该轮数据，labels 覆盖状态与代理文案", async () => {
    const user = userEvent.setup();
    const onRoundSelect = vi.fn<(round: SelfReviewLoopItem, index: number) => void>();
    render(
      <SelfReviewLoop
        data={ROUNDS}
        onRoundSelect={onRoundSelect}
        labels={{
          writer: "Writer",
          roundList: "Rounds",
          statusPassed: (round) => `Passed at round ${round}`,
        }}
      />,
    );
    expect(screen.getByText("Writer")).toBeDefined();
    expect(screen.getByText("Passed at round 3")).toBeDefined();
    const list = screen.getByRole("list", { name: "Rounds" });
    await user.click(within(list).getByRole("button", { name: /语气过于正式/ }));
    expect(onRoundSelect).toHaveBeenCalledWith(ROUNDS[1], 1);
  });
});

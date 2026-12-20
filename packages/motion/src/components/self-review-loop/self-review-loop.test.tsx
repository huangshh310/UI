import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SelfReviewLoop, type ReviewRound } from "../../index.js";

const ROUNDS: ReviewRound[] = [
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

afterEach(cleanup);

describe("SelfReviewLoop", () => {
  it("渲染各轮评语、增量得分并在达到阈值后显示通过状态", () => {
    render(<SelfReviewLoop rounds={ROUNDS} threshold={85} maxRounds={5} task="定价 v2 发布邮件" />);
    expect(screen.getByText("第 3 轮通过")).toBeDefined();
    expect(screen.getByText("+16")).toBeDefined();
    expect(screen.getByText("+17")).toBeDefined();
    expect(screen.getAllByText("91").length).toBeGreaterThanOrEqual(2);
  });
});

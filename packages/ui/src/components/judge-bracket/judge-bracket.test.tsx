import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { JudgeBracket, type Contender, type JudgeVerdict } from "../../index.js";

const attempts: Contender[] = Array.from({ length: 16 }, (_, index) => ({
  id: `id-${index + 1}`,
  name: `方案${index + 1}`,
  meta: `耗时 ${index + 1} 秒`,
  output: `输出${index + 1}`,
}));
const four = attempts.slice(0, 4);
const complete: Record<string, JudgeVerdict> = {
  "0:0": { winner: "id-2", reason: "覆盖重试。" },
  "0:1": { winner: "id-3", reason: "没有副作用。" },
  "1:0": { winner: "id-3", scores: [0, 8], reason: "无需修改接口。" },
};

const answers = () => within(screen.getByRole("region", { name: "对决详情" }));

afterEach(cleanup);

describe("JudgeBracket", () => {
  it.each([2, 4, 8, 16])("按相邻顺序配对 %i 个方案，每轮将下方胜者送入下一轮", (count) => {
    const verdicts: Record<string, JudgeVerdict> = {};
    for (let round = 0; round < Math.log2(count); round++) {
      const size = 2 ** (round + 1);
      for (let match = 0; match < count / size; match++) {
        verdicts[`${round}:${match}`] = { winner: `id-${size * (match + 1)}` };
      }
    }
    render(<JudgeBracket data={{ contenders: attempts.slice(0, count), verdicts }} />);
    const matches = within(screen.getByRole("group")).getAllByRole("button");
    expect(matches).toHaveLength(count - 1);
    expect(screen.getByRole("button", { name: /方案1 方案2，?\s*.*获胜/ })).toBe(matches[0]);
    expect(answers().getByText(`输出${count / 2}`)).toBeTruthy();
    expect(answers().getByText(`输出${count}`)).toBeTruthy();
    expect(
      screen.getByRole("button", { name: new RegExp(`^决赛.*方案${count} 获胜`), pressed: true }),
    ).toBeTruthy();
    expect(screen.queryByRole("button", { name: /采用/ })).toBeNull();
  });

  it("忽略越级和无关裁决，直至对阵双方与获胜者匹配", () => {
    const picks: Contender[] = [];
    const pick = (winner: Contender) => picks.push(winner);
    const { rerender } = render(
      <JudgeBracket
        data={{ contenders: four, verdicts: { ...complete, "0:1": { winner: "id-1" } } }}

        onPick={pick}
      />,
    );
    expect(screen.getByText(/1\/3/)).toBeTruthy();
    expect(screen.queryByText("无需修改接口。")).toBeNull();
    expect(screen.queryByRole("button", { name: /采用/ })).toBeNull();
    rerender(
      <JudgeBracket
        data={{ contenders: four, verdicts: { ...complete, "1:0": { winner: "id-1" } } }}

        onPick={pick}
      />,
    );
    expect(screen.getByText(/2\/3/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /采用/ })).toBeNull();
    expect(picks).toEqual([]);
  });

  it("席位不全时可查看已晋级方案，完全空白的场次不可用", async () => {
    const { rerender } = render(<JudgeBracket data={{ contenders: four }} />);
    const final = screen.getByRole("button", { name: /^决赛/ });
    expect(final.hasAttribute("disabled")).toBe(true);
    rerender(<JudgeBracket data={{ contenders: four, verdicts: { "0:0": { winner: "id-2" } } }} />);
    await userEvent.click(final);
    expect(answers().getByText("输出2")).toBeTruthy();
    expect(answers().getByText("等待上一轮评审结果。")).toBeTruthy();
    rerender(<JudgeBracket data={{ contenders: four.slice(0, 3) }} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("status").textContent).toContain("2、4、8 或 16");
  });

  it("流式更新时保留手动查看的场次，再次打开或按 Esc 恢复跟随", async () => {
    const user = userEvent.setup();
    const { rerender } = render(
      <JudgeBracket data={{ contenders: four, judging: "0:0" }} judge="审查员" />,
    );
    expect(answers().getByText(/审查员正在评审/)).toBeTruthy();
    const second = screen.getByRole("button", { name: /方案3 方案4/ });
    await user.click(second);
    expect(answers().getByText("输出4")).toBeTruthy();
    await user.keyboard(" ");
    expect(answers().getByText("输出1")).toBeTruthy();
    await user.keyboard("{Enter}");
    rerender(<JudgeBracket data={{ contenders: four, verdicts: complete }} />);
    expect(answers().getByText("没有副作用。")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(answers().getByText("无需修改接口。")).toBeTruthy();
  });

  it("方向键只移动焦点，左右沿晋级关系进入下轮或回到首个来源", async () => {
    const user = userEvent.setup();
    render(<JudgeBracket data={{ contenders: four, verdicts: complete }} />);
    const [first, second, final] = screen.getAllByRole("button");
    await user.tab();
    expect(document.activeElement).toBe(first);
    await user.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(second);
    await user.keyboard("{ArrowRight}");
    expect(document.activeElement).toBe(final);
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(first);
    expect(answers().getByText("无需修改接口。")).toBeTruthy();
    await user.keyboard("{Enter}");
    expect(answers().getByText("覆盖重试。")).toBeTruthy();
  });

  it("只在决赛详情中提供采用操作，保留零分并传回原始方案对象", async () => {
    const ref = createRef<HTMLDivElement>();
    const picks: Contender[] = [];
    const onPick = (winner: Contender) => picks.push(winner);
    render(
      <JudgeBracket
        data={{ contenders: four, verdicts: complete }}
        ref={ref}
        className="comparison"

        onPick={onPick}
      />,
    );
    expect(ref.current?.classList.contains("comparison")).toBe(true);
    expect(answers().getByText("0.0")).toBeTruthy();
    expect(answers().getByText("耗时 3 秒")).toBeTruthy();
    await userEvent.click(answers().getByRole("button", { name: "采用方案3" }));
    expect(picks[0]).toBe(four[2]);
    await userEvent.click(screen.getByRole("button", { name: /方案1 方案2/ }));
    expect(screen.queryByRole("button", { name: /采用/ })).toBeNull();
  });

  it("adapter 把接口结构转换为对阵数据", () => {
    const source = {
      runs: [
        { run_id: "r1", label: "甲" },
        { run_id: "r2", label: "乙" },
      ],
      result: { winner_id: "r2" },
    };
    render(
      <JudgeBracket
        data={source}
        adapter={(src: typeof source) => ({
          contenders: src.runs.map((run) => ({ id: run.run_id, name: run.label })),
          verdicts: { "0:0": { winner: src.result.winner_id } },
        })}
      />,
    );
    expect(screen.getByText("乙 获胜")).toBeTruthy();
  });

  it("空数据进入空态；加载态 aria-busy；错误态可重试，标题保持可见", async () => {
    const onRetry = vi.fn<() => void>();
    const { container, rerender } = render(<JudgeBracket title="候选评审" />);
    expect(screen.getByText("暂无候选方案")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "候选评审" })).toBeTruthy();

    rerender(<JudgeBracket title="候选评审" status="loading" />);
    const root = container.querySelector('[data-slot="judge-bracket"]');
    expect(root?.getAttribute("aria-busy")).toBe("true");

    rerender(
      <JudgeBracket title="候选评审" status="error" error="评审服务超时" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("评审服务超时");
    await userEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("heading", { name: "候选评审" })).toBeTruthy();
  });

  it("labels 与 formatScore 覆盖内部文案和得分格式", () => {
    render(
      <JudgeBracket
        data={{ contenders: four, verdicts: complete }}
        onPick={() => undefined}
        formatScore={(score) => `${score} pts`}
        labels={{
          stage: (size) => (size === 2 ? "Final" : "Semi"),
          detail: "Match detail",
          pick: (name) => `Use ${name}`,
          champion: (name) => `${name} wins`,
        }}
      />,
    );
    const detail = within(screen.getByRole("region", { name: "Match detail" }));
    expect(detail.getByText("0 pts")).toBeTruthy();
    expect(detail.getByRole("button", { name: "Use 方案3" })).toBeTruthy();
    expect(screen.getByText("方案3 wins")).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Final/ })).toBeTruthy();
  });

  it("受控 selectedMatch：点击只回传场次键，查看场次由外部决定", async () => {
    const onSelectedMatchChange = vi.fn<(key: string | null) => void>();
    const { rerender } = render(
      <JudgeBracket
        data={{ contenders: four, verdicts: complete }}
        selectedMatch={null}
        onSelectedMatchChange={onSelectedMatchChange}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: /方案1 方案2/ }));
    expect(onSelectedMatchChange).toHaveBeenLastCalledWith("0:0");
    expect(answers().getByText("无需修改接口。")).toBeTruthy();

    rerender(
      <JudgeBracket
        data={{ contenders: four, verdicts: complete }}
        selectedMatch="0:1"
        onSelectedMatchChange={onSelectedMatchChange}
      />,
    );
    expect(answers().getByText("没有副作用。")).toBeTruthy();
  });

  it("defaultSelectedMatch 作为非受控初始查看场次", () => {
    render(
      <JudgeBracket data={{ contenders: four, verdicts: complete }} defaultSelectedMatch="0:0" />,
    );
    expect(answers().getByText("覆盖重试。")).toBeTruthy();
  });
});

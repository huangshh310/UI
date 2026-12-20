import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BeliefTrail, type BeliefTrailItem } from "../../index.js";

afterEach(cleanup);

const memo: BeliefTrailItem = {
  id: "memo",
  title: "审计备忘录",
  domain: "法务",
  note: "尚未签发报告",
  belief: 32,
};

describe("BeliefTrail", () => {
  it("按已读顺序计算变化，最后一份资料读完前不公布结论", () => {
    const last = { id: "report", title: "复核结果" };
    const view = render(<BeliefTrail prior={60} expected={2} data={[memo]} />);
    expect(screen.getByRole("status").textContent).toBe("阅读中 2/2");
    expect(screen.getByText("−28")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    view.rerender(<BeliefTrail data={[memo, last]} />);
    expect(screen.getByRole("status").textContent).toBe("阅读中 2/2");
    expect(screen.getByText("正在阅读")).toBeTruthy();
    view.rerender(
      <BeliefTrail data={[memo, { ...last, belief: 9 }]} labels={{ no: "暂缓", yes: "通过" }} />,
    );
    expect(screen.getByText("−23")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("暂缓 · 91%");
    expect(screen.getAllByRole("listitem")[0]?.textContent).toContain("尚未签发报告");
  });

  it("空列表不显示结论并进入空态，接近中点时保留待定，零和满分都是已读", () => {
    const view = render(<BeliefTrail data={[]} />);
    expect(screen.getByRole("status").textContent).toBe("等待资料");
    expect(screen.getByText("暂无资料")).toBeTruthy();
    for (const [belief, result] of [
      [52, "待定 · 52%"],
      [0, "否 · 100%"],
      [100, "是 · 100%"],
    ] as const) {
      view.rerender(<BeliefTrail data={[{ ...memo, belief }]} />);
      expect(screen.getByRole("status").textContent).toBe(result);
    }
  });

  it("支持 adapter 转换自有数据结构与 labels 覆盖", () => {
    interface RawEvidence {
      key: string;
      name: string;
      score: number;
      summary: string;
    }
    const raw: RawEvidence[] = [
      { key: "e1", name: "Policy memo", score: 84, summary: "Explicitly covered." },
    ];

    render(
      <BeliefTrail
        data={raw}
        adapter={(items) =>
          items.map((item) => ({
            id: item.key,
            title: item.name,
            belief: item.score,
            note: item.summary,
          }))
        }
        labels={{
          title: "Belief trail",
          no: "No",
          yes: "Yes",
          entryRead: "Read",
          conclusion: "Verdict",
          verdict: (answer, percent) => `${answer} (${percent}%)`,
        }}
      />,
    );

    expect(screen.getByText("Belief trail")).toBeTruthy();
    expect(screen.getByText("Policy memo")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Yes (84%)");
  });

  it("支持加载态、错误态与重试回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const view = render(
      <BeliefTrail status="loading" labels={{ loading: "正在同步证据" }} title="合规核验" />,
    );
    expect(screen.getByText("合规核验")).toBeTruthy();
    expect(screen.getByText("正在同步证据")).toBeTruthy();
    expect(view.container.querySelector('[aria-busy="true"]')).toBeTruthy();

    view.rerender(
      <BeliefTrail status="error" error="证据流读取失败" onRetry={onRetry} title="合规核验" />,
    );
    expect(screen.getByRole("alert").textContent).toContain("证据流读取失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("链接按阅读顺序聚焦，过滤非法地址并保留原文和提示", async () => {
    const user = userEvent.setup();
    const links = [
      "https://example.org/report",
      "javascript:alert(1)",
      "data:text/html,bad",
      "vbscript:bad",
      "/relative",
      "http://example.org/next",
    ];
    render(
      <BeliefTrail
        data={links.map((href, i) => ({ ...memo, id: String(i), href, title: `来源 ${i}` }))}
      />,
    );
    const [first, second] = screen.getAllByRole("link");
    await user.tab();
    expect(document.activeElement).toBe(first);
    await user.tab();
    expect(document.activeElement).toBe(second);
    expect(second?.getAttribute("href")).toBe(links.at(-1));
    expect(screen.getByText("来源 2").closest("li")?.title).toBe("来源 2 · 法务 · 尚未签发报告");
  });
});

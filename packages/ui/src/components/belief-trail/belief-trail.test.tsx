import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { BeliefTrail, type BeliefSource } from "../../index.js";

afterEach(cleanup);

const memo: BeliefSource = {
  id: "memo",
  title: "审计备忘录",
  domain: "法务",
  note: "尚未签发报告",
  belief: 32,
};

describe("BeliefTrail", () => {
  it("按已读顺序计算变化，最后一份资料读完前不公布结论", () => {
    const last = { id: "report", title: "复核结果" };
    const view = render(<BeliefTrail prior={60} expected={2} sources={[memo]} />);
    expect(screen.getByRole("status").textContent).toBe("阅读中 2/2");
    expect(screen.getByText("−28")).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    view.rerender(<BeliefTrail sources={[memo, last]} />);
    expect(screen.getByRole("status").textContent).toBe("阅读中 2/2");
    expect(screen.getByText("正在阅读")).toBeTruthy();
    view.rerender(
      <BeliefTrail sources={[memo, { ...last, belief: 9 }]} labels={{ no: "暂缓", yes: "通过" }} />,
    );
    expect(screen.getByText("−23")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("暂缓 · 91%");
    expect(screen.getAllByRole("listitem")[0]?.textContent).toContain("尚未签发报告");
  });
  it("空列表不显示结论，接近中点时保留待定，零和满分都是已读", () => {
    const view = render(<BeliefTrail sources={[]} />);
    expect(screen.getByRole("status").textContent).toBe("等待资料");
    for (const [belief, result] of [
      [52, "待定 · 52%"],
      [0, "否 · 100%"],
      [100, "是 · 100%"],
    ] as const) {
      view.rerender(<BeliefTrail sources={[{ ...memo, belief }]} />);
      expect(screen.getByRole("status").textContent).toBe(result);
    }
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
        sources={links.map((href, i) => ({ ...memo, id: String(i), href, title: `来源 ${i}` }))}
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

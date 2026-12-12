import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentBranches } from "../../index.js";

afterEach(cleanup);
const run = {
  autoPlay: false,
  duration: 20,
  window: 20,
  agents: [
    { id: "a", name: "主控", base: 100 },
    { id: "b", name: "检索", parent: "a", start: 2, summary: 25 },
    { id: "c", name: "分析", parent: "a", start: 2, summary: 50 },
    { id: "d", name: "审校", parent: "a", start: 14, end: 19 },
  ],
  tasks: [
    { id: "1", agent: "b", label: "阅读", start: 3, end: 7, tokens: 800 },
    { id: "2", agent: "c", label: "对比", start: 4, end: 12, tokens: 1000 },
  ],
};
const usage = (name: string) => screen.getByRole("meter", { name }).getAttribute("value");

describe("AgentBranches", () => {
  it("按进度累计消耗，主控只接收已完成分支的摘要", () => {
    render(<AgentBranches {...run} startAt={8} />);
    expect(usage("主控")).toBe("125");
    expect(usage("分析")).toBe("500");
    expect(screen.getByRole("button", { name: "检索，已完成" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /审校/ })).toBeNull();
    expect(screen.getAllByRole("button", { name: /检索/ })).toHaveLength(1);
  });
  it("汇合后复用轨道，超额保留实际用量", () => {
    render(<AgentBranches {...run} contextLimit={900} startAt={16} />);
    expect(usage("主控")).toBe("175");
    expect(screen.getByRole("meter", { name: "分析" }).getAttribute("aria-valuetext")).toMatch(
      /1,000.*超出/,
    );
    expect(screen.getByRole("button", { name: /审校/ }).style.top).toBe(
      screen.getByRole("button", { name: /检索/ }).style.top,
    );
  });
  it("同一分支支持键盘选中和取消，暂停时仍能查看", async () => {
    const user = userEvent.setup();
    render(<AgentBranches {...run} startAt={8} />);
    const button = screen.getByRole("button", { name: /分析/ });
    button.focus();
    await user.keyboard("{Enter}");
    expect(button.getAttribute("aria-pressed")).toBe("true");
    await user.keyboard(" ");
    expect(button.getAttribute("aria-pressed")).toBe("false");
  });
  it("不显示孤立任务，空数据没有播放入口", () => {
    render(<AgentBranches agents={[]} tasks={run.tasks} />);
    expect(screen.getByText("暂无运行记录")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

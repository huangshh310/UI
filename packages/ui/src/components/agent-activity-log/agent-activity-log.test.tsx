import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentActivityLog, type AgentActivityEntry } from "../../index.js";

afterEach(cleanup);

const question: AgentActivityEntry = {
  id: "q",
  kind: "ask",
  action: "发布构建？",
  quote: "检查已通过",
};

describe("AgentActivityLog", () => {
  it("从空日志切换到运行、失败与完成，保留原有分组顺序和可读时间", () => {
    const { rerender } = render(<AgentActivityLog entries={[]} empty="还没有记录" />);
    expect(screen.getByText("还没有记录")).toBeTruthy();
    const entries: AgentActivityEntry[] = [
      { id: "a", kind: "tool", action: "分配任务", group: "开发", at: 0 },
      { id: "b", kind: "edit", action: "更新文件", thread: "ui", agent: "ui", group: "开发" },
      { id: "c", kind: "test", action: "测试", status: "failed", group: "验证" },
      { id: "d", kind: "tool", action: "合并更改", merges: ["ui"], status: "running" },
    ];
    rerender(
      <AgentActivityLog
        entries={entries}
        task="发布"
        agents={[{ id: "ui", name: "前端" }]}
        formatTime={(date) => date.toISOString()}
      />,
    );
    expect(screen.getByRole("region", { name: /发布/ }).tabIndex).toBe(0);
    expect(screen.getByRole("status").textContent).toContain("运行中");
    expect(screen.getAllByText("开发")).toHaveLength(1);
    expect(screen.getAllByRole("listitem")[1]?.textContent).toContain("前端");
    expect(screen.getByText("失败")).toBeTruthy();
    expect(screen.getByText(new Date(0).toISOString()).getAttribute("datetime")).toBe(
      new Date(0).toISOString(),
    );
    rerender(<AgentActivityLog entries={[{ id: "done", kind: "done", action: "已完成" }]} />);
    expect(screen.getByRole("status").textContent).toContain("1 条");
  });

  it.each([
    ["批准", "approved", "已批准"],
    ["暂缓", "denied", "已暂缓"],
  ] as const)("键盘选择%s，由外部回写结果后移除选项", async (label, answer, result) => {
    const user = userEvent.setup();
    const received: string[] = [];
    const { rerender } = render(<AgentActivityLog entries={[question]} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("检查已通过")).toBeTruthy();
    const props = {
      onAnswer: (entry: AgentActivityEntry, value: string) => received.push(entry.id + value),
    };
    rerender(<AgentActivityLog entries={[question]} {...props} />);
    screen.getByRole("button", { name: label }).focus();
    await user.keyboard("{Enter}");
    expect(received).toEqual(["q" + answer]);
    rerender(<AgentActivityLog entries={[{ ...question, answer }]} {...props} />);
    expect(screen.getByText(result)).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("只允许 HTTP 和 HTTPS 资源打开新标签页，其他地址保留为文本", () => {
    const urls = [
      "https://example.org",
      "http://example.org",
      "javascript:alert(1)",
      "data:text/html,foo",
      "vbscript:foo",
      "//example.org",
    ];
    render(
      <AgentActivityLog
        entries={urls.map((href, i) => ({
          id: String(i),
          kind: "read",
          action: "查看",
          chip: { label: String(i), href },
        }))}
      />,
    );
    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual(["0", "1"]);
    expect(screen.getByText("5")).toBeTruthy();
    expect(screen.getByRole("link", { name: "0" }).getAttribute("rel")).toContain("noopener");
  });
});

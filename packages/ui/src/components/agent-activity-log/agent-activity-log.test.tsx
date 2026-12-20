import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentActivityLog,
  type AgentActivityAnswer,
  type AgentActivityEntry,
  type AgentActivityLogData,
} from "../../index.js";

afterEach(cleanup);

const question: AgentActivityEntry = {
  id: "q",
  kind: "ask",
  action: "发布构建？",
  quote: "检查已通过",
};

describe("AgentActivityLog", () => {
  it("从空日志切换到运行、失败与完成，保留原有分组顺序和可读时间", () => {
    const { rerender } = render(
      <AgentActivityLog data={{ entries: [] }} labels={{ empty: "还没有记录" }} />,
    );
    expect(screen.getByText("还没有记录")).toBeTruthy();

    const entries: AgentActivityEntry[] = [
      { id: "a", kind: "tool", action: "分配任务", group: "开发", at: 0 },
      { id: "b", kind: "edit", action: "更新文件", thread: "ui", agent: "ui", group: "开发" },
      { id: "c", kind: "test", action: "测试", status: "failed", group: "验证" },
      { id: "d", kind: "tool", action: "合并更改", merges: ["ui"], status: "running" },
    ];
    rerender(
      <AgentActivityLog
        data={{ entries, agents: [{ id: "ui", name: "前端" }] }}
        task="发布"
        formatDate={(date) => date.toISOString()}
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

    rerender(
      <AgentActivityLog data={{ entries: [{ id: "done", kind: "done", action: "已完成" }] }} />,
    );
    expect(screen.getByRole("status").textContent).toContain("1 条记录");
  });

  it("支持 adapter 转换任意业务结构并应用自定义 labels", () => {
    interface RawLog {
      run_steps: { step_id: string; text: string; owner: string }[];
    }
    const raw: RawLog = {
      run_steps: [{ step_id: "s1", text: "Executed migration", owner: "bot" }],
    };
    const adapter = (source: RawLog): AgentActivityLogData => ({
      agents: [{ id: "bot", name: "Deploy Bot" }],
      entries: source.run_steps.map((step) => ({
        id: step.step_id,
        kind: "tool",
        agent: step.owner,
        action: step.text,
      })),
    });

    render(
      <AgentActivityLog
        title="Pipeline Log"
        data={raw}
        adapter={adapter}
        labels={{ recordCount: (count) => `${count} events` }}
      />,
    );
    expect(screen.getByText("Pipeline Log")).toBeTruthy();
    expect(screen.getByText("Deploy Bot")).toBeTruthy();
    expect(screen.getByText("Executed migration")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("1 events");
  });

  it("在加载、空态与错误态下保持标题可见，并支持 onRetry 重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { container, rerender } = render(<AgentActivityLog title="发布日志" status="loading" />);
    expect(screen.getByText("发布日志")).toBeTruthy();
    expect(
      container.querySelector('[data-slot="agent-activity-log"]')?.getAttribute("aria-busy"),
    ).toBe("true");

    rerender(<AgentActivityLog title="发布日志" status="empty" />);
    expect(screen.getByText("发布日志")).toBeTruthy();
    expect(screen.getByText("暂无活动")).toBeTruthy();

    rerender(
      <AgentActivityLog title="发布日志" status="error" error="日志流断开" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("日志流断开");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["批准", "approved", "已批准"],
    ["暂缓", "denied", "已暂缓"],
  ] as const)("键盘选择%s，由外部回写结果后移除选项", async (label, answer, result) => {
    const user = userEvent.setup();
    const onAnswer = vi.fn<(entry: AgentActivityEntry, value: AgentActivityAnswer) => void>();
    const { rerender } = render(<AgentActivityLog data={{ entries: [question] }} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByText("检查已通过")).toBeTruthy();

    rerender(<AgentActivityLog data={{ entries: [question] }} onAnswer={onAnswer} />);
    screen.getByRole("button", { name: label }).focus();
    await user.keyboard("{Enter}");
    expect(onAnswer).toHaveBeenCalledWith(question, answer);

    rerender(
      <AgentActivityLog data={{ entries: [{ ...question, answer }] }} onAnswer={onAnswer} />,
    );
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
        data={{
          entries: urls.map((href, i) => ({
            id: String(i),
            kind: "read",
            action: "查看",
            chip: { label: String(i), href },
          })),
        }}
      />,
    );
    expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual(["0", "1"]);
    expect(screen.getByText("5")).toBeTruthy();
    expect(screen.getByRole("link", { name: "0" }).getAttribute("rel")).toContain("noopener");
  });
});

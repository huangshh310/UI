/// <reference lib="es2024.promise" />
import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { AgentRecap, type AgentRecapItem } from "../../index.js";

afterEach(cleanup);

const period = { since: new Date(0), until: 3600000, replay: 0, locale: "zh-CN" };
const events: AgentRecapItem[] = [
  { id: "late", kind: "needs", title: "上线支付页", at: 3400000 },
  { id: "sync", kind: "failed", title: "同步联系人", at: 2200000 },
  {
    id: "refund",
    kind: "needs",
    title: "退款申请",
    at: "1970-01-01T00:05:00Z",
    action: "批准",
    doneLabel: "已批准",
  },
  { id: "reply", kind: "done", title: "回复工单", at: new Date(600000), count: 38 },
];
const button = (name: string) => screen.getByRole("button", { name });
const heading = (name: string) => screen.getByRole("heading", { name });

describe("AgentRecap", () => {
  it("按时间呈现，每栏限额只影响卡片，处理与撤销保留原位和焦点", async () => {
    const user = userEvent.setup();
    const actions: string[] = [];
    render(
      <AgentRecap
        {...period}
        data={events}
        limit={1}
        onAction={(event, action) => {
          actions.push(`${event.id}-${action}`);
        }}
        onUndo={(event) => {
          actions.push(event.id);
        }}
      />,
    );
    expect(heading("待处理 2")).toBeTruthy();
    expect(screen.queryByText("上线支付页")).toBeNull();
    await user.tab();
    expect(document.activeElement).toBe(button("查看：退款申请"));
    await user.keyboard("{Enter}{Tab} ");
    expect(actions).toEqual(["refund-review", "refund-primary"]);
    expect(document.activeElement).toBe(button("撤销：退款申请"));
    expect(heading("待处理 1")).toBeTruthy();
    expect(heading("已完成 1")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("已批准：退款申请");
    await user.keyboard("{Enter}");
    expect(document.activeElement).toBe(button("批准：退款申请"));
    expect(actions.at(-1)).toBe("refund");
    expect(heading("待处理 2")).toBeTruthy();
  });

  it("异步重试防止重复执行，失败后可再次操作，其他卡片独立响应", async () => {
    const user = userEvent.setup();
    const { promise: job, reject: fail } = Promise.withResolvers<void>();
    let attempts = 0;
    render(
      <AgentRecap
        {...period}
        data={events}
        onAction={() => (++attempts === 1 ? job : undefined)}
        onUndo={() => {}}
        onRedo={() => {}}
      />,
    );
    await user.click(button("重试：同步联系人"));
    await user.keyboard("{Enter}");
    expect(attempts).toBe(1);
    await user.click(button("撤销：回复工单"));
    await act(async () => {
      fail(new Error("网络错误"));
    });
    expect(heading("失败 1")).toBeTruthy();
    expect(document.activeElement).toBe(button("重做：回复工单"));
    expect(screen.getByRole("status").textContent).toContain("失败");
    await user.click(button("重试：同步联系人"));
    expect(heading("失败 0")).toBeTruthy();
    expect(screen.getByText("已修复")).toBeTruthy();
  });

  it("已完成任务可撤销和重做，批量数量独立于任务数，空栏有文字说明", async () => {
    const user = userEvent.setup();
    const redone: string[] = [];
    render(
      <AgentRecap
        {...period}
        data={events.slice(3)}
        onUndo={() => {}}
        onRedo={(event) => {
          redone.push(event.id);
        }}
      />,
    );
    expect(screen.getByText("38")).toBeTruthy();
    expect(screen.getByText("暂无待处理任务")).toBeTruthy();
    await user.click(button("撤销：回复工单"));
    expect(heading("已完成 0")).toBeTruthy();
    await user.click(button("重做：回复工单"));
    expect(redone).toEqual(["reply"]);
    expect(heading("已完成 1")).toBeTruthy();
  });

  it("未提供对应回调时不渲染操作按钮，也不改变卡片状态", () => {
    render(<AgentRecap {...period} data={events} />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(heading("待处理 2")).toBeTruthy();
  });

  it("通过 adapter 转换自有事件结构，labels 与 formatDate 覆盖文案和时间", () => {
    interface LogRow {
      ref: string;
      ts: number;
      outcome: "ok" | "error";
      text: string;
    }
    render(
      <AgentRecap
        {...period}
        data={[{ ref: "a", ts: 1200000, outcome: "error", text: "Sync CRM" }] satisfies LogRow[]}
        adapter={(rows: LogRow[]) =>
          rows.map((row) => ({
            id: row.ref,
            at: row.ts,
            kind: row.outcome === "error" ? ("failed" as const) : ("done" as const),
            title: row.text,
          }))
        }
        onAction={() => {}}
        formatDate={(date) => `T+${date.getTime() / 60000}m`}
        labels={{ kind: { needs: "Needs", failed: "Failed", done: "Done" }, retryItem: "Rerun" }}
      />,
    );
    expect(heading("Failed 1")).toBeTruthy();
    expect(button("Rerun：Sync CRM")).toBeTruthy();
    expect(screen.getByText("T+20m")).toBeTruthy();
  });

  it("空、加载与错误态保留标题，错误态可重试", async () => {
    const user = userEvent.setup();
    let retried = 0;
    const { rerender } = render(<AgentRecap {...period} data={[]} />);
    expect(screen.getByText("离开期间没有智能体活动")).toBeTruthy();
    expect(heading("你离开期间")).toBeTruthy();

    rerender(<AgentRecap {...period} status="loading" />);
    expect(screen.getByRole("article").getAttribute("aria-busy")).toBe("true");

    rerender(
      <AgentRecap {...period} status="error" error="回顾服务不可用" onRetry={() => retried++} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("回顾服务不可用");
    await user.click(button("重试"));
    expect(retried).toBe(1);
  });
});

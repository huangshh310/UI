import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  CollaborationStream,
  type CollaborationStreamData,
  type StreamMessage,
} from "../../index.js";

const agents = [
  { id: "lead", name: "协调员" },
  { id: "dev", name: "开发者" },
];
const messages: StreamMessage[] = [
  { id: "intro", kind: "ask", from: "you", to: "lead", text: "发布新版本" },
  { id: "spawn", kind: "spawn", from: "lead", to: "dev", text: "准备发布" },
  {
    id: "share",
    kind: "share",
    from: "dev",
    to: "lead",
    text: "已构建",
    replyTo: "intro",
    details: {
      facts: [{ label: "状态", value: "成功" }],
      items: [{ label: "归档", detail: "两个文件" }],
    },
  },
];
const streamData: CollaborationStreamData = { agents, messages };

afterEach(cleanup);

describe("CollaborationStream", () => {
  it("筛选保留上下文，键盘选择消息后清除筛选，Esc 收起详情", async () => {
    const user = userEvent.setup();
    const selection: (string | null)[] = [];
    render(
      <CollaborationStream data={streamData} live onSelectedChange={(id) => selection.push(id)} />,
    );
    const log = screen.getByRole("log");
    expect(log.getAttribute("aria-live")).toBe("polite");
    const tabs = within(screen.getByRole("toolbar")).getAllByRole("button");
    await user.tab();
    await user.keyboard("{End}");
    expect(document.activeElement).toBe(tabs.at(-1));
    expect(tabs.at(-1)?.getAttribute("aria-pressed")).toBe("true");
    expect(log.children[0]?.getAttribute("data-dimmed")).toBe("true");
    await user.tab();
    await user.keyboard("{Home}{ArrowDown}{ArrowDown}{Enter}");
    expect(tabs[0]?.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("成功")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByText("两个文件")).toBeNull();
    expect(selection).toEqual(["share", null]);
  });

  it("受控选择仅通知调用方，引用跳回原消息", async () => {
    const user = userEvent.setup();
    const selected: (string | null)[] = [];
    const view = render(
      <CollaborationStream
        data={streamData}
        selected={null}
        onSelectedChange={(id) => selected.push(id)}
      />,
    );
    await user.click(screen.getByText("已构建"));
    expect(selected).toEqual(["share"]);
    expect(screen.queryByText("两个文件")).toBeNull();
    view.rerender(<CollaborationStream data={streamData} selected="share" />);
    expect(screen.getByText("两个文件")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /查看原消息/ }));
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: /你 发给 协调员.*发布新版本/ }),
    );
  });

  it("相邻回复省略引用，广播保留收件人，撤销受控筛选需等待外部更新", async () => {
    const user = userEvent.setup();
    const focus: (string | null)[] = [];
    render(
      <CollaborationStream
        data={{
          agents,
          messages: [
            ...messages,
            { id: "last", from: "lead", to: "all", text: "收到", kind: "reply", replyTo: "share" },
          ],
        }}
        focusAgent="dev"
        onFocusAgentChange={(id) => focus.push(id)}
      />,
    );
    expect(screen.getAllByRole("button", { name: /查看原消息/ })).toHaveLength(1);
    const tab = screen.getByRole("button", { name: "开发者" });
    await user.click(tab);
    expect(focus).toEqual([null]);
    expect(tab.getAttribute("aria-pressed")).toBe("true");
    expect(within(screen.getByRole("log")).getByText("所有人")).toBeTruthy();
  });

  it("支持 adapter 转换、defaultSelected、labels 与 formatDate 覆盖", () => {
    interface RawRun {
      members: { uid: string; title: string }[];
      events: { eid: string; actor: string; target: string; body: string; ts: number }[];
    }
    const raw: RawRun = {
      members: [{ uid: "bot", title: "Planner" }],
      events: [
        {
          eid: "e1",
          actor: "bot",
          target: "you",
          body: "Plan ready",
          ts: Date.UTC(2026, 6, 1, 9, 30),
        },
      ],
    };

    render(
      <CollaborationStream
        data={raw}
        adapter={(src) => ({
          agents: src.members.map((m) => ({ id: m.uid, name: m.title })),
          messages: src.events.map((e) => ({
            id: e.eid,
            from: e.actor,
            to: e.target,
            kind: "share",
            text: e.body,
            at: e.ts,
          })),
        })}
        defaultSelected="e1"
        live
        formatDate={() => "09:30"}
        labels={{ everyone: "All", self: "You", live: "Live", sentToPrefix: "To" }}
      />,
    );

    expect(screen.getByRole("button", { name: "All" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "You" })).toBeTruthy();
    expect(screen.getByText("Live")).toBeTruthy();
    expect(screen.getByText("09:30")).toBeTruthy();
    expect(screen.getByText("Plan ready")).toBeTruthy();
  });

  it("支持 empty / loading / error 状态与 onRetry，且保持顶部工具栏可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(<CollaborationStream title="协作日志" />);
    expect(screen.getByRole("toolbar", { name: "协作日志" })).toBeTruthy();
    expect(screen.getByText("暂无数据")).toBeTruthy();

    rerender(
      <CollaborationStream title="协作日志" status="loading" labels={{ loading: "同步对话流" }} />,
    );
    expect(screen.getByRole("toolbar", { name: "协作日志" })).toBeTruthy();
    expect(screen.getByText("同步对话流")).toBeTruthy();

    rerender(
      <CollaborationStream
        title="协作日志"
        status="error"
        error="无法连接协作会话"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("toolbar", { name: "协作日志" })).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toContain("无法连接协作会话");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

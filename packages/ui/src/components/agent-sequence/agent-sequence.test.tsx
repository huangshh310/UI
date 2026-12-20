import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentSequence,
  type AgentSequenceData,
  type SeqMessage,
  type SeqParticipant,
} from "../../index.js";

afterEach(cleanup);

const participants: SeqParticipant[] = [
  { id: "p", name: "用户", kind: "person" },
  { id: "a", name: "协调员", model: "Opus" },
  { id: "t", name: "部署", kind: "tool" },
];

const messages: SeqMessage[] = [
  { id: "ask", from: "p", to: "a", label: "上线", at: 0 },
  { id: "think", from: "a", to: "a", label: "检查变更", at: 1000 },
  { id: "build", from: "a", to: "t", label: "构建", at: 2000, frame: "重试" },
  {
    id: "err",
    from: "t",
    to: "a",
    label: "测试失败",
    kind: "reply",
    replyTo: "build",
    status: "failed",
    detail: "超时",
    at: 20000,
    frame: "重试",
  },
];

interface RawTracePayload {
  actors: { key: string; title: string; role: SeqParticipant["kind"] }[];
  events: { uid: string; src: string; dst: string; summary: string; ts: number }[];
}

const button = (name: RegExp) => screen.getByRole("button", { name });

describe("AgentSequence", () => {
  it("按顺序移动消息焦点，Tab 双向切换，Escape 关闭并归还焦点", async () => {
    const user = userEvent.setup();
    const changes: (string | null)[] = [];
    render(
      <AgentSequence
        data={{ participants, messages }}
        onSelect={(message) => changes.push(message?.id ?? null)}
      />,
    );
    await user.tab();
    expect(document.activeElement).toBe(button(/^用户$/));
    await user.keyboard("{Tab}{Tab}{Tab}");
    expect(document.activeElement).toBe(button(/用户.*协调员.*0:00 上线/));
    await user.keyboard("{End}{Enter}");
    const card = screen.getByRole("dialog", { name: /测试失败/ });
    expect(card.textContent).toContain("超时");
    expect(card.textContent).toContain("18 秒");
    await user.tab();
    expect(document.activeElement).toBe(within(card).getByRole("button", { name: "关闭" }));
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(button(/部署.*协调员.*测试失败/));
    await user.tab();
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(button(/部署.*协调员.*测试失败/));
    await user.keyboard("{Home}{ArrowDown} ");
    expect(screen.getByRole("dialog").textContent).toContain("备注");
    await user.keyboard(" ");
    expect(changes).toEqual(["err", null, "think", null]);
  });

  it("通过 adapter 转换自有追踪数据结构，并支持自定义文案", () => {
    const raw: RawTracePayload = {
      actors: [
        { key: "u", title: "Owner", role: "person" },
        { key: "bot", title: "Planner", role: "agent" },
      ],
      events: [{ uid: "e1", src: "u", dst: "bot", summary: "Ship v2", ts: 0 }],
    };
    render(
      <AgentSequence
        title="Trace"
        data={raw}
        adapter={(source: RawTracePayload): AgentSequenceData => ({
          participants: source.actors.map((a) => ({ id: a.key, name: a.title, kind: a.role })),
          messages: source.events.map((e) => ({
            id: e.uid,
            from: e.src,
            to: e.dst,
            label: e.summary,
            at: e.ts,
          })),
        })}
        labels={{ messageCount: (c) => `${c} msgs`, workingCount: (c) => `${c} active` }}
      />,
    );
    expect(screen.getByText("1 msgs")).toBeTruthy();
    expect(screen.getByText("1 active")).toBeTruthy();
    expect(button(/Owner.*Planner.*Ship v2/)).toBeTruthy();
  });

  it("缺失数据时进入空态，加载与错误态保持标题可见并支持重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const view = render(<AgentSequence title="发布追踪" labels={{ empty: "暂无时序记录" }} />);
    expect(screen.getByText("发布追踪")).toBeTruthy();
    expect(screen.getByText("暂无时序记录")).toBeTruthy();

    view.rerender(<AgentSequence title="发布追踪" status="loading" />);
    const root = screen.getByText("发布追踪").closest('[data-slot="agent-sequence"]');
    expect(root?.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("加载中")).toBeTruthy();

    view.rerender(
      <AgentSequence title="发布追踪" status="error" error="追踪服务超时" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("追踪服务超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持受控 selectedId 与 onSelectedIdChange", async () => {
    const user = userEvent.setup();
    const onSelectedIdChange = vi.fn<(id: string | null) => void>();
    const view = render(
      <AgentSequence
        data={{ participants, messages }}
        selectedId="err"
        onSelectedIdChange={onSelectedIdChange}
      />,
    );
    expect(screen.getByRole("dialog", { name: /测试失败/ })).toBeTruthy();
    await user.click(button(/协调员.*部署.*构建/));
    expect(onSelectedIdChange).toHaveBeenCalledWith("build");
    expect(screen.getByRole("dialog", { name: /测试失败/ })).toBeTruthy();

    view.rerender(
      <AgentSequence
        data={{ participants, messages }}
        selectedId={null}
        onSelectedIdChange={onSelectedIdChange}
      />,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("收到回复后更新活动、耗时和播报，统计排除自调用", async () => {
    const user = userEvent.setup();
    const view = render(
      <AgentSequence title="发布" data={{ participants, messages: messages.slice(0, 3) }} />,
    );
    expect(screen.getByText("2 项进行中")).toBeTruthy();
    await user.click(button(/协调员.*部署.*构建/));
    expect(screen.getByRole("dialog").textContent).toContain("等待回复");
    view.rerender(<AgentSequence title="发布" data={{ participants, messages }} running={false} />);
    expect(screen.getByRole("dialog").textContent).toContain("18 秒");
    expect(screen.getByText("1 项失败")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("测试失败");
    await user.click(button(/^协调员$/));
    const dialog = screen.getByRole("dialog", { name: "协调员" });
    expect(dialog.textContent).toContain("Opus");
    expect(dialog.textContent).toContain("任务1");
    await user.click(document.body);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("省略未知参与者，保留孤立回复、空标签、非法时间、负数与跨小时时间", () => {
    const rows: SeqMessage[] = [
      { ...messages[0]!, from: "absent" },
      { ...messages[1]!, at: -1, label: "" },
      { ...messages[2]!, at: NaN },
      { ...messages[3]!, replyTo: "missing", at: 3725000 },
    ];
    const view = render(<AgentSequence data={{ participants, messages: rows }} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(button(/协调员.*0:00/)).toBeTruthy();
    expect(button(/构建/).textContent).not.toContain("NaN");
    expect(button(/1:02:05 测试失败/)).toBeTruthy();
    view.rerender(
      <AgentSequence
        data={{ participants, messages: rows }}
        times={false}
        formatTime={(ms) => `${ms}ms`}
      />,
    );
    expect(screen.queryByText("3725000ms")).toBeNull();
    expect(button(/3725000ms 测试失败/)).toBeTruthy();
  });

  it("移除选中的消息后关闭详情，等待人工处理的状态可读", async () => {
    const user = userEvent.setup();
    const waiting: SeqMessage = {
      id: "auth",
      from: "a",
      to: "p",
      label: "批准",
      status: "waiting",
    };
    const view = render(<AgentSequence data={{ participants, messages: [waiting] }} />);
    await user.click(button(/批准.*等待确认/));
    expect(screen.getByRole("dialog").textContent).toContain("等待确认");
    view.rerender(<AgentSequence data={{ participants, messages: [] }} />);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.queryByRole("listitem")).toBeNull();
  });
});

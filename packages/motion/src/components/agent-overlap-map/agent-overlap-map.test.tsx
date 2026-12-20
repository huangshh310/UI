import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  AgentOverlapMap,
  type AgentOverlapMapData,
  type OverlapConflict,
  type OverlapPerson,
} from "../../index.js";

afterEach(cleanup);

const people: OverlapPerson[] = [
  { id: "priya", name: "🦊 Kit Nair", note: "定价页与套餐席位上限" },
  { id: "lena", name: "Lena Vogel", note: "账单邮件模板" },
  { id: "jonas", name: "Jonas Weber", note: "引导流程" },
];

const conflicts: OverlapConflict[] = [
  {
    id: "c1",
    label: "配置冲突",
    title: "Kit 的智能体把 Pro 席位调高到 50，而 Lena 的邮件仍写 25",
    severity: "high",
    sides: [
      { personId: "priya", agentName: "Claude Code", harness: "claude" },
      { personId: "priya", agentName: "Claude Code", harness: "claude" },
      { personId: "lena", agentName: "Codex", harness: "codex" },
      { personId: "ghost", agentName: "Unknown" },
    ],
  },
  {
    id: "c2",
    label: "重复实现",
    title: "Lena 的第二个智能体也在修改同一套邮件模板",
    severity: "medium",
    sides: [
      { personId: "lena", agentName: "Gemini CLI", harness: "gemini" },
      { personId: "priya", agentName: "Claude Code", harness: "claude" },
    ],
  },
  {
    id: "invalid",
    label: "无效项",
    title: "所有成员都不在列表中",
    severity: "low",
    sides: [{ personId: "missing", agentName: "Bot" }],
  },
];

const fixture: AgentOverlapMapData = { people, conflicts };

interface RawOverlapReport {
  members: { uid: string; fullName: string; focus?: string }[];
  overlaps: {
    code: string;
    tag: string;
    detail: string;
    level: "high" | "medium" | "low";
    participants: { memberId: string; bot: string }[];
  }[];
}

describe("AgentOverlapMap", () => {
  it("过滤未知成员并去重同冲突中的重复智能体，同一人的两个智能体分开展示且列出同步成员", () => {
    render(<AgentOverlapMap data={fixture} title="冲突图谱" />);
    expect(screen.getByRole("heading", { name: "冲突图谱" })).toBeTruthy();
    expect(screen.getByText("2")).toBeTruthy();
    expect(screen.queryByText("无效项")).toBeNull();
    expect(screen.getByRole("button", { name: /^Kit.*Claude Code/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Lena.*Codex/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Lena.*Gemini CLI/ })).toBeTruthy();
    expect(screen.getByText(/Jonas.*已同步/)).toBeTruthy();
  });

  it("支持通过 adapter 转换自有接口数据", () => {
    const raw: RawOverlapReport = {
      members: [
        { uid: "u1", fullName: "Ada Lin", focus: "API" },
        { uid: "u2", fullName: "Bob Xu", focus: "SDK" },
      ],
      overlaps: [
        {
          code: "ov1",
          tag: "契约冲突",
          detail: "双方同时调整了返回字段类型",
          level: "high",
          participants: [
            { memberId: "u1", bot: "Codex" },
            { memberId: "u2", bot: "Claude Code" },
          ],
        },
      ],
    };
    render(
      <AgentOverlapMap
        title="仓库冲突检测"
        data={raw}
        adapter={(source: RawOverlapReport): AgentOverlapMapData => ({
          people: source.members.map((m) => ({ id: m.uid, name: m.fullName, note: m.focus })),
          conflicts: source.overlaps.map((o) => ({
            id: o.code,
            label: o.tag,
            title: o.detail,
            severity: o.level,
            sides: o.participants.map((p) => ({ personId: p.memberId, agentName: p.bot })),
          })),
        })}
      />,
    );
    expect(screen.getByRole("button", { name: /^契约冲突/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Ada.*Codex/ })).toBeTruthy();
  });

  it("缺省数据进入空态，支持 loading/error 状态与重试回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <AgentOverlapMap title="冲突图谱" labels={{ empty: "暂无成员与冲突数据" }} />,
    );
    expect(screen.getByRole("heading", { name: "冲突图谱" })).toBeTruthy();
    expect(screen.getByText("暂无成员与冲突数据")).toBeTruthy();

    rerender(<AgentOverlapMap title="冲突图谱" status="loading" />);
    expect(screen.getByRole("heading", { name: "冲突图谱" })).toBeTruthy();
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(
      <AgentOverlapMap title="冲突图谱" status="error" error="分析服务超时" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("分析服务超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("点击冲突与智能体可打开详情并触发回调，按 Escape 关闭并还原焦点", async () => {
    const user = userEvent.setup();
    const onSelectConflict = vi.fn<(id: string | null) => void>();
    const onSelectPerson = vi.fn<(id: string | null) => void>();
    const onHighlightConflict = vi.fn<(id: string | null) => void>();

    render(
      <AgentOverlapMap
        data={fixture}
        onSelectConflict={onSelectConflict}
        onSelectPerson={onSelectPerson}
        onHighlightConflict={onHighlightConflict}
      />,
    );

    const conflictBtn = screen.getByRole("button", { name: /^配置冲突/ });
    await user.click(conflictBtn);
    expect(onSelectConflict).toHaveBeenCalledWith("c1");
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(/Pro 席位调高到 50/)).toBeTruthy();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onSelectConflict).toHaveBeenLastCalledWith(null);
    expect(document.activeElement).toBe(conflictBtn);

    const agentBtn = screen.getByRole("button", { name: /^Kit.*Claude Code/ });
    await user.click(agentBtn);
    expect(onSelectPerson).toHaveBeenCalledWith("priya");
    expect(screen.getByText("定价页与套餐席位上限")).toBeTruthy();
    expect(screen.getByText("🦊 Kit Nair")).toBeTruthy();
  });

  it("支持受控选中、labels 与 formatValue 覆盖", async () => {
    const user = userEvent.setup();
    const onSelectConflict = vi.fn<(id: string | null) => void>();
    const { rerender } = render(
      <AgentOverlapMap
        data={fixture}
        selectedConflictId="c1"
        onSelectConflict={onSelectConflict}
        formatValue={(v) => `${v}项`}
        labels={{ severityHigh: "高优先级" }}
      />,
    );
    expect(screen.getByText("2项")).toBeTruthy();
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("高优先级")).toBeTruthy();

    await user.keyboard("{Escape}");
    expect(onSelectConflict).toHaveBeenCalledWith(null);
    expect(screen.getByRole("dialog")).toBeTruthy();

    rerender(
      <AgentOverlapMap
        data={fixture}
        selectedConflictId={null}
        onSelectConflict={onSelectConflict}
      />,
    );
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("有成员但无冲突时展示同步状态且不显示图例", () => {
    render(<AgentOverlapMap data={{ people, conflicts: [] }} />);
    expect(screen.getByText(/当前无重叠冲突/)).toBeTruthy();
    expect(screen.queryByText("需决策")).toBeNull();
  });
});

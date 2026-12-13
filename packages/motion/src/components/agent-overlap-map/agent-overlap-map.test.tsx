import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentOverlapMap, type OverlapConflict, type OverlapPerson } from "../../index.js";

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

describe("AgentOverlapMap", () => {
  it("过滤未知成员并去重同冲突中的重复智能体，同一人的两个智能体分开展示且列出同步成员", () => {
    render(<AgentOverlapMap people={people} conflicts={conflicts} title="冲突图谱" />);
    expect(screen.getByText("冲突图谱")).toBeTruthy();
    expect(screen.getByText("2")).toBeTruthy();
    expect(screen.queryByText("无效项")).toBeNull();
    expect(screen.getByRole("button", { name: /^Kit.*Claude Code/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Lena.*Codex/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^Lena.*Gemini CLI/ })).toBeTruthy();
    expect(screen.getByText(/Jonas.*已同步/)).toBeTruthy();
  });

  it("点击冲突与智能体可打开详情并触发回调，按 Escape 关闭并还原焦点", async () => {
    const user = userEvent.setup();
    const onSelectConflict = vi.fn<(id: string | null) => void>();
    const onSelectPerson = vi.fn<(id: string | null) => void>();
    const onHighlightConflict = vi.fn<(id: string | null) => void>();

    render(
      <AgentOverlapMap
        people={people}
        conflicts={conflicts}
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

  it("无冲突时展示同步空状态且不显示图例", () => {
    render(<AgentOverlapMap people={people} conflicts={[]} />);
    expect(screen.getByText(/当前无重叠冲突/)).toBeTruthy();
    expect(screen.queryByText("需决策")).toBeNull();
  });
});

/**
 * TeamMembersBlock 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  TeamMembersBlock,
  type TeamMemberInvitePayload,
  type TeamMemberItem,
  type TeamRoleOption,
} from "../../index.js";

afterEach(cleanup);

const MEMBERS: TeamMemberItem[] = [
  { id: "u1", name: "Ada", email: "ada@test.dev", role: "admin", status: "online" },
  { id: "u2", name: "Bob", email: "bob@test.dev", role: "dev", status: "busy" },
  { id: "u3", name: "Cyd", email: "cyd@test.dev", role: "dev" },
];

const ROLES: TeamRoleOption[] = [
  { value: "admin", label: "管理员", badge: "soft" },
  { value: "dev", label: "开发" },
];

const memberList = () =>
  within(document.querySelector<HTMLElement>('[data-slot="team-members-list"]')!);

describe("TeamMembersBlock", () => {
  it("渲染使用者提供的成员与角色，未提供回调时不渲染邀请、改角色与移除入口", () => {
    render(<TeamMembersBlock data={MEMBERS} roles={ROLES} />);
    expect(memberList().getByText("Ada")).toBeTruthy();
    expect(screen.getAllByText("开发").length).toBeGreaterThan(0);
    expect(screen.getByText("3 人")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "邀请成员" })).toBeNull();
    expect(screen.queryByRole("button", { name: "移除 Ada" })).toBeNull();
    expect(screen.queryByLabelText("切换 Ada 的角色")).toBeNull();
  });

  it("经 adapter 转换后端结构", () => {
    const source = { users: [{ uid: "x", full: "Zed", mail: "zed@test.dev", group: "ops" }] };
    render(
      <TeamMembersBlock
        data={source}
        adapter={(res) =>
          res.users.map((u) => ({ id: u.uid, name: u.full, email: u.mail, role: u.group }))
        }
      />,
    );
    expect(memberList().getByText("Zed")).toBeTruthy();
    expect(screen.getByRole("button", { name: /ops/ })).toBeTruthy();
  });

  it("空、加载与错误态，错误态重试回调，标题保持可见", async () => {
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<TeamMembersBlock data={[]} title="成员" />);
    expect(screen.getByText("暂无团队成员")).toBeTruthy();

    rerender(<TeamMembersBlock status="loading" title="成员" />);
    expect(document.querySelector('[aria-busy="true"]')).toBeTruthy();
    expect(screen.getByText("成员")).toBeTruthy();

    rerender(<TeamMembersBlock status="error" error="服务异常" onRetry={onRetry} title="成员" />);
    expect(screen.getByRole("alert").textContent).toContain("服务异常");
    await userEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("搜索与角色筛选可受控并回调，无结果时可重置", async () => {
    const onQueryChange = vi.fn<(query: string) => void>();
    const onRoleFilterChange = vi.fn<(role: string | null) => void>();
    const { rerender } = render(
      <TeamMembersBlock
        data={MEMBERS}
        roles={ROLES}
        query="bob"
        onQueryChange={onQueryChange}
        onRoleFilterChange={onRoleFilterChange}
      />,
    );
    expect(memberList().queryByText("Ada")).toBeNull();
    expect(memberList().getByText("Bob")).toBeTruthy();

    await userEvent.type(screen.getByLabelText("搜索团队成员"), "x");
    expect(onQueryChange).toHaveBeenLastCalledWith("bobx");

    await userEvent.click(screen.getByRole("button", { name: /管理员/ }));
    expect(onRoleFilterChange).toHaveBeenLastCalledWith("admin");
    expect(screen.getByText("没有匹配的团队成员")).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "重置筛选" }));
    expect(onQueryChange).toHaveBeenLastCalledWith("");
    expect(onRoleFilterChange).toHaveBeenLastCalledWith(null);

    rerender(<TeamMembersBlock data={MEMBERS} roles={ROLES} query="" />);
    expect(memberList().getByText("Ada")).toBeTruthy();
  });

  it("邀请只回调载荷，不在内部追加成员；移除回调成员 id", async () => {
    const user = userEvent.setup();
    const onInvite = vi.fn<(payload: TeamMemberInvitePayload) => void>();
    const onRemove = vi.fn<(id: string) => void>();
    render(
      <TeamMembersBlock
        data={MEMBERS}
        roles={ROLES}
        maxSeats={10}
        onInvite={onInvite}
        onRemove={onRemove}
      />,
    );
    expect(screen.getByText("3 / 10 席")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "邀请成员" }));
    await user.type(screen.getByLabelText("成员姓名"), "Eve");
    await user.type(screen.getByLabelText("成员邮箱"), "eve@test.dev");
    await user.click(screen.getByRole("button", { name: "发送邀请" }));
    expect(onInvite).toHaveBeenCalledWith({ name: "Eve", email: "eve@test.dev", role: "admin" });
    expect(screen.queryByText("Eve")).toBeNull();

    await user.click(screen.getByRole("button", { name: "移除 Bob" }));
    expect(onRemove).toHaveBeenCalledWith("u2");
    expect(memberList().getByText("Bob")).toBeTruthy();
  });

  it("labels 覆盖内部文案", () => {
    render(
      <TeamMembersBlock
        data={MEMBERS}
        onInvite={() => {}}
        labels={{ invite: "Invite", memberCount: (n) => `${n} members`, allRoles: "All" }}
      />,
    );
    expect(screen.getByRole("button", { name: "Invite" })).toBeTruthy();
    expect(screen.getByText("3 members")).toBeTruthy();
    expect(screen.getByRole("button", { name: /All/ })).toBeTruthy();
  });
});

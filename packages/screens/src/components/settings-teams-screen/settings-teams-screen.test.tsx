import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SettingsTeamsScreen,
  type AppShellData,
  type SettingsTeamsCreateTeamPayload,
  type SettingsTeamsInvitePayload,
  type SettingsTeamsScreenData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_TEAMS_DATA: SettingsTeamsScreenData = {
  title: "成员与团队设置",
  subtitle: "管理席位配额、成员角色权限以及部门团队分组。",
  activeSettingsSection: "teams",
  settingsSections: [
    { id: "billing", label: "账单与配额", group: "工作区" },
    { id: "teams", label: "成员与团队", group: "工作区", badge: "18" },
    { id: "models", label: "模型配置", group: "工作区" },
    { id: "security", label: "安全与访问", group: "安全" },
  ],
  seatSummary: {
    used: 18,
    total: 25,
    pendingInvites: 2,
    planName: "企业版",
    renewDate: "2026-06-01",
  },
  members: [
    {
      id: "m-1",
      name: "陈思远",
      email: "siyuan@nova.example",
      role: "owner",
      plan: "企业版",
      usageLabel: "14,200 次调用",
      usagePercent: 72,
      status: "active",
    },
    {
      id: "m-2",
      name: "林知秋",
      email: "zhiqiu@nova.example",
      role: "admin",
      plan: "企业版",
      usageLabel: "9,450 次调用",
      usagePercent: 48,
      status: "active",
    },
    {
      id: "m-3",
      name: "周明轩",
      email: "mingxuan@nova.example",
      role: "member",
      plan: "企业版",
      usageLabel: "3,120 次调用",
      usagePercent: 18,
      status: "invited",
    },
  ],
  teams: [
    {
      id: "t-eng",
      name: "平台研发组",
      description: "负责核心推理网关与多端工作台研发。",
      memberCount: 10,
      leadName: "陈思远",
      monthlyQuotaLabel: "50 万次/月",
      tag: "核心",
    },
    {
      id: "t-design",
      name: "交互设计组",
      description: "维护设计系统与工作流原型。",
      memberCount: 5,
      leadName: "林知秋",
      monthlyQuotaLabel: "15 万次/月",
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "settings", label: "系统设置" }],
};

describe("SettingsTeamsScreen", () => {
  it("支持导航切换、筛选导出、邀请成员、单行与批量成员操作以及团队管理", async () => {
    const user = userEvent.setup();
    const onSelectSettingsSection = vi.fn<(sectionId: string) => void>();
    const onExportMembers = vi.fn<(memberIds: readonly string[]) => void>();
    const onInviteMember = vi.fn<(payload: SettingsTeamsInvitePayload) => void>();
    const onChangeMemberRole = vi.fn<(memberId: string, role: string) => void>();
    const onBulkRoleChange = vi.fn<(memberIds: readonly string[], role: string) => void>();
    const onBulkRemove = vi.fn<(memberIds: readonly string[]) => void>();
    const onSelectTeam = vi.fn<(teamId: string) => void>();
    const onCreateTeam = vi.fn<(payload: SettingsTeamsCreateTeamPayload) => void>();

    render(
      <SettingsTeamsScreen
        data={SAMPLE_TEAMS_DATA}
        onSelectSettingsSection={onSelectSettingsSection}
        onExportMembers={onExportMembers}
        onInviteMember={onInviteMember}
        onChangeMemberRole={onChangeMemberRole}
        onBulkRoleChange={onBulkRoleChange}
        onBulkRemove={onBulkRemove}
        onSelectTeam={onSelectTeam}
        onCreateTeam={onCreateTeam}
      />,
    );

    expect(screen.getByRole("progressbar", { name: "席位使用一览" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "安全与访问" }));
    expect(onSelectSettingsSection).toHaveBeenCalledWith("security");

    await user.selectOptions(screen.getByLabelText("修改 林知秋 的角色"), "viewer");
    expect(onChangeMemberRole).toHaveBeenCalledWith("m-2", "viewer");

    await user.click(screen.getByLabelText("选择成员 林知秋"));
    await user.click(screen.getByLabelText("选择成员 周明轩"));
    await user.selectOptions(screen.getByLabelText("批量目标角色"), "admin");
    await user.click(screen.getByRole("button", { name: "应用角色" }));
    expect(onBulkRoleChange).toHaveBeenCalledWith(["m-2", "m-3"], "admin");

    await user.click(screen.getByLabelText("选择成员 周明轩"));
    await user.click(screen.getByRole("button", { name: "移出团队" }));
    expect(onBulkRemove).toHaveBeenCalledWith(["m-3"]);
    expect(screen.queryByText("周明轩")).toBeNull();

    await user.click(screen.getByRole("button", { name: "导出成员" }));
    expect(onExportMembers).toHaveBeenCalledWith(["m-1", "m-2"]);

    await user.click(screen.getByRole("button", { name: "邀请成员" }));
    await user.type(screen.getByLabelText("成员邮箱"), "newbie@nova.example");
    await user.selectOptions(screen.getByLabelText("初始角色"), "member");
    await user.click(screen.getByRole("button", { name: "发送邀请" }));
    expect(onInviteMember).toHaveBeenCalledWith({
      email: "newbie@nova.example",
      role: "member",
      teamId: undefined,
    });

    await user.click(screen.getByRole("button", { name: /交互设计组/ }));
    expect(onSelectTeam).toHaveBeenCalledWith("t-design");

    await user.click(screen.getByRole("button", { name: "新建团队" }));
    await user.type(screen.getByLabelText("团队名称"), "安全合规组");
    await user.type(screen.getByLabelText("团队职责说明"), "负责审计与权限复核");
    await user.click(screen.getByRole("button", { name: "确认创建" }));
    expect(onCreateTeam).toHaveBeenCalledWith({
      name: "安全合规组",
      description: "负责审计与权限复核",
    });
    expect(screen.getByText("安全合规组")).toBeTruthy();
  });

  it("支持搜索筛选、adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <SettingsTeamsScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "适配团队设置",
          usedSeats: 4,
          maxSeats: 10,
          people: [
            {
              uid: "u-1",
              fullName: "许安宁",
              mail: "anning@nova.example",
              roleKey: "admin",
              tier: "专业版",
              calls: "2,100 次",
            },
          ],
        }}
        adapter={(raw: {
          heading: string;
          usedSeats: number;
          maxSeats: number;
          people: {
            uid: string;
            fullName: string;
            mail: string;
            roleKey: string;
            tier: string;
            calls: string;
          }[];
        }) => ({
          title: raw.heading,
          seatSummary: { used: raw.usedSeats, total: raw.maxSeats },
          members: raw.people.map((item) => ({
            id: item.uid,
            name: item.fullName,
            email: item.mail,
            role: item.roleKey,
            plan: item.tier,
            usageLabel: item.calls,
          })),
        })}
        labels={{ inviteMemberAction: "新增工作区成员" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配团队设置")).toBeTruthy();
    expect(screen.getByRole("button", { name: "新增工作区成员" })).toBeTruthy();

    await user.type(screen.getByLabelText("搜索工作区成员"), "不存在");
    expect(screen.getByText("当前筛选条件下没有匹配的成员。")).toBeTruthy();

    rerender(<SettingsTeamsScreen status="loading" labels={{ loading: "正在读取团队成员" }} />);
    expect(screen.getByText("正在读取团队成员")).toBeTruthy();

    rerender(<SettingsTeamsScreen status="empty" labels={{ empty: "暂无团队成员数据" }} />);
    expect(screen.getByText("暂无团队成员数据")).toBeTruthy();

    rerender(
      <SettingsTeamsScreen
        status="error"
        error="成员列表拉取失败"
        onRetry={onRetry}
        labels={{ retry: "重试拉取成员" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试拉取成员" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

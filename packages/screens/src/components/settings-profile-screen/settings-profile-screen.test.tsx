import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SettingsProfileScreen,
  type AppShellData,
  type SettingsProfilePasswordUpdatePayload,
  type SettingsProfilePersonalContextPayload,
  type SettingsProfileSavePayload,
  type SettingsProfileScreenData,
  type SettingsProfileTimePreferencesPayload,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_PROFILE_DATA: SettingsProfileScreenData = {
  title: "个人资料设置",
  subtitle: "管理个人公开信息、时区与时间格式、助手个人背景上下文与登录密码。",
  activeSettingsSection: "profile",
  settingsSections: [
    { id: "general", label: "工作区通用", group: "工作区" },
    { id: "profile", label: "个人资料", group: "个人设置" },
    { id: "preferences", label: "偏好设置", group: "个人设置" },
  ],
  profile: {
    avatarInitials: "LC",
    fullName: "林澈",
    roleTitle: "前端架构师",
    email: "lin@nova.example",
    emailVerified: true,
  },
  timePreferences: {
    timezone: "Asia/Shanghai",
    timeFormat: "24h",
    weekStart: "monday",
  },
  timezoneOptions: [
    { value: "Asia/Shanghai", label: "中国标准时间 · 上海", offset: "UTC+08:00" },
    { value: "Asia/Tokyo", label: "日本标准时间 · 东京", offset: "UTC+09:00" },
    { value: "UTC", label: "协调世界时 · UTC", offset: "UTC+00:00" },
  ],
  personalContext: {
    summary: "主要负责设计系统架构与无障碍合规，偏好直接给出结论与可验证步骤。",
    maxLength: 1000,
    updatedAt: "2026-12-19",
  },
  passwordPolicy: {
    minLength: 8,
    lastChangedAt: "30 天前",
  },
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "settings", label: "系统设置" }],
};

describe("SettingsProfileScreen", () => {
  it("支持导航切换、保存个人资料、保存时区时间格式、保存个人上下文与密码校验更新", async () => {
    const user = userEvent.setup();
    const onSelectSettingsSection = vi.fn<(sectionId: string) => void>();
    const onSaveProfile = vi.fn<(payload: SettingsProfileSavePayload) => void>();
    const onSaveTimePreferences = vi.fn<(payload: SettingsProfileTimePreferencesPayload) => void>();
    const onSavePersonalContext = vi.fn<(payload: SettingsProfilePersonalContextPayload) => void>();
    const onUpdatePassword = vi.fn<(payload: SettingsProfilePasswordUpdatePayload) => void>();

    render(
      <SettingsProfileScreen
        data={SAMPLE_PROFILE_DATA}
        onSelectSettingsSection={onSelectSettingsSection}
        onSaveProfile={onSaveProfile}
        onSaveTimePreferences={onSaveTimePreferences}
        onSavePersonalContext={onSavePersonalContext}
        onUpdatePassword={onUpdatePassword}
      />,
    );

    await user.click(screen.getByRole("button", { name: "偏好设置" }));
    expect(onSelectSettingsSection).toHaveBeenCalledWith("preferences");

    const nameInput = screen.getByLabelText("姓名");
    await user.clear(nameInput);
    await user.type(nameInput, "周砚");
    const roleInput = screen.getByLabelText("角色头衔");
    await user.clear(roleInput);
    await user.type(roleInput, "研发负责人");
    await user.click(screen.getByRole("button", { name: "保存个人资料" }));
    expect(onSaveProfile).toHaveBeenCalledWith({
      avatarInitials: "LC",
      fullName: "周砚",
      roleTitle: "研发负责人",
      email: "lin@nova.example",
    });

    await user.selectOptions(screen.getByLabelText("所在时区"), "Asia/Tokyo");
    await user.click(screen.getByRole("button", { name: "12 小时制（2:30 PM）" }));
    await user.click(screen.getByRole("button", { name: "周日" }));
    await user.click(screen.getByRole("button", { name: "保存时间偏好" }));
    expect(onSaveTimePreferences).toHaveBeenCalledWith({
      timezone: "Asia/Tokyo",
      timeFormat: "12h",
      weekStart: "sunday",
    });

    const contextInput = screen.getByLabelText("面向助手的个人背景说明");
    await user.clear(contextInput);
    await user.type(contextInput, "聚焦研发效能与跨框架内核稳定性。");
    await user.click(screen.getByRole("button", { name: "保存个人上下文" }));
    expect(onSavePersonalContext).toHaveBeenCalledWith({
      summary: "聚焦研发效能与跨框架内核稳定性。",
    });

    await user.type(screen.getByLabelText("当前密码"), "OldPass123!");
    await user.type(screen.getByLabelText("新密码"), "NewPass456!");
    await user.type(screen.getByLabelText("确认新密码"), "Mismatch999!");
    await user.click(screen.getByRole("button", { name: "更新密码" }));
    expect(onUpdatePassword).not.toHaveBeenCalled();
    expect(screen.getByRole("alert").textContent).toContain("两次输入的新密码不一致");

    const confirmPasswordInput = screen.getByLabelText("确认新密码");
    await user.clear(confirmPasswordInput);
    await user.type(confirmPasswordInput, "NewPass456!");
    await user.click(screen.getByRole("button", { name: "更新密码" }));
    expect(onUpdatePassword).toHaveBeenCalledWith({
      currentPassword: "OldPass123!",
      newPassword: "NewPass456!",
    });
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <SettingsProfileScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "适配个人账户中心",
          member: { initials: "ZY", name: "周砚", title: "系统工程师", mail: "zhou@atlas.example" },
        }}
        adapter={(raw: {
          heading: string;
          member: { initials: string; name: string; title: string; mail: string };
        }) => ({
          title: raw.heading,
          profile: {
            avatarInitials: raw.member.initials,
            fullName: raw.member.name,
            roleTitle: raw.member.title,
            email: raw.member.mail,
          },
        })}
        labels={{ saveProfileAction: "提交个人资料变更" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配个人账户中心")).toBeTruthy();
    expect(screen.getByRole("button", { name: "提交个人资料变更" })).toBeTruthy();

    rerender(<SettingsProfileScreen status="loading" labels={{ loading: "正在加载个人资料" }} />);
    expect(screen.getByText("正在加载个人资料")).toBeTruthy();

    rerender(<SettingsProfileScreen status="empty" labels={{ empty: "暂无个人资料配置" }} />);
    expect(screen.getByText("暂无个人资料配置")).toBeTruthy();

    rerender(
      <SettingsProfileScreen
        status="error"
        error="个人资料服务暂不可用"
        onRetry={onRetry}
        labels={{ retry: "重新加载个人资料" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载个人资料" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

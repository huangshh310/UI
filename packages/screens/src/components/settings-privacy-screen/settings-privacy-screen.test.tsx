import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SettingsPrivacyScreen,
  type AppShellData,
  type SettingsPrivacyScreenData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_PRIVACY_DATA: SettingsPrivacyScreenData = {
  title: "隐私与数据控制",
  subtitle: "管理数据授权策略、活跃登录设备、公开分享链接与历史对话导出删除。",
  activeSettingsSection: "privacy",
  settingsSections: [
    { id: "preferences", label: "偏好设置", group: "个人" },
    { id: "notifications", label: "通知设置", group: "个人" },
    { id: "privacy", label: "隐私与数据", group: "安全" },
  ],
  preferences: [
    {
      id: "usage-telemetry",
      title: "匿名使用统计",
      description: "上报页面性能与崩溃诊断指标，不包含对话正文内容。",
      enabled: true,
      policyHref: "https://docs.nova.example/privacy/telemetry",
    },
    {
      id: "model-training",
      title: "允许历史对话用于模型训练",
      description: "关闭后，新产生的对话不会纳入后续模型改进语料库。",
      enabled: false,
      policyHref: "javascript:alert(1)",
    },
  ],
  sessions: [
    {
      id: "sess-mac",
      device: "Workstation Desktop",
      platform: "桌面应用 v2.8",
      deviceKind: "desktop",
      location: "上海",
      lastActiveAt: "当前在线",
      current: true,
    },
    {
      id: "sess-phone",
      device: "Handheld Mobile",
      platform: "移动客户端 v2.7",
      deviceKind: "mobile",
      location: "杭州",
      ipAddress: "198.51.100.24",
      lastActiveAt: "2 小时前",
    },
  ],
  sharedChats: [
    {
      id: "share-ok",
      title: "Q3 架构演进讨论",
      shareUrl: "https://share.nova.example/c/q3-arch",
      sharedAt: "昨天",
      viewCount: 38,
    },
    {
      id: "share-unsafe",
      title: "不安全协议测试链接",
      shareUrl: "javascript:alert(1)",
      sharedAt: "3 天前",
      viewCount: 1,
    },
  ],
  dangerZone: {
    confirmPhrase: "DELETE ALL",
    totalChatsCount: 128,
  },
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "settings", label: "系统设置" }],
};

describe("SettingsPrivacyScreen", () => {
  it("支持导航切换、隐私授权开关、会话注销、安全外链校验、撤销分享、导出与二次确认删除", async () => {
    const user = userEvent.setup();
    const onSelectSettingsSection = vi.fn<(sectionId: string) => void>();
    const onTogglePreference = vi.fn<(preferenceId: string, enabled: boolean) => void>();
    const onRevokeSession = vi.fn<(sessionId: string) => void>();
    const onRevokeShare = vi.fn<(shareId: string) => void>();
    const onExportChats = vi.fn<() => void>();
    const onDeleteAllChats = vi.fn<() => void>();

    render(
      <SettingsPrivacyScreen
        data={SAMPLE_PRIVACY_DATA}
        onSelectSettingsSection={onSelectSettingsSection}
        onTogglePreference={onTogglePreference}
        onRevokeSession={onRevokeSession}
        onRevokeShare={onRevokeShare}
        onExportChats={onExportChats}
        onDeleteAllChats={onDeleteAllChats}
      />,
    );

    await user.click(screen.getByRole("button", { name: "偏好设置" }));
    expect(onSelectSettingsSection).toHaveBeenCalledWith("preferences");

    await user.click(screen.getByRole("switch", { name: "允许历史对话用于模型训练" }));
    expect(onTogglePreference).toHaveBeenCalledWith("model-training", true);

    expect(screen.getAllByRole("link", { name: "查看数据说明" })).toHaveLength(1);
    expect(
      screen.getByRole("link", { name: "在新标签页打开分享链接：Q3 架构演进讨论" }),
    ).toBeTruthy();
    expect(screen.getByText("已拦截不安全链接")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "注销设备会话：Handheld Mobile" }));
    expect(onRevokeSession).toHaveBeenCalledWith("sess-phone");
    expect(screen.queryByText("Handheld Mobile")).toBeNull();

    await user.click(screen.getByRole("button", { name: "撤销公开分享：Q3 架构演进讨论" }));
    expect(onRevokeShare).toHaveBeenCalledWith("share-ok");
    expect(screen.queryByText("Q3 架构演进讨论")).toBeNull();

    await user.click(screen.getByRole("button", { name: "导出全部对话" }));
    expect(onExportChats).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "删除全部对话" }));
    const confirmBtn = screen.getByRole("button", { name: "确认永久删除" });
    expect((confirmBtn as HTMLButtonElement).disabled).toBe(true);

    const confirmInput = screen.getByLabelText("二次确认口令");
    await user.type(confirmInput, "DELETE ALL");
    expect((confirmBtn as HTMLButtonElement).disabled).toBe(false);
    await user.click(confirmBtn);
    expect(onDeleteAllChats).toHaveBeenCalledTimes(1);
  });

  it("支持 adapter、数据状态切换、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <SettingsPrivacyScreen
        shell="inset"
        shellData={SHELL_DATA}
        data={{
          heading: "适配隐私控制中心",
          consents: [{ key: "c1", label: "诊断日志上报", on: false }],
        }}
        adapter={(raw: {
          heading: string;
          consents: { key: string; label: string; on: boolean }[];
        }) => ({
          title: raw.heading,
          preferences: raw.consents.map((item) => ({
            id: item.key,
            title: item.label,
            enabled: item.on,
          })),
        })}
        labels={{ exportAction: "立即打包导出" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配隐私控制中心")).toBeTruthy();
    expect(screen.getByRole("button", { name: "立即打包导出" })).toBeTruthy();

    rerender(<SettingsPrivacyScreen status="loading" labels={{ loading: "正在加载隐私设置" }} />);
    expect(screen.getByText("正在加载隐私设置")).toBeTruthy();

    rerender(<SettingsPrivacyScreen status="empty" labels={{ empty: "暂无隐私策略数据" }} />);
    expect(screen.getByText("暂无隐私策略数据")).toBeTruthy();

    rerender(
      <SettingsPrivacyScreen
        status="error"
        error="隐私审计接口无响应"
        onRetry={onRetry}
        labels={{ retry: "重试获取隐私配置" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试获取隐私配置" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
